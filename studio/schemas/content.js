// Editorial content: blog, médiathèque, équipe, partenaires, calendrier, histoire, produits.
import { defineType, defineField } from 'sanity';
import { DocumentTextIcon } from '@sanity/icons/DocumentText';
import { ImagesIcon } from '@sanity/icons/Images';
import { UsersIcon } from '@sanity/icons/Users';
import { CogIcon } from '@sanity/icons/Cog';
import { CaseIcon } from '@sanity/icons/Case';
import { SunIcon } from '@sanity/icons/Sun';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { BasketIcon } from '@sanity/icons/Basket';
import { frRequired, fr } from './locale.js';

const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'].map((title, i) => ({
  title,
  value: i + 1
}));
const months = (/** @type {string} */ name, /** @type {string} */ title) =>
  defineField({ name, title, type: 'array', of: [{ type: 'number' }], options: { list: MONTHS, layout: 'grid' } });

const order = defineField({
  name: 'order',
  title: "Ordre d'affichage",
  type: 'number',
  description: 'Plus petit = affiché en premier',
  initialValue: 100
});
const byOrder = [{ title: "Ordre d'affichage", name: 'order', by: [{ field: 'order', direction: 'asc' }] }];

/* ── Blog ── */
export const post = defineType({
  name: 'post',
  title: 'Article',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    { name: 'content', title: 'Contenu', default: true },
    { name: 'meta', title: 'Publication' }
  ],
  fields: [
    defineField({ name: 'title', title: 'Titre', type: 'internationalizedArrayString', group: 'content', validation: frRequired }),
    defineField({
      name: 'slug',
      title: 'Adresse (slug)',
      type: 'slug',
      group: 'meta',
      options: { source: (/** @type {any} */ doc) => fr(doc.title), maxLength: 96 },
      validation: (Rule) => Rule.required()
    }),
    defineField({ name: 'category', title: 'Catégorie', type: 'internationalizedArrayString', group: 'meta' }),
    defineField({ name: 'publishedAt', title: 'Date de publication', type: 'date', group: 'meta', validation: (Rule) => Rule.required() }),
    defineField({
      name: 'mainImage',
      title: 'Image principale',
      type: 'image',
      group: 'content',
      options: { hotspot: true },
      validation: (Rule) => Rule.required()
    }),
    defineField({ name: 'excerpt', title: 'Chapeau / résumé', type: 'internationalizedArrayText', group: 'content', validation: frRequired }),
    defineField({ name: 'body', title: 'Article', type: 'internationalizedArrayBlockContent', group: 'content' }),
    defineField({
      name: 'commentsEnabled',
      title: 'Commentaires ouverts',
      type: 'boolean',
      group: 'meta',
      initialValue: true
    })
  ],
  orderings: [{ title: 'Plus récents', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', subtitle: 'publishedAt', media: 'mainImage' },
    prepare: ({ title, subtitle, media }) => ({ title: fr(title), subtitle, media })
  }
});

/* ── Médiathèque ── */
export const mediaItem = defineType({
  name: 'mediaItem',
  title: 'Élément de médiathèque',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          { title: 'Document (PDF, certificat…)', value: 'doc' },
          { title: 'Photo', value: 'photo' },
          { title: 'Vidéo (YouTube)', value: 'video' }
        ],
        layout: 'radio'
      },
      initialValue: 'photo',
      validation: (Rule) => Rule.required()
    }),
    defineField({ name: 'title', title: 'Titre / légende', type: 'internationalizedArrayString', validation: frRequired }),
    defineField({
      name: 'text',
      title: 'Description',
      type: 'internationalizedArrayText',
      hidden: ({ parent }) => parent?.kind !== 'doc'
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      description: 'Pour un document : aperçu (ex. scan du certificat).',
      hidden: ({ parent }) => parent?.kind === 'video'
    }),
    defineField({
      name: 'file',
      title: 'Fichier à télécharger (PDF)',
      type: 'file',
      hidden: ({ parent }) => parent?.kind !== 'doc'
    }),
    defineField({
      name: 'videoUrl',
      title: 'Lien YouTube',
      type: 'url',
      hidden: ({ parent }) => parent?.kind !== 'video'
    }),
    order
  ],
  orderings: byOrder,
  preview: {
    select: { title: 'title', kind: 'kind', media: 'image' },
    prepare: ({ title, kind, media }) => ({
      title: fr(title),
      subtitle: { doc: 'Document', photo: 'Photo', video: 'Vidéo' }[/** @type {'doc'} */ (kind)] || '',
      media
    })
  }
});

/* ── Équipe ── */
export const teamMember = defineType({
  name: 'teamMember',
  title: "Membre de l'équipe",
  type: 'document',
  icon: UsersIcon,
  fields: [
    defineField({ name: 'name', title: 'Nom', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'role', title: 'Fonction', type: 'internationalizedArrayString', validation: frRequired }),
    defineField({ name: 'photo', title: 'Photo', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'bio', title: 'Biographie (facultatif)', type: 'internationalizedArrayText' }),
    order
  ],
  orderings: byOrder,
  preview: { select: { title: 'name', role: 'role', media: 'photo' }, prepare: ({ title, role, media }) => ({ title, subtitle: fr(role), media }) }
});

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Réglages du site',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({ name: 'teamPhoto', title: "Photo de groupe de l'équipe", type: 'image', options: { hotspot: true } }),
    defineField({ name: 'calendarIntro', title: 'Calendrier — introduction', type: 'internationalizedArrayText' }),
    defineField({
      name: 'rainfall',
      title: 'Calendrier — pluviométrie moyenne (mm, janvier → décembre)',
      type: 'array',
      of: [{ type: 'number' }],
      validation: (Rule) => Rule.length(12).warning('12 valeurs attendues (une par mois)')
    })
  ],
  preview: { prepare: () => ({ title: 'Réglages du site' }) }
});

