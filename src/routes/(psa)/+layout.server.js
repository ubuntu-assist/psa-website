import { loadContent } from '$lib/server/cms.js';

// Site content snapshot (Sanity, or src/content/*.json without SANITY_PROJECT_ID),
// read at build time: publishing in Sanity triggers a rebuild through a deploy hook.
export async function load() {
  return { content: await loadContent() };
}
