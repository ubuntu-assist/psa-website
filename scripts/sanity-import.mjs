#!/usr/bin/env node
// One-time migration: src/content/*.json (+ images in static/) → Sanity.
//
//   node --env-file=.env scripts/sanity-import.mjs            (import / update)
//   node --env-file=.env scripts/sanity-import.mjs --dry-run  (print the documents, write nothing)
//
// Needs SANITY_PROJECT_ID, SANITY_DATASET and SANITY_API_WRITE_TOKEN (an « Editor » token).
// Safe to run again: documents get stable ids (createOrReplace) and each image is uploaded
// once (Sanity de-duplicates assets by content hash).
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@sanity/client';
import { marked } from 'marked';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'src/content');
const DRY = process.argv.includes('--dry-run');

const { SANITY_PROJECT_ID, SANITY_DATASET = 'production', SANITY_API_WRITE_TOKEN } = process.env;
if (!DRY && (!SANITY_PROJECT_ID || !SANITY_API_WRITE_TOKEN)) {
  console.error('Set SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN (see .env.example), or use --dry-run.');
  process.exit(1);
}
const client = DRY
  ? null
  : createClient({ projectId: SANITY_PROJECT_ID, dataset: SANITY_DATASET, token: SANITY_API_WRITE_TOKEN, apiVersion: '2025-02-19', useCdn: false });

const json = async (/** @type {string} */ p) => JSON.parse(await readFile(join(CONTENT, p), 'utf8'));
const LANGS = /** @type {const} */ (['fr', 'en']);
let n = 0;
const key = () => `k${(++n).toString(36)}`;

/* ── internationalized-array values ── */
/** @param {'String'|'Text'|'BlockContent'} type @param {Record<string, any>} byLang */
function i18n(type, byLang) {
  const rows = LANGS.filter((l) => {
    const v = byLang[l];
    return v != null && v !== '' && !(Array.isArray(v) && !v.length);
  }).map((l) => ({ _key: l, _type: `internationalizedArray${type}Value`, language: l, value: byLang[l] }));
  return rows.length ? rows : undefined;
}
/** same field read from the { fr, en } halves of an entry @param {any} entry @param {(x: any) => any} get */
const both = (entry, get) => Object.fromEntries(LANGS.map((l) => [l, entry?.[l] ? get(entry[l]) : undefined]));

/* ── images ── */
/** @type {Map<string, any>} */
const uploaded = new Map();
/** upload /assets/... from static/ → image field value @param {string | undefined} src */
async function image(src, kind = 'image') {
  if (!src || /^https?:/.test(src)) return undefined;
  const file = join(ROOT, 'static', src);
  if (!existsSync(file)) {
    console.warn(`  ! missing file ${src}`);
    return undefined;
  }
  const pdf = /\.pdf$/i.test(src);
  if (kind === 'image' && pdf) return undefined;
  let ref = uploaded.get(src);
  if (!ref) {
    if (DRY) ref = `dry-${basename(src)}`;
    else {
      const asset = await client.assets.upload(pdf ? 'file' : 'image', await readFile(file), { filename: basename(src) });
      ref = asset._id;
    }
    uploaded.set(src, ref);
    console.log(`  ↑ ${src}`);
  }
  return { _type: pdf ? 'file' : 'image', asset: { _type: 'reference', _ref: ref } };
}