/* ── Partenaires ── */
export const partner = defineType({
  name: 'partner',
  title: 'Partenaire',
  type: 'document',
  icon: CaseIcon,
  fields: [
    defineField({ name: 'name', title: 'Nom', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({
      name: 'group',
      title: 'Catégorie',
      type: 'string',
      options: {
        list: [
          { title: 'Institutionnel', value: 'institutional' },
          { title: 'Technique', value: 'technical' }
        ],
        layout: 'radio'
      },
      initialValue: 'institutional',
      validation: (Rule) => Rule.required()
    }),
    defineField({ name: 'logo', title: 'Logo', type: 'image', validation: (Rule) => Rule.required() }),
    defineField({ name: 'url', title: 'Site web (facultatif)', type: 'url' }),
    order
  ],
  orderings: byOrder,
  preview: { select: { title: 'name', subtitle: 'group', media: 'logo' } }
});

/* ── Calendrier des semis ── */
export const crop = defineType({
  name: 'crop',
  title: 'Culture (calendrier)',
  type: 'document',
  icon: SunIcon,
  fields: [
    defineField({ name: 'name', title: 'Nom', type: 'internationalizedArrayString', validation: frRequired }),
    defineField({
      name: 'category',
      title: 'Groupe',
      type: 'string',
      options: {
        list: [
          { title: 'Vivrier', value: 'vivrier' },
          { title: 'Maraîcher', value: 'maraicher' },
          { title: 'Fruitier', value: 'fruitier' },
          { title: 'Culture de rente', value: 'rente' }
        ]
      },
      validation: (Rule) => Rule.required()
    }),
    months('sow', 'Semis direct'),
    months('nursery', 'Pépinière'),
    months('plant', 'Plantation / repiquage'),
    months('harvest', 'Récolte'),
    defineField({ name: 'tip', title: 'Conseil', type: 'internationalizedArrayText' }),
    order
  ],
  orderings: byOrder,
  preview: { select: { name: 'name', subtitle: 'category' }, prepare: ({ name, subtitle }) => ({ title: fr(name), subtitle }) }
});

/* ── Histoire ── */
export const milestone = defineType({
  name: 'milestone',
  title: 'Étape (histoire)',
  type: 'document',
  icon: CalendarIcon,
  fields: [
    defineField({ name: 'year', title: 'Année', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'title', title: 'Titre', type: 'internationalizedArrayString', validation: frRequired }),
    defineField({ name: 'text', title: 'Texte', type: 'internationalizedArrayText' }),
    defineField({ name: 'image', title: 'Image (facultatif)', type: 'image', options: { hotspot: true } })
  ],
  orderings: [{ title: 'Année', name: 'year', by: [{ field: 'year', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'year', media: 'image' }, prepare: ({ title, subtitle, media }) => ({ title: fr(title), subtitle, media }) }
});

/* ── Produits ── */
const CATEGORIES = [
  { title: 'Plants et semences', value: 'plants-semences' },
  { title: 'Fertilisants et protecteurs', value: 'fertilisants' },
  { title: 'Tisanes, miel et santé', value: 'tisanes-miel' },
  { title: 'Formations', value: 'formations' },
  { title: 'Prestations', value: 'prestations' },
  { title: 'Naturopathie', value: 'naturopathie' },
  { title: 'Équipements', value: 'equipements' }
];
const GLYPHS = ['agrume', 'butte', 'charbon', 'feuille', 'goutte', 'graine', 'houe', 'livre', 'main', 'miel', 'pousse', 'racines', 'sillon', 'soleil', 'tige', 'tisane'];

export const product = defineType({
  name: 'product',
  title: 'Produit',
  type: 'document',
  icon: BasketIcon,
  fields: [
    defineField({ name: 'name', title: 'Nom', type: 'internationalizedArrayString', validation: frRequired }),
    defineField({
      name: 'slug',
      title: 'Identifiant',
      type: 'slug',
      options: { source: (/** @type {any} */ doc) => fr(doc.name), maxLength: 64 },
      validation: (Rule) => Rule.required()
    }),
    defineField({ name: 'category', title: 'Catégorie', type: 'string', options: { list: CATEGORIES }, validation: (Rule) => Rule.required() }),
    defineField({ name: 'description', title: 'Description', type: 'internationalizedArrayText' }),
    defineField({ name: 'images', title: 'Photos', type: 'array', of: [{ type: 'image', options: { hotspot: true } }] }),
    defineField({
      name: 'glyph',
      title: 'Illustration (si pas de photo)',
      type: 'string',
      options: { list: GLYPHS }
    }),
    defineField({ name: 'unit', title: 'Conditionnement', type: 'internationalizedArrayString' }),
    defineField({ name: 'price', title: 'Prix (facultatif)', type: 'string' }),
    months('months', 'Mois de disponibilité'),
    defineField({ name: 'inStock', title: 'Disponible', type: 'boolean', initialValue: true }),
    defineField({
      name: 'result',
      title: 'Résultat avant / après (facultatif)',
      type: 'object',
      options: { collapsible: true, collapsed: true },
      fields: [
        { name: 'before', title: 'Avant', type: 'image' },
        { name: 'after', title: 'Après', type: 'image' },
        { name: 'caption', title: 'Légende', type: 'internationalizedArrayString' }
      ]
    })
  ],
  preview: { select: { name: 'name', subtitle: 'category', media: 'images.0' }, prepare: ({ name, subtitle, media }) => ({ title: fr(name), subtitle, media }) }
});
