<script>
  // One comment, Stack Overflow style: vote column, body, action links and author card;
  // replies are listed compactly underneath (one level), the first ones visible.
  import { _ } from 'svelte-i18n';
  import CommentComposer from './CommentComposer.svelte';
  import CommentItem from './CommentItem.svelte';
  import { ago, initials, tint, canEdit, tokenOf } from './comments.js';

  /**
   * @typedef {import('./comments.js').PublicComment} PublicComment
   * @typedef {import('./comments.js').Ctx} Ctx
   */
  /** @type {{ c: PublicComment, replies?: PublicComment[], ctx: Ctx, compact?: boolean, onreply?: () => void }} */
  let { c, replies = [], ctx, compact = false, onreply } = $props();

  const SHOWN = 3;
  let editing = $state(false);
  let replying = $state(false);
  let all = $state(false);
  // own comments: token kept in this browser; re-check when the list changes
  const mine = $derived(!c.deleted && !!(typeof localStorage !== 'undefined' && tokenOf(c.id) && c.createdAt));
  const editable = $derived(mine && canEdit(c));
  const visible = $derived(all ? replies : replies.slice(0, SHOWN));
  const startReply = () => (onreply ? onreply() : (replying = true));

  /** @param {number} v */
  const vote = (v) => ctx.vote(c, c.myVote === v ? 0 : v);
</script>

