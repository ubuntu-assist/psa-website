// POST { value: 1 | -1 | 0 } → one vote per reader per comment (0 = withdraw) → { score, myVote }
import { json } from '@sveltejs/kit';
import { activeStore, voterOf, fail, limited } from '$lib/server/communityApi.js';

export const prerender = false;

/** @type {import('./$types').RequestHandler} */
export async function POST(event) {
  const { value } = await event.request.json().catch(() => ({}));
  if (![1, -1, 0].includes(value)) return fail(422, 'invalid');
  const voter = voterOf(event);
  if (limited('v:' + voter, 40, 60 * 1000)) return fail(429, 'rate_limited');
  const s = await activeStore();
  if (!s) return fail(503, 'not_configured');
  const c = await s.get(event.params.id);
  if (!c || c.status !== 'published') return fail(404, 'not_found');
  const score = await s.vote(c._id, voter, value);
  return json({ ok: true, score, myVote: value });
}
