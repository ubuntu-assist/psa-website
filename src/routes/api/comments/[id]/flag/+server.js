// POST → report a comment to the moderators (visible in the Studio under « Signalés »)
import { json } from '@sveltejs/kit';
import { activeStore, voterOf, fail, limited } from '$lib/server/communityApi.js';

export const prerender = false;

/** @type {import('./$types').RequestHandler} */
export async function POST(event) {
  const voter = voterOf(event);
  if (limited(`f:${voter}:${event.params.id}`, 1, 24 * 60 * 60 * 1000)) return json({ ok: true });
  const s = await activeStore();
  if (!s) return fail(503, 'not_configured');
  const c = await s.get(event.params.id);
  if (!c || c.status !== 'published') return fail(404, 'not_found');
  await s.flag(c._id);
  return json({ ok: true });
}
