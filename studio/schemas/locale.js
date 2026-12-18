// Bilingual content uses sanity-plugin-internationalized-array (configured in sanity.config.js):
// a translatable field is a list of { language, value } rows — French is the reference
// (required), English is optional; the website falls back to French for any empty English row.
import { defineType, defineArrayMember } from 'sanity';

export const LANGUAGES = [
  { id: 'fr', title: 'Français' },
  { id: 'en', title: 'English' }
];

/** French value of an internationalized array (previews, slugs) @param {any} field */
export const fr = (field) =>
  Array.isArray(field) ? field.find((i) => (i?.language ?? i?._key) === 'fr')?.value ?? '' : field ?? '';

/** validation: the French row must be filled @param {any} Rule */
export const frRequired = (Rule) =>
  Rule.custom((/** @type {any} */ v) => (fr(v) && (typeof fr(v) !== 'string' || fr(v).trim()) ? true : 'Le français est obligatoire'));

/** rich text used in blog articles (translated through internationalizedArrayBlockContent) */
export const blockContent = defineType({
  name: 'blockContent',
  title: 'Texte riche',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Paragraphe', value: 'normal' },
        { title: 'Titre 2', value: 'h2' },
        { title: 'Titre 3', value: 'h3' },
        { title: 'Citation', value: 'blockquote' }
      ],
      lists: [
        { title: 'Liste à puces', value: 'bullet' },
        { title: 'Liste numérotée', value: 'number' }
      ],
      marks: {
        decorators: [
          { title: 'Gras', value: 'strong' },
          { title: 'Italique', value: 'em' },
          { title: 'Code', value: 'code' }
        ],
        annotations: [
          {
            name: 'link',
            type: 'object',
            title: 'Lien',
            fields: [
              {
                name: 'href',
                type: 'url',
                title: 'URL',
                validation: (Rule) => Rule.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] })
              }
            ]
          }
        ]
      }
    }),
    defineArrayMember({
      type: 'image',
      options: { hotspot: true },
      fields: [
        { name: 'alt', type: 'string', title: 'Texte alternatif' },
        { name: 'caption', type: 'string', title: 'Légende' }
      ]
    })
  ]
});
