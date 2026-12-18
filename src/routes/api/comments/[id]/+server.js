// PATCH  { token, body } → edit (author only, within 15 minutes)
// DELETE { token }       → delete (author only); kept as « deleted » when it has replies
import { json } from '@sveltejs/kit';
import { commentEditSchema } from '$lib/psa/schemas.js';
import { activeStore, fail } from '$lib/server/communityApi.js';
import { toPublic, hashToken, EDIT_WINDOW_MS } from '$lib/server/community.js';

export const prerender = false;

/** @param {any} c @param {unknown} token */
const isAuthor = (c, token) => typeof token === 'string' && token.length > 10 && c?.editTokenHash === hashToken(token);

/** @type {import('./$types').RequestHandler} */
export async function PATCH({ params, request }) {
  const parsed = commentEditSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail(422, parsed.error.issues[0]?.message || 'invalid');
  const s = await activeStore();
  if (!s) return fail(503, 'not_configured');
  const c = await s.get(params.id);
  if (!c || c.status !== 'published') return fail(404, 'not_found');
  if (!isAuthor(c, parsed.data.token)) return fail(403, 'forbidden');
  if (Date.now() - new Date(c.createdAt).getTime() > EDIT_WINDOW_MS) return fail(403, 'edit_window');
  const updated = await s.patch(c._id, { body: parsed.data.body, editedAt: new Date().toISOString() });
  return json({ ok: true, comment: toPublic({ ...updated, parentId: c.parentId }, {}) });
}

/** @type {import('./$types').RequestHandler} */
export async function DELETE({ params, request }) {
  const { token } = await request.json().catch(() => ({}));
  const s = await activeStore();
  if (!s) return fail(503, 'not_configured');
  const c = await s.get(params.id);
  if (!c || c.status === 'deleted') return fail(404, 'not_found');
  if (!isAuthor(c, token)) return fail(403, 'forbidden');
  if (await s.hasReplies(c._id)) {
    await s.patch(c._id, { status: 'deleted', body: '', authorName: '', authorEmail: '' });
    return json({ ok: true, deleted: 'soft' });
  }
  await s.remove(c._id);
  return json({ ok: true, deleted: 'hard' });
}
