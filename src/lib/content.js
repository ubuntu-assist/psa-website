// Site content (blog, médiathèque, équipe, partenaires, calendrier, histoire, produits).
// Managed in Sanity (see studio/) and loaded once per build by src/lib/server/cms.js,
// then handed to this module by the (psa) layout through `setContent()`. Every entry is
// bilingual { fr, en }: `localize` deep-merges the requested locale over French, so any
// field left empty in English falls back to the French value.

/** @type {import('$lib/server/cms.js').Content | null} */
let C = null;
/** called by the (psa) layout with the build-time snapshot @param {any} content */
export const setContent = (content) => void (C = content);
const need = () => {
  if (!C) throw new Error('content not loaded — setContent() must run first (src/routes/(psa)/+layout.svelte)');
  return C;
};

/** @param {string | null | undefined} l */
export const lang = (l) => (String(l || 'fr').startsWith('en') ? 'en' : 'fr');

/** @param {any} base @param {any} over @returns {any} */
function merge(base, over) {
  if (over === undefined || over === null || over === '') return base;
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return base;
    return base.map((b, i) => merge(b, over[i]));
  }
  if (base && typeof base === 'object') {
    const out = { ...base };
    for (const k of Object.keys(over)) out[k] = merge(base[k], over[k]);
    return out;
  }
  return over;
}

/** @param {any} data @param {string | null | undefined} locale */
export function localize(data, locale) {
  if (!data || !data.fr) return data;
  const l = lang(locale);
  return l === 'fr' ? data.fr : merge(data.fr, data[l]);
}

/* ── blog ── */

/**
 * @typedef {{ slug: string, title: string, category: string, excerpt: string, body: string,
 *   date: string, image: string }} Post
 */

/** all posts, newest first. @param {string | null | undefined} locale @returns {Post[]} */
export function getPosts(locale) {
  return need()
    .posts.map((p) => ({ slug: p.slug, body: '', ...localize(p, locale) }))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

/** @param {string} iso @param {string | null | undefined} locale */
export const formatDate = (iso, locale) =>
  iso
    ? new Intl.DateTimeFormat(lang(locale) === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'long', timeZone: 'UTC' }).format(
        new Date(iso)
      )
    : '';

/* ── team / partners / médiathèque / calendar ── */

/** @param {string | null | undefined} locale @returns {{ groupPhoto: string, members: {name:string, role:string, photo:string, bio?:string}[] }} */
export const getTeam = (locale) => localize(need().team, locale);

/** @returns {{ institutional: {name:string, logo:string, url?:string}[], technical: {name:string, logo:string, url?:string}[] }} */
export const getPartners = () => need().partners;

/**
 * @param {string | null | undefined} locale
 * @returns {{ docs: {title:string, text:string, file:string}[], photos: {image:string, caption:string}[], videos: {title:string, url:string}[] }}
 */
export const getMediatheque = (locale) => localize(need().mediatheque, locale);

/**
 * @typedef {{ name: string, category: string, sow: number[], nursery: number[], plant: number[],
 *   harvest: number[], tip: string }} Crop
 */
/** @param {string | null | undefined} locale @returns {{ intro: string, crops: Crop[], rainfall?: number[] }} */
export const getCalendar = (locale) => localize(need().calendar, locale);

/** @param {string | null | undefined} locale @returns {{ milestones: {year:string, title:string, text:string, image?:string}[] }} */
export const getHistory = (locale) => localize(need().history, locale);

/**
 * @typedef {{ slug: string, name: string, category: string, description: string, unit?: string,
 *   images: string[], glyph?: string, price?: string, months?: number[], inStock?: boolean,
 *   result?: { before?: string, after?: string, caption?: string } }} Product
 */
/** catalogue products, by category order then name. @param {string | null | undefined} locale @returns {Product[]} */
export function getProducts(locale) {
  return need()
    .products.map((p) => ({ slug: p.slug, ...localize(p, locale) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