{#snippet actions()}
  <div class="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] font-semibold text-ink/50">
    {#if ctx.open}
      <button type="button" class="c-act" onclick={startReply}><i class="ph-bold ph-arrow-bend-up-left"></i>{$_('comments.reply')}</button>
    {/if}
    <button type="button" class="c-act" onclick={() => ctx.share(c)}><i class="ph-bold ph-link-simple"></i>{$_('comments.share')}</button>
    {#if editable}
      <button type="button" class="c-act" onclick={() => (editing = true)}><i class="ph-bold ph-pencil-simple"></i>{$_('comments.edit')}</button>
    {/if}
    {#if mine}
      <button type="button" class="c-act hover:!text-clay" onclick={() => ctx.del(c)}><i class="ph-bold ph-trash"></i>{$_('comments.delete')}</button>
    {:else}
      <button type="button" class="c-act" onclick={() => ctx.flag(c)}><i class="ph-bold ph-flag"></i>{$_('comments.flag')}</button>
    {/if}
  </div>
{/snippet}

{#snippet editor()}
  <CommentComposer
    mode="edit"
    uid="e-{c.id}"
    initial={c.body}
    autofocus
    oncancel={() => (editing = false)}
    onsubmit={async (p) => {
      const err = await ctx.edit(c, p.body);
      if (!err) editing = false;
      return err;
    }}
  />
{/snippet}

{#if compact}
  <!-- reply: score · body – author · date -->
  <li id="comment-{c.id}" class="c-row group/r flex gap-3 py-3.5 {ctx.highlight === c.id ? 'is-hl' : ''}">
    <div class="flex w-10 shrink-0 flex-col items-center pt-0.5">
      {#if !c.deleted}
        <button
          type="button"
          class="grid h-7 w-7 place-items-center rounded-full text-[15px] transition {c.myVote === 1 ? 'bg-moss text-white' : 'text-ink/35 opacity-100 hover:bg-sage hover:text-moss md:opacity-0 md:group-hover/r:opacity-100 md:focus-visible:opacity-100'}"
          aria-label={c.myVote === 1 ? $_('comments.undoVote') : $_('comments.upvote')}
          aria-pressed={c.myVote === 1}
          onclick={() => vote(1)}><i class="ph-fill ph-caret-up"></i></button
        >
        {#if c.score}<span class="text-sm font-bold tabular-nums {c.score > 0 ? 'text-moss' : 'text-clay'}">{c.score}</span>{/if}
      {/if}
    </div>
    <div class="min-w-0 flex-1">
      {#if c.deleted}
        <p class="text-[15px] italic text-ink/40">{$_('comments.deleted')}</p>
      {:else if editing}
        {@render editor()}
      {:else}
        <div class="c-body c-compact">
          {@html c.html}
          <span class="whitespace-nowrap text-[14px]">
            –&nbsp;<span class="font-bold text-cgreen">{c.name}</span>{#if mine}<span class="ml-1.5 rounded-full bg-sage px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-moss">{$_('comments.you')}</span>{/if}
            <a href="#comment-{c.id}" class="ml-1 text-ink/45 hover:text-ink"><time datetime={c.createdAt} title={new Date(c.createdAt).toLocaleString(ctx.lang)}>{ago(c.createdAt, ctx.lang)}</time></a>{#if c.editedAt}<span class="text-ink/40"> · {$_('comments.edited')}</span>{/if}
          </span>
        </div>
        <div class="mt-1.5 md:opacity-0 md:transition md:group-hover/r:opacity-100 md:group-focus-within/r:opacity-100">{@render actions()}</div>
      {/if}
    </div>
  </li>
{:else}
  <article id="comment-{c.id}" class="c-row flex gap-4 py-8 md:gap-6 {ctx.highlight === c.id ? 'is-hl' : ''}">
    <!-- vote column -->
    <div class="flex w-11 shrink-0 flex-col items-center gap-1 md:w-12">
      {#if !c.deleted}
        <button
          type="button"
          class="c-vote {c.myVote === 1 ? 'is-up' : ''}"
          aria-label={c.myVote === 1 ? $_('comments.undoVote') : $_('comments.upvote')}
          aria-pressed={c.myVote === 1}
          onclick={() => vote(1)}><i class="ph-fill ph-caret-up"></i></button
        >
        <span class="py-0.5 text-xl font-bold tabular-nums {c.score > 0 ? 'text-moss' : c.score < 0 ? 'text-clay' : 'text-ink/70'}" aria-label="{$_('comments.score')} {c.score}">{c.score}</span>
        <button
          type="button"
          class="c-vote {c.myVote === -1 ? 'is-down' : ''}"
          aria-label={c.myVote === -1 ? $_('comments.undoVote') : $_('comments.downvote')}
          aria-pressed={c.myVote === -1}
          onclick={() => vote(-1)}><i class="ph-fill ph-caret-down"></i></button
        >
      {/if}
    </div>

    <div class="min-w-0 flex-1">
      {#if c.deleted}
        <p class="rounded-2xl border border-dashed border-line px-5 py-4 italic text-ink/45">{$_('comments.deleted')}</p>
      {:else if editing}
        {@render editor()}
      {:else}
        <div class="c-body">{@html c.html}</div>

        <div class="mt-5 flex flex-wrap items-end justify-between gap-4">
          {@render actions()}
          <!-- author card -->
          <div class="flex items-center gap-3 rounded-2xl px-3 py-2 {mine ? 'bg-sage' : 'bg-paper'}">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-bold {tint(c.name)}" aria-hidden="true">{initials(c.name)}</span>
            <div class="leading-tight">
              <a href="#comment-{c.id}" class="block text-[13px] text-ink/50 hover:text-ink">
                {$_('comments.commented')}
                <time datetime={c.createdAt} title={new Date(c.createdAt).toLocaleString(ctx.lang)}>{ago(c.createdAt, ctx.lang)}</time>{#if c.editedAt}<span> · {$_('comments.edited')}</span>{/if}
              </a>
              <span class="font-bold text-cgreen">{c.name}</span>{#if mine}<span class="ml-1.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-moss">{$_('comments.you')}</span>{/if}
            </div>
          </div>
        </div>
      {/if}

      <!-- replies -->
      {#if replies.length}
        <ul class="mt-6 divide-y divide-line border-y border-line">
          {#each visible as r (r.id)}
            <CommentItem c={r} {ctx} compact onreply={() => (replying = true)} />
          {/each}
        </ul>
        {#if replies.length > SHOWN}
          <button type="button" class="mt-3 text-sm font-semibold text-moss hover:underline" onclick={() => (all = !all)}>
            {all ? $_('comments.hideReplies') : $_('comments.showReplies', { values: { count: replies.length - SHOWN } })}
          </button>
        {/if}
      {/if}

      {#if ctx.open && !c.deleted}
        {#if replying}
          <div class="mt-5 rounded-[24px] bg-paper p-4 md:p-5">
            <CommentComposer
              mode="reply"
              uid="r-{c.id}"
              autofocus
              oncancel={() => (replying = false)}
              onsubmit={async (p) => {
                const err = await ctx.reply(c.id, p);
                if (!err) {
                  replying = false;
                  all = true;
                }
                return err;
              }}
            />
          </div>
        {:else}
          <button type="button" class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/50 transition hover:text-moss" onclick={() => (replying = true)}>
            <i class="ph-bold ph-plus"></i>{$_('comments.addReply')}
          </button>
        {/if}
      {/if}
    </div>
  </article>
{/if}