/* ── Markdown → Portable Text (headings, paragraphs, quotes, lists, bold/italic/code, links) ── */
/** @param {string} md */
function toBlocks(md) {
  if (!md) return undefined;
  /** @type {any[]} */
  const blocks = [];
  /** inline tokens → spans + link markDefs */
  function spans(/** @type {any[]} */ tokens, /** @type {string[]} */ marks = [], /** @type {any[]} */ defs = []) {
    /** @type {any[]} */
    const out = [];
    for (const t of tokens || []) {
      if (t.type === 'strong') out.push(...spans(t.tokens, [...marks, 'strong'], defs));
      else if (t.type === 'em') out.push(...spans(t.tokens, [...marks, 'em'], defs));
      else if (t.type === 'codespan') out.push({ _type: 'span', _key: key(), text: unescape(t.text), marks: [...marks, 'code'] });
      else if (t.type === 'link') {
        const k = key();
        defs.push({ _type: 'link', _key: k, href: t.href });
        out.push(...spans(t.tokens, [...marks, k], defs));
      } else if (t.type === 'br') out.push({ _type: 'span', _key: key(), text: '\n', marks });
      else if (t.tokens) out.push(...spans(t.tokens, marks, defs));
      else out.push({ _type: 'span', _key: key(), text: unescape(t.text ?? t.raw ?? ''), marks });
    }
    return out;
  }
  const unescape = (/** @type {string} */ s) =>
    s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  /** @param {any[]} inline @param {object} extra */
  function block(inline, extra = {}) {
    /** @type {any[]} */
    const markDefs = [];
    const children = spans(inline, [], markDefs);
    blocks.push({ _type: 'block', _key: key(), style: 'normal', markDefs, children: children.length ? children : [{ _type: 'span', _key: key(), text: '', marks: [] }], ...extra });
  }
  for (const t of marked.lexer(md)) {
    if (t.type === 'heading') block(t.tokens, { style: t.depth <= 2 ? 'h2' : 'h3' });
    else if (t.type === 'paragraph') block(t.tokens);
    else if (t.type === 'blockquote') for (const p of t.tokens) block(p.tokens || [], { style: 'blockquote' });
    else if (t.type === 'list')
      for (const item of t.items) {
        const inline = item.tokens.flatMap((/** @type {any} */ x) => (x.type === 'text' || x.type === 'paragraph' ? x.tokens || [x] : []));
        block(inline, { listItem: t.ordered ? 'number' : 'bullet', level: 1 });
      }
    else if (t.type === 'code') blocks.push({ _type: 'block', _key: key(), style: 'normal', markDefs: [], children: [{ _type: 'span', _key: key(), text: t.text, marks: ['code'] }] });
  }
  return blocks;
}

