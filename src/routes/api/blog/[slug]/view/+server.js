// POST → counts one view per browser per day (cookie), ignores bots → { views }
import { json } from '@sveltejs/kit';
import { activeStore, fail, BOT_UA } from '$lib/server/communityApi.js';

export const prerender = false;

/** @type {import('./$types').RequestHandler} */
export async function POST({ params, cookies, request }) {
  const s = await activeStore();
  if (!s) return fail(503, 'not_configured');
  const post = await s.postId(params.slug);
  if (!post) return fail(404, 'not_found');

  const name = `psa_v_${params.slug}`.slice(0, 60);
  const counted = cookies.get(name) || BOT_UA.test(request.headers.get('user-agent') || '');
  const views = counted ? await s.views(post.id) : await s.addView(post.id);
  if (!cookies.get(name)) cookies.set(name, '1', { path: '/api/blog', maxAge: 60 * 60 * 24, httpOnly: true, sameSite: 'lax' });
  return json({ ok: true, views }, { headers: { 'cache-control': 'no-store' } });
}
