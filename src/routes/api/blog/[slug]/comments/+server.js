// GET  → { views, open, comments }   (comments flat; replies carry parentId)
// POST → new comment or reply → { comment, token }  (token lets the author edit / delete)
import { json } from '@sveltejs/kit';
import { commentSchema } from '$lib/psa/schemas.js';
import { activeStore, voterOf, fail, limited } from '$lib/server/communityApi.js';
import { thread, toPublic, newEditToken, hashToken } from '$lib/server/community.js';

export const prerender = false;

/** @type {import('./$types').RequestHandler} */
export async function GET(event) {
  const s = await activeStore();
  if (!s) return fail(503, 'not_configured');
  const post = await s.postId(event.params.slug);
  if (!post) return fail(404, 'not_found');
  const [views, comments] = await Promise.all([s.views(post.id), thread(s, post.id, voterOf(event))]);
  return json({ ok: true, views, open: post.open, comments }, { headers: { 'cache-control': 'no-store' } });
}

/** @type {import('./$types').RequestHandler} */
export async function POST(event) {
  const body = await event.request.json().catch(() => null);
  if (!body) return fail(400, 'bad_request');
  // spam guards: honeypot, filled too fast, too many in a short time
  if (body.website) return json({ ok: true, comment: null });
  if (typeof body.elapsed === 'number' && body.elapsed < 3000) return fail(429, 'too_fast');
  const voter = voterOf(event);
  if (limited('c:' + voter, 5, 10 * 60 * 1000)) return fail(429, 'rate_limited');

  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) return fail(422, parsed.error.issues[0]?.message || 'invalid');
  const d = parsed.data;

  const s = await activeStore();
  if (!s) return fail(503, 'not_configured');
  const post = await s.postId(event.params.slug);
  if (!post) return fail(404, 'not_found');
  if (!post.open) return fail(403, 'closed');

  // replies: one level, to a visible comment of the same post
  let parentId = '';
  if (d.parentId) {
    const parent = await s.get(d.parentId);
    if (!parent || parent.status === 'hidden' || (parent.postId && parent.postId !== post.id)) return fail(422, 'bad_parent');
    parentId = parent.parentId || parent._id;
  }

  const token = newEditToken();
  const created = await s.create({
    postId: post.id,
    parentId: parentId || null,
    authorName: d.name,
    authorEmail: d.email,
    body: d.body,
    locale: body.lang === 'en' ? 'en' : 'fr',
    createdAt: new Date().toISOString(),
    editTokenHash: hashToken(token)
  });
  return json({ ok: true, comment: toPublic(created, {}), token }, { status: 201 });
}
