// Site content snapshot, loaded once per build (pages are prerendered).
// Returns the same bilingual shapes as src/content/*.json ({ fr, en }), so the
// components and `localize()` work identically with Sanity or with the local files.
import { marked } from 'marked';
import { sanityConfigured, readClient, imageUrl, pick, portableTextToHtml, LANGS } from './sanity.js';
import team from '../../content/team.json';
import partners from '../../content/partners.json';
import mediatheque from '../../content/mediatheque.json';
import calendar from '../../content/calendar.json';
import history from '../../content/history.json';

const blogFiles = /** @type {Record<string, any>} */ (import.meta.glob('../../content/blog/*.json', { eager: true, import: 'default' }));
const productFiles = /** @type {Record<string, any>} */ (import.meta.glob('../../content/products/*.json', { eager: true, import: 'default' }));
const slugOf = (/** @type {string} */ path) => path.split('/').pop()?.replace(/\.json$/, '') || '';

/**
 * @typedef {{ posts: any[], products: any[], team: any, partners: any, mediatheque: any, calendar: any, history: any, source: 'sanity'|'local' }} Content
 */

/* ───────────── local files (fallback, and seed for the Sanity import) ───────────── */

/** @returns {Content} */
function localContent() {
  const posts = Object.entries(blogFiles).map(([path, f]) => {
    /** @type {any} */
    const out = { slug: slugOf(path) };
    for (const l of LANGS) if (f[l]) { const { body, ...rest } = f[l]; out[l] = rest; }
    return out;
  });
  const products = Object.entries(productFiles).map(([path, f]) => ({ slug: slugOf(path), ...f }));
  return { posts, products, team, partners, mediatheque, calendar, history, source: 'local' };
}

/* ───────────── Sanity ───────────── */

const QUERY = /* groq */ `{
  "posts": *[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
    "slug": slug.current, title, category, excerpt, publishedAt, mainImage
  },
  "products": *[_type == "product" && defined(slug.current)] | order(name[language == "fr"][0].value asc) {
    "slug": slug.current, name, category, description, unit, images, glyph, price, months, inStock, result
  },
  "team": *[_type == "teamMember"] | order(order asc, name asc) { name, role, photo, bio },
  "partners": *[_type == "partner"] | order(order asc, name asc) { name, group, logo, url },
  "media": *[_type == "mediaItem"] | order(order asc, _createdAt desc) {
    kind, title, text, image, videoUrl, "fileUrl": file.asset->url
  },
  "crops": *[_type == "crop"] | order(order asc) { name, category, sow, nursery, plant, harvest, tip },
  "milestones": *[_type == "milestone"] | order(year asc) { year, title, text, image },
  "settings": *[_id == "siteSettings"][0] { teamPhoto, calendarIntro, rainfall }
}`;

