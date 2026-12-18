// Blog reader interactions: view counter, comments (one level of replies), votes, flags.
// Stored in Sanity (documents `postViews`, `comment`, `commentVote`) with the server token;
// in local development without Sanity, in .data/community.json so everything can be tried.
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { sanityWritable, writeClient } from './sanity.js';
import { formatComment } from '$lib/psa/commentFormat.js';

export const EDIT_WINDOW_MS = 15 * 60 * 1000; // authors can edit their comment for 15 minutes

const sha = (/** @type {string} */ s) => createHash('sha256').update(s).digest('hex');
const salt = () => env.COMMUNITY_SALT || env.SANITY_API_WRITE_TOKEN || 'psa-dev-salt';

/** anonymous, stable voter id: never stores the IP itself @param {string} ip @param {string} ua */
export const voterKey = (ip, ua) => sha(`${salt()}|${ip}|${ua}`).slice(0, 32);

export const newEditToken = () => randomBytes(24).toString('base64url');
export const hashToken = (/** @type {string} */ t) => sha(`${salt()}|edit|${t}`);

/**
 * @typedef {{ id: string, parentId: string | null, name: string, body: string, html: string,
 *   score: number, createdAt: string, editedAt: string | null, deleted: boolean, myVote: number }} PublicComment
 */

/** @param {any} c @param {Record<string, number>} votes @returns {PublicComment} */
function toPublic(c, votes) {
  const deleted = c.status === 'deleted';
  return {
    id: c._id,
    parentId: c.parentId || null,
    name: deleted ? '' : c.authorName,
    body: deleted ? '' : c.body,
    html: deleted ? '' : formatComment(c.body),
    score: c.score || 0,
    createdAt: c.createdAt,
    editedAt: c.editedAt || null,
    deleted,
    myVote: votes[c._id] || 0
  };
}

/* ───────────────────────── store interface ───────────────────────── */

/**
 * @typedef {{
 *   postId(slug: string): Promise<{ id: string, open: boolean } | null>,
 *   views(postId: string): Promise<number>,
 *   addView(postId: string): Promise<number>,
 *   comments(postId: string): Promise<any[]>,
 *   votesOf(voter: string, commentIds: string[]): Promise<Record<string, number>>,
 *   get(id: string): Promise<any | null>,
 *   create(doc: any): Promise<any>,
 *   patch(id: string, set: any): Promise<any>,
 *   remove(id: string): Promise<void>,
 *   hasReplies(id: string): Promise<boolean>,
 *   vote(commentId: string, voter: string, value: number): Promise<number>,
 *   flag(id: string): Promise<void>
 * }} Store
 */

/* ── Sanity ── */

/** @returns {Store} */
function sanityStore() {
  const c = writeClient();
  return {
    async postId(slug) {
      const p = await c.fetch(`*[_type == "post" && slug.current == $slug][0]{ _id, commentsEnabled }`, { slug });
      return p ? { id: p._id, open: p.commentsEnabled !== false } : null;
    },
    async views(postId) {
      return (await c.fetch(`*[_id == $id][0].count`, { id: `views-${postId}` })) || 0;
    },
    async addView(postId) {
      const id = `views-${postId}`;
      await c.createIfNotExists({ _id: id, _type: 'postViews', post: { _type: 'reference', _ref: postId, _weak: true }, count: 0 });
      const r = await c.patch(id).inc({ count: 1 }).commit({ returnDocuments: true });
      return r.count || 0;
    },
    async comments(postId) {
      return c.fetch(
        `*[_type == "comment" && post._ref == $postId && status != "hidden"] | order(createdAt asc) {
          _id, "parentId": parent._ref, authorName, body, score, createdAt, editedAt, status }`,
        { postId }
      );
    },
    async votesOf(voter, ids) {
      if (!ids.length) return {};
      const rows = await c.fetch(`*[_type == "commentVote" && voter == $voter && comment._ref in $ids]{ "id": comment._ref, value }`, { voter, ids });
      return Object.fromEntries(rows.map((/** @type {any} */ r) => [r.id, r.value]));
    },
    async get(id) {
      return c.fetch(`*[_type == "comment" && _id == $id][0]{ ..., "parentId": parent._ref, "postId": post._ref }`, { id });
    },
    async create(doc) {
      const created = await c.create({
        _type: 'comment',
        status: 'published',
        post: { _type: 'reference', _ref: doc.postId },
        ...(doc.parentId ? { parent: { _type: 'reference', _ref: doc.parentId, _weak: true } } : {}),
        authorName: doc.authorName,
        authorEmail: doc.authorEmail || undefined,
        body: doc.body,
        locale: doc.locale,
        score: 0,
        flags: 0,
        createdAt: doc.createdAt,
        editTokenHash: doc.editTokenHash
      });
      return { ...created, parentId: doc.parentId || null };
    },
    async patch(id, set) {
      return c.patch(id).set(set).commit({ returnDocuments: true });
    },
    async remove(id) {
      const votes = await c.fetch(`*[_type == "commentVote" && comment._ref == $id]._id`, { id });
      const tx = c.transaction();
      for (const v of votes) tx.delete(v);
      tx.delete(id);
      await tx.commit();
    },
    async hasReplies(id) {
      return (await c.fetch(`count(*[_type == "comment" && parent._ref == $id])`, { id })) > 0;
    },
    async vote(commentId, voter, value) {
      const voteId = `vote-${sha(commentId + voter).slice(0, 40)}`;
      const prev = (await c.fetch(`*[_id == $id][0].value`, { id: voteId })) || 0;
      const delta = value - prev;
      const tx = c.transaction();
      if (value === 0) tx.delete(voteId);
      else tx.createOrReplace({ _id: voteId, _type: 'commentVote', comment: { _type: 'reference', _ref: commentId, _weak: true }, voter, value });
      if (delta) tx.patch(commentId, (p) => p.setIfMissing({ score: 0 }).inc({ score: delta }));
      await tx.commit();
      return (await c.fetch(`*[_id == $id][0].score`, { id: commentId })) || 0;
    },
    async flag(id) {
      await c.patch(id).setIfMissing({ flags: 0 }).inc({ flags: 1 }).commit();
    }
  };
}

