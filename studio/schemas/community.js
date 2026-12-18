// Reader interactions, written by the website's API (server-side token) — editors only
// moderate: hide a comment, read flags. Votes and view counters are not shown in the desk.
import { defineType, defineField } from 'sanity';
import { CommentIcon } from '@sanity/icons/Comment';
import { ThumbsUpIcon } from '@sanity/icons/ThumbsUp';
import { EyeOpenIcon } from '@sanity/icons/EyeOpen';
import { fr } from './locale.js';

export const comment = defineType({
  name: 'comment',
  title: 'Commentaire',
  type: 'document',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'status',
      title: 'Statut',
      type: 'string',
      options: {
        list: [
          { title: 'Publié', value: 'published' },
          { title: 'Masqué (modération)', value: 'hidden' },
          { title: "Supprimé par l'auteur", value: 'deleted' }
        ],
        layout: 'radio'
      },
      initialValue: 'published'
    }),
    defineField({ name: 'post', title: 'Article', type: 'reference', to: [{ type: 'post' }], readOnly: true }),
    defineField({
      name: 'parent',
      title: 'En réponse à',
      type: 'reference',
      to: [{ type: 'comment' }],
      weak: true,
      readOnly: true
    }),
    defineField({ name: 'authorName', title: 'Nom', type: 'string', readOnly: true }),
    defineField({ name: 'authorEmail', title: 'Email (jamais affiché)', type: 'string', readOnly: true }),
    defineField({ name: 'body', title: 'Commentaire', type: 'text', rows: 6, readOnly: true }),
    defineField({ name: 'locale', title: 'Langue', type: 'string', readOnly: true }),
    defineField({ name: 'score', title: 'Score (votes)', type: 'number', readOnly: true, initialValue: 0 }),
    defineField({ name: 'flags', title: 'Signalements', type: 'number', readOnly: true, initialValue: 0 }),
    defineField({ name: 'createdAt', title: 'Publié le', type: 'datetime', readOnly: true }),
    defineField({ name: 'editedAt', title: 'Modifié le', type: 'datetime', readOnly: true }),
    defineField({ name: 'editTokenHash', type: 'string', hidden: true, readOnly: true })
  ],
  orderings: [
    { title: 'Plus récents', name: 'createdDesc', by: [{ field: 'createdAt', direction: 'desc' }] },
    { title: 'Plus signalés', name: 'flagsDesc', by: [{ field: 'flags', direction: 'desc' }] }
  ],
  preview: {
    select: { name: 'authorName', body: 'body', post: 'post.title', status: 'status', flags: 'flags' },
    prepare: ({ name, body, post, status, flags }) => ({
      title: `${name || '—'} : ${(body || '').slice(0, 60)}`,
      subtitle: [status === 'hidden' ? 'Masqué' : status === 'deleted' ? 'Supprimé' : '', flags ? `${flags} signalement(s)` : '', fr(post)]
        .filter(Boolean)
        .join(' · ')
    })
  }
});

export const commentVote = defineType({
  name: 'commentVote',
  title: 'Vote',
  type: 'document',
  icon: ThumbsUpIcon,
  readOnly: true,
  fields: [
    defineField({ name: 'comment', type: 'reference', to: [{ type: 'comment' }], weak: true }),
    defineField({ name: 'voter', type: 'string' }),
    defineField({ name: 'value', type: 'number' })
  ]
});

export const postViews = defineType({
  name: 'postViews',
  title: 'Vues',
  type: 'document',
  icon: EyeOpenIcon,
  readOnly: true,
  fields: [
    defineField({ name: 'post', type: 'reference', to: [{ type: 'post' }], weak: true }),
    defineField({ name: 'count', type: 'number' })
  ]
});
