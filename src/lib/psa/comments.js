// Browser side of the blog discussion: API calls, the author's edit tokens (kept in
// localStorage, so only this browser can edit / delete its own comments) and small helpers.

/**
 * @typedef {{ id: string, parentId: string | null, name: string, body: string, html: string,
 *   score: number, createdAt: string, editedAt: string | null, deleted: boolean, myVote: number }} PublicComment
 *
 * what every comment row needs from the section (state + actions)
 * @typedef {{
 *   lang: string, open: boolean, highlight: string,
 *   vote: (c: PublicComment, v: number) => any,
 *   reply: (parentId: string, p: any) => Promise<string | null>,
 *   edit: (c: PublicComment, body: string) => Promise<string | null>,
 *   del: (c: PublicComment) => any,
 *   flag: (c: PublicComment) => any,
 *   share: (c: PublicComment) => any
 * }} Ctx
 */

const TOKENS = 'psa_comment_tokens';
const NAME = 'psa_comment_name';
const EDIT_WINDOW_MS = 15 * 60 * 1000;

/** @returns {Record<string, { token: string, at: number }>} */
function tokens() {
  try {
    return JSON.parse(localStorage.getItem(TOKENS) || '{}') || {};
  } catch {
    return {};
  }
}

/** @param {string} id @param {string} token */
export function saveToken(id, token) {
  const all = tokens();
  // keep the store small: drop tokens older than 30 days
  const month = Date.now() - 30 * 24 * 3600 * 1000;
  for (const k of Object.keys(all)) if (all[k].at < month) delete all[k];
  all[id] = { token, at: Date.now() };
  localStorage.setItem(TOKENS, JSON.stringify(all));
}
/** @param {string} id */
export const tokenOf = (id) => tokens()[id]?.token || '';
/** @param {string} id */
export function forgetToken(id) {
  const all = tokens();
  delete all[id];
  localStorage.setItem(TOKENS, JSON.stringify(all));
}

/** @param {PublicComment} c */
export const canEdit = (c) => !c.deleted && !!tokenOf(c.id) && Date.now() - new Date(c.createdAt).getTime() < EDIT_WINDOW_MS;

export const rememberedName = () => {
  try {
    return localStorage.getItem(NAME) || '';
  } catch {
    return '';
  }
};
/** @param {string} name @param {boolean} keep */
export function rememberName(name, keep) {
  if (keep) localStorage.setItem(NAME, name);
  else localStorage.removeItem(NAME);
}

/**
 * fetch JSON, never throws: { ok, status, ...body } or { ok: false, error }
 * @param {string} url @param {RequestInit & { json?: any }} [opts]
 * @returns {Promise<any>}
 */
export async function api(url, opts = {}) {
  const { json, ...init } = opts;
  try {
    const res = await fetch(url, {
      ...init,
      headers: json !== undefined ? { 'content-type': 'application/json' } : undefined,
      body: json !== undefined ? JSON.stringify(json) : undefined
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ...data, ok: res.ok && data.ok !== false };
  } catch {
    return { ok: false, status: 0, error: 'network' };
  }
}

/** « il y a 3 jours » / « 3 days ago » @param {string} iso @param {string} l */
export function ago(iso, l) {
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(l, { numeric: 'auto' });
  /** @type {[Intl.RelativeTimeFormatUnit, number][]} */
  const steps = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60]
  ];
  for (const [unit, sec] of steps) if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), unit);
  return rtf.format(0, 'second'); // « maintenant » / « now »
}

/** two-letter initials @param {string} name */
export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || '?';

const TINTS = ['bg-sage text-cgreen', 'bg-sunsoft text-cbrown', 'bg-claysoft text-cbrown', 'bg-[#E3EEF9] text-cnavy', 'bg-[#EFE9F7] text-ccoal'];
/** stable pastel per name @param {string} name */
export function tint(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return TINTS[Math.abs(h) % TINTS.length];
}