/* ── local file (development only) ── */

const FILE = '.data/community.json';
/** @returns {Promise<{ views: Record<string, number>, comments: any[], votes: Record<string, number> }>} */
async function readDb() {
  try {
    return JSON.parse(await readFile(FILE, 'utf8'));
  } catch {
    return { views: {}, comments: [], votes: {} };
  }
}
/** @param {any} db */
async function writeDb(db) {
  await mkdir('.data', { recursive: true });
  await writeFile(FILE, JSON.stringify(db, null, 2));
}

/** @param {(slug: string) => boolean} exists @returns {Store} */
function localStore(exists) {
  return {
    async postId(slug) {
      return exists(slug) ? { id: `local-${slug}`, open: true } : null;
    },
    async views(postId) {
      return (await readDb()).views[postId] || 0;
    },
    async addView(postId) {
      const db = await readDb();
      db.views[postId] = (db.views[postId] || 0) + 1;
      await writeDb(db);
      return db.views[postId];
    },
    async comments(postId) {
      return (await readDb()).comments.filter((c) => c.postId === postId && c.status !== 'hidden');
    },
    async votesOf(voter, ids) {
      const db = await readDb();
      return Object.fromEntries(ids.map((id) => [id, db.votes[`${id}|${voter}`] || 0]).filter(([, v]) => v));
    },
    async get(id) {
      return (await readDb()).comments.find((c) => c._id === id) || null;
    },
    async create(doc) {
      const db = await readDb();
      const c = { _id: `comment-${randomUUID()}`, status: 'published', score: 0, flags: 0, ...doc };
      db.comments.push(c);
      await writeDb(db);
      return c;
    },
    async patch(id, set) {
      const db = await readDb();
      const c = db.comments.find((x) => x._id === id);
      Object.assign(c, set);
      await writeDb(db);
      return c;
    },
    async remove(id) {
      const db = await readDb();
      db.comments = db.comments.filter((c) => c._id !== id);
      for (const k of Object.keys(db.votes)) if (k.startsWith(id + '|')) delete db.votes[k];
      await writeDb(db);
    },
    async hasReplies(id) {
      return (await readDb()).comments.some((c) => c.parentId === id);
    },
    async vote(commentId, voter, value) {
      const db = await readDb();
      const k = `${commentId}|${voter}`;
      const delta = value - (db.votes[k] || 0);
      if (value) db.votes[k] = value;
      else delete db.votes[k];
      const c = db.comments.find((x) => x._id === commentId);
      c.score = (c.score || 0) + delta;
      await writeDb(db);
      return c.score;
    },
    async flag(id) {
      const db = await readDb();
      const c = db.comments.find((x) => x._id === id);
      c.flags = (c.flags || 0) + 1;
      await writeDb(db);
    }
  };
}

/**
 * The active store, or null when interactions are not configured (production without a token).
 * @param {(slug: string) => boolean} localExists
 * @returns {Store | null}
 */
export function store(localExists) {
  if (sanityWritable()) return sanityStore();
  if (dev) return localStore(localExists);
  return null;
}

/** thread for a post, sorted by the client @param {Store} s @param {string} postId @param {string} voter */
export async function thread(s, postId, voter) {
  const raw = await s.comments(postId);
  const votes = await s.votesOf(voter, raw.map((c) => c._id));
  return raw.map((c) => toPublic(c, votes));
}

export { toPublic };