/** @param {any} r @returns {Content} */
function fromSanity(r) {
  /** builds { fr: f('fr'), en: f('en') } */
  const both = (/** @type {(l: 'fr'|'en') => any} */ f) => ({ fr: f('fr'), en: f('en') });
  const months = (/** @type {any} */ m) => (Array.isArray(m) ? m.map(Number).filter(Boolean) : []);

  const posts = (r.posts || []).map((/** @type {any} */ p) => ({
    slug: p.slug,
    ...both((l) => ({
      title: pick(p.title, l),
      category: pick(p.category, l),
      excerpt: pick(p.excerpt, l),
      date: p.publishedAt || '',
      image: imageUrl(p.mainImage, 1600)
    }))
  }));

  const products = (r.products || []).map((/** @type {any} */ p) => ({
    slug: p.slug,
    ...both((l) => ({
      name: pick(p.name, l),
      category: p.category,
      description: pick(p.description, l),
      unit: pick(p.unit, l),
      images: (p.images || []).map((/** @type {any} */ i) => imageUrl(i, 1200)).filter(Boolean),
      glyph: p.glyph || undefined,
      price: p.price || '',
      months: months(p.months),
      inStock: p.inStock !== false,
      ...(p.result?.before && p.result?.after
        ? { result: { before: imageUrl(p.result.before, 1200), after: imageUrl(p.result.after, 1200), caption: pick(p.result.caption, l) } }
        : {})
    }))
  }));

  const s = r.settings || {};
  return {
    source: 'sanity',
    posts,
    products,
    team: both((l) => ({
      groupPhoto: imageUrl(s.teamPhoto, 1800) || team.fr.groupPhoto,
      members: (r.team || []).map((/** @type {any} */ m) => ({
        name: m.name,
        role: pick(m.role, l),
        photo: imageUrl(m.photo, 800),
        ...(pick(m.bio, l) ? { bio: pick(m.bio, l) } : {})
      }))
    })),
    partners: {
      institutional: (r.partners || []).filter((/** @type {any} */ p) => p.group === 'institutional').map(partnerOut),
      technical: (r.partners || []).filter((/** @type {any} */ p) => p.group === 'technical').map(partnerOut)
    },
    mediatheque: both((l) => {
      const of = (/** @type {string} */ k) => (r.media || []).filter((/** @type {any} */ m) => m.kind === k);
      return {
        docs: of('doc').map((/** @type {any} */ m) => ({ title: pick(m.title, l), text: pick(m.text, l), file: m.fileUrl || imageUrl(m.image, 2000), image: imageUrl(m.image, 900) })),
        photos: of('photo').map((/** @type {any} */ m) => ({ image: imageUrl(m.image, 1600), caption: pick(m.title, l) })),
        videos: of('video').map((/** @type {any} */ m) => ({ title: pick(m.title, l), url: m.videoUrl || '' }))
      };
    }),
    calendar: both((l) => ({
      intro: pick(s.calendarIntro, l),
      rainfall: Array.isArray(s.rainfall) && s.rainfall.length === 12 ? s.rainfall : calendar.fr.rainfall,
      crops: (r.crops || []).map((/** @type {any} */ c) => ({
        name: pick(c.name, l),
        category: c.category,
        sow: months(c.sow),
        nursery: months(c.nursery),
        plant: months(c.plant),
        harvest: months(c.harvest),
        tip: pick(c.tip, l)
      }))
    })),
    history: both((l) => ({
      milestones: (r.milestones || []).map((/** @type {any} */ m) => ({
        year: m.year,
        title: pick(m.title, l),
        text: pick(m.text, l),
        ...(m.image ? { image: imageUrl(m.image, 1000) } : {})
      }))
    }))
  };
}

/** @param {any} p */
const partnerOut = (p) => ({ name: p.name, logo: imageUrl(p.logo, 400), url: p.url || '' });

/** @type {Promise<Content> | undefined} */
let cached;

/** the whole site content (cached for the duration of a build) */
export function loadContent() {
  return (cached ??= (async () => {
    if (!sanityConfigured()) return localContent();
    try {
      return fromSanity(await readClient().fetch(QUERY));
    } catch (e) {
      console.error('[sanity] content fetch failed — using local files', e);
      return localContent();
    }
  })());
}

/** article body as HTML, both languages (English falls back to French) @param {string} slug */
export async function loadPostBody(slug) {
  if (sanityConfigured()) {
    const p = await readClient().fetch(`*[_type == "post" && slug.current == $slug][0]{ body, commentsEnabled }`, { slug });
    if (p) {
      const fr = portableTextToHtml(pick(p.body, 'fr'));
      return { fr, en: portableTextToHtml(pick(p.body, 'en')) || fr, commentsEnabled: p.commentsEnabled !== false };
    }
    return null;
  }
  const entry = Object.entries(blogFiles).find(([path]) => slugOf(path) === slug);
  if (!entry) return null;
  const f = entry[1];
  const md = (/** @type {string} */ s) => /** @type {string} */ (marked.parse(s || '', { async: false }));
  const fr = md(f.fr?.body);
  return { fr, en: f.en?.body ? md(f.en.body) : fr, commentsEnabled: true };
}