const slugify = (/** @type {string} */ s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const months = (/** @type {any} */ m) => (Array.isArray(m) ? m.map(Number).filter(Boolean) : []);

/* ── build the documents ── */
/** @type {any[]} */
const docs = [];

console.log('Blog…');
for (const f of (await readdir(join(CONTENT, 'blog'))).filter((f) => f.endsWith('.json'))) {
  const slug = f.replace(/\.json$/, '');
  const p = await json(`blog/${f}`);
  docs.push({
    _id: `post-${slug}`,
    _type: 'post',
    title: i18n('String', both(p, (x) => x.title)),
    slug: { _type: 'slug', current: slug },
    category: i18n('String', both(p, (x) => x.category)),
    publishedAt: p.fr.date,
    mainImage: await image(p.fr.image),
    excerpt: i18n('Text', both(p, (x) => x.excerpt)),
    body: i18n('BlockContent', both(p, (x) => toBlocks(x.body))),
    commentsEnabled: true
  });
}

console.log('Produits…');
for (const f of (await readdir(join(CONTENT, 'products'))).filter((f) => f.endsWith('.json'))) {
  const slug = f.replace(/\.json$/, '');
  const p = await json(`products/${f}`);
  const fr = p.fr;
  const images = [];
  for (const src of fr.images || []) {
    const img = await image(src);
    if (img) images.push({ ...img, _key: key() });
  }
  docs.push({
    _id: `product-${slug}`,
    _type: 'product',
    name: i18n('String', both(p, (x) => x.name)),
    slug: { _type: 'slug', current: slug },
    category: fr.category,
    description: i18n('Text', both(p, (x) => x.description)),
    images,
    glyph: fr.glyph || undefined,
    unit: i18n('String', both(p, (x) => x.unit)),
    price: fr.price || undefined,
    months: months(fr.months),
    inStock: fr.inStock !== false,
    result: fr.result
      ? { before: await image(fr.result.before), after: await image(fr.result.after), caption: i18n('String', both(p, (x) => x.result?.caption)) }
      : undefined
  });
}

console.log('Équipe…');
const team = await json('team.json');
for (const [i, m] of team.fr.members.entries()) {
  const en = team.en?.members?.[i] || {};
  docs.push({
    _id: `team-${slugify(m.name)}`,
    _type: 'teamMember',
    name: m.name,
    role: i18n('String', { fr: m.role, en: en.role }),
    photo: await image(m.photo),
    bio: i18n('Text', { fr: m.bio, en: en.bio }),
    order: (i + 1) * 10
  });
}

console.log('Partenaires…');
const partners = await json('partners.json');
for (const group of /** @type {const} */ (['institutional', 'technical']))
  for (const [i, p] of (partners[group] || []).entries())
    docs.push({ _id: `partner-${slugify(p.name)}`, _type: 'partner', name: p.name, group, logo: await image(p.logo), url: p.url || undefined, order: (i + 1) * 10 });

console.log('Médiathèque…');
const media = await json('mediatheque.json');
for (const [i, d] of media.fr.docs.entries()) {
  const en = media.en?.docs?.[i] || {};
  docs.push({
    _id: `media-doc-${i + 1}`,
    _type: 'mediaItem',
    kind: 'doc',
    title: i18n('String', { fr: d.title, en: en.title }),
    text: i18n('Text', { fr: d.text, en: en.text }),
    image: await image(d.image || d.file),
    file: /\.pdf$/i.test(d.file || '') ? await image(d.file, 'file') : undefined,
    order: (i + 1) * 10
  });
}
for (const [i, ph] of media.fr.photos.entries()) {
  const en = media.en?.photos?.[i] || {};
  docs.push({ _id: `media-photo-${i + 1}`, _type: 'mediaItem', kind: 'photo', title: i18n('String', { fr: ph.caption, en: en.caption }), image: await image(ph.image), order: 100 + (i + 1) * 10 });
}
for (const [i, v] of (media.fr.videos || []).entries()) {
  const en = media.en?.videos?.[i] || {};
  docs.push({ _id: `media-video-${i + 1}`, _type: 'mediaItem', kind: 'video', title: i18n('String', { fr: v.title, en: en.title }), videoUrl: v.url, order: 200 + (i + 1) * 10 });
}

console.log('Calendrier…');
const cal = await json('calendar.json');
for (const [i, c] of cal.fr.crops.entries()) {
  const en = cal.en?.crops?.[i] || {};
  docs.push({
    _id: `crop-${slugify(c.name)}`,
    _type: 'crop',
    name: i18n('String', { fr: c.name, en: en.name }),
    category: c.category,
    sow: months(c.sow),
    nursery: months(c.nursery),
    plant: months(c.plant),
    harvest: months(c.harvest),
    tip: i18n('Text', { fr: c.tip, en: en.tip }),
    order: (i + 1) * 10
  });
}

console.log('Histoire…');
const hist = await json('history.json');
for (const [i, m] of hist.fr.milestones.entries()) {
  const en = hist.en?.milestones?.[i] || {};
  docs.push({
    _id: `milestone-${m.year}-${i + 1}`,
    _type: 'milestone',
    year: String(m.year),
    title: i18n('String', { fr: m.title, en: en.title }),
    text: i18n('Text', { fr: m.text, en: en.text }),
    image: await image(m.image)
  });
}

docs.push({
  _id: 'siteSettings',
  _type: 'siteSettings',
  teamPhoto: await image(team.fr.groupPhoto),
  calendarIntro: i18n('Text', { fr: cal.fr.intro, en: cal.en?.intro }),
  rainfall: cal.fr.rainfall
});

/* drop undefined fields so Sanity gets clean documents */
const clean = (/** @type {any} */ o) => JSON.parse(JSON.stringify(o));

if (DRY) {
  console.log(JSON.stringify(docs.map(clean), null, 2));
  console.log(`\n${docs.length} documents, ${uploaded.size} files (dry run, nothing written).`);
} else {
  const tx = client.transaction();
  for (const d of docs) tx.createOrReplace(clean(d));
  await tx.commit();
  console.log(`\n✔ ${docs.length} documents imported, ${uploaded.size} files uploaded.`);
}
