import { error } from '@sveltejs/kit';
import { loadContent, loadPostBody } from '$lib/server/cms.js';

export const prerender = true;

export async function entries() {
  return (await loadContent()).posts.map((p) => ({ slug: p.slug }));
}

/** @param {{ params: { slug: string } }} event */
export async function load({ params }) {
  const body = await loadPostBody(params.slug);
  if (!body) throw error(404, 'Not found');
  return { slug: params.slug, body };
}
