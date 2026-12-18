// Shared helpers for the /api/blog/* and /api/comments/* endpoints.
import { json } from '@sveltejs/kit';
import { loadContent } from './cms.js';
import { store, voterKey } from './community.js';

/** the active store, or null (production without SANITY_API_WRITE_TOKEN) */
export async function activeStore() {
  const { posts } = await loadContent();
  const slugs = new Set(posts.map((p) => p.slug));
  return store((slug) => slugs.has(slug));
}

/** @param {import('@sveltejs/kit').RequestEvent} event */
export function voterOf(event) {
  let ip = '0.0.0.0';
  try {
    ip = event.getClientAddress();
  } catch {}
  return voterKey(ip, event.request.headers.get('user-agent') || '');
}

/** @param {number} status @param {string} error */
export const fail = (status, error) => json({ ok: false, error }, { status });

/* best-effort rate limit (per serverless instance) */
const hits = new Map();
/** @param {string} key @param {number} max @param {number} windowMs */
export function limited(key, max, windowMs) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((/** @type {number} */ t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

export const BOT_UA = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|headless|lighthouse/i;
