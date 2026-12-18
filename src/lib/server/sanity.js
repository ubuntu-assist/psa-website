// Sanity connection (server only). Content is read at build time (pages are prerendered);
// reader interactions (views, comments, votes) are read and written at request time with
// the server token. Without SANITY_PROJECT_ID the site falls back to src/content/*.json.
import { env } from '$env/dynamic/private';
import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import { toHTML } from '@portabletext/to-html';

export const LANGS = /** @type {const} */ (['fr', 'en']);
const API_VERSION = '2025-02-19';

export const sanityConfigured = () => Boolean(env.SANITY_PROJECT_ID);
export const sanityWritable = () => Boolean(env.SANITY_PROJECT_ID && env.SANITY_API_WRITE_TOKEN);

/** @type {import('@sanity/client').SanityClient | undefined} */
let reader;
/** @type {import('@sanity/client').SanityClient | undefined} */
let writer;

/** published content, cached CDN */
export function readClient() {
  return (reader ??= createClient({
    projectId: env.SANITY_PROJECT_ID,
    dataset: env.SANITY_DATASET || 'production',
    apiVersion: API_VERSION,
    useCdn: !env.SANITY_API_READ_TOKEN,
    token: env.SANITY_API_READ_TOKEN || undefined,
    perspective: 'published'
  }));
}

/** fresh reads + writes for comments / votes / views (token with Editor rights) */
export function writeClient() {
  return (writer ??= createClient({
    projectId: env.SANITY_PROJECT_ID,
    dataset: env.SANITY_DATASET || 'production',
    apiVersion: API_VERSION,
    useCdn: false,
    token: env.SANITY_API_WRITE_TOKEN,
    perspective: 'published'
  }));
}

/** @param {any} source @param {number} [width] */
export function imageUrl(source, width = 1600) {
  if (!source?.asset) return '';
  return createImageUrlBuilder({ projectId: env.SANITY_PROJECT_ID || '', dataset: env.SANITY_DATASET || 'production' })
    .image(source)
    .width(width)
    .fit('max')
    .auto('format')
    .url();
}

/**
 * Value of an internationalized-array field for one language.
 * Items are `{ _key, language?, value }` (the language id is in `language` in recent
 * plugin versions, in `_key` in older ones).
 * @param {any} field @param {'fr'|'en'} l
 */
export function pick(field, l) {
  if (!Array.isArray(field)) return field ?? '';
  const get = (/** @type {string} */ k) => field.find((i) => (i?.language ?? i?._key) === k)?.value;
  const v = get(l);
  const empty = v == null || v === '' || (Array.isArray(v) && !v.length);
  // English left empty in the Studio → French
  return (empty && l !== 'fr' ? get('fr') : v) ?? '';
}

/** Portable Text → HTML, images through the Sanity CDN, links hardened */
export function portableTextToHtml(/** @type {any[]} */ blocks) {
  if (!Array.isArray(blocks) || !blocks.length) return '';
  const esc = (/** @type {string} */ s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] || c);
  return toHTML(blocks, {
    components: {
      types: {
        image: ({ value }) =>
          `<figure><img src="${esc(imageUrl(value, 1400))}" alt="${esc(value.alt || '')}" loading="lazy" />${
            value.caption ? `<figcaption>${esc(value.caption)}</figcaption>` : ''
          }</figure>`
      },
      marks: {
        link: ({ children, value }) => {
          const href = String(value?.href || '');
          const external = /^https?:\/\//i.test(href);
          return `<a href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${children}</a>`;
        }
      }
    }
  });
}
