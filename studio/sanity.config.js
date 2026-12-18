import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { frFRLocale } from '@sanity/locale-fr-fr';
import { internationalizedArray } from 'sanity-plugin-internationalized-array';
import { DocumentTextIcon } from '@sanity/icons/DocumentText';
import { CommentIcon } from '@sanity/icons/Comment';
import { ImagesIcon } from '@sanity/icons/Images';
import { BasketIcon } from '@sanity/icons/Basket';
import { SunIcon } from '@sanity/icons/Sun';
import { UsersIcon } from '@sanity/icons/Users';
import { CaseIcon } from '@sanity/icons/Case';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { CogIcon } from '@sanity/icons/Cog';
import { WarningOutlineIcon } from '@sanity/icons/WarningOutline';
import { EyeClosedIcon } from '@sanity/icons/EyeClosed';
import { StackIcon } from '@sanity/icons/Stack';
import { schemaTypes } from './schemas/index.js';
import { LANGUAGES } from './schemas/locale.js';

const SINGLETONS = new Set(['siteSettings']);
const HIDDEN = new Set(['commentVote', 'postViews']);

/** @type {import('sanity/structure').StructureResolver} */
const structure = (S) =>
  S.list()
    .title('Contenu PSA')
    .items([
      S.listItem().title('Articles du blog').icon(DocumentTextIcon).child(S.documentTypeList('post').title('Articles').defaultOrdering([{ field: 'publishedAt', direction: 'desc' }])),
      S.listItem()
        .title('Commentaires')
        .icon(CommentIcon)
        .child(
          S.list()
            .title('Commentaires')
            .items([
              S.listItem().title('Tous').icon(StackIcon).child(S.documentTypeList('comment').title('Tous les commentaires').defaultOrdering([{ field: 'createdAt', direction: 'desc' }])),
              S.listItem()
                .title('Signalés')
                .icon(WarningOutlineIcon)
                .child(S.documentList().title('Signalés').filter('_type == "comment" && flags > 0').defaultOrdering([{ field: 'flags', direction: 'desc' }])),
              S.listItem().title('Masqués').icon(EyeClosedIcon).child(S.documentList().title('Masqués').filter('_type == "comment" && status == "hidden"'))
            ])
        ),
      S.divider(),
      S.listItem().title('Médiathèque').icon(ImagesIcon).child(S.documentTypeList('mediaItem').title('Médiathèque')),
      S.listItem().title('Produits').icon(BasketIcon).child(S.documentTypeList('product').title('Produits')),
      S.listItem().title('Calendrier des semis').icon(SunIcon).child(S.documentTypeList('crop').title('Cultures')),
      S.divider(),
      S.listItem().title('Équipe').icon(UsersIcon).child(S.documentTypeList('teamMember').title('Équipe')),
      S.listItem().title('Partenaires').icon(CaseIcon).child(S.documentTypeList('partner').title('Partenaires')),
      S.listItem().title('Histoire').icon(CalendarIcon).child(S.documentTypeList('milestone').title('Histoire')),
      S.divider(),
      S.listItem().title('Réglages du site').icon(CogIcon).child(S.document().schemaType('siteSettings').documentId('siteSettings'))
    ]);

export default defineConfig({
  name: 'psa',
  title: "Pépinière Semences d'Avenir",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'missing-project-id',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [
    structureTool({ structure }),
    // FR/EN fields: each translatable field holds one row per language (French required, English optional)
    internationalizedArray({
      languages: LANGUAGES,
      defaultLanguages: ['fr'],
      fieldTypes: ['string', 'text', 'blockContent'],
      buttonLocations: ['field', 'document'],
      languageDisplay: 'titleAndCode'
    }),
    visionTool(),
    frFRLocale()
  ],
  schema: {
    types: schemaTypes,
    // no "create new" for singletons / machine-written types
    templates: (prev) => prev.filter((t) => !SINGLETONS.has(t.schemaType) && !HIDDEN.has(t.schemaType))
  },
  document: {
    actions: (prev, { schemaType }) =>
      SINGLETONS.has(schemaType) ? prev.filter((a) => !['duplicate', 'delete', 'unpublish'].includes(a.action || '')) : prev
  }
});
