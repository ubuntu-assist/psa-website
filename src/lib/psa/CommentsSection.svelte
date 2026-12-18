<script>
  // Blog discussion (Stack Overflow style): sorted comments with votes, one level of replies,
  // author-only edit (15 min) / delete, flagging, permalinks, Markdown-lite composer.
  // Data lives in Sanity (or .data/community.json in dev) behind /api/blog/[slug]/comments.
  import { onMount } from 'svelte';
  import { _, json, locale } from 'svelte-i18n';
  import CommentItem from './CommentItem.svelte';
  import CommentComposer from './CommentComposer.svelte';
  import { toast } from './toast.svelte.js';
  import { api, saveToken, tokenOf, forgetToken } from './comments.js';

  /** @typedef {import('./comments.js').PublicComment} PublicComment */

  /** @type {{ slug: string, enabled?: boolean, count?: number, views?: number | null }} */
  let { slug, enabled = true, count = $bindable(0), views = $bindable(null) } = $props();

  let phase = $state(/** @type {'loading' | 'ready' | 'error' | 'unavailable'} */ ('loading'));
  let comments = $state(/** @type {PublicComment[]} */ ([]));
  let open = $state(true);
  let sort = $state(/** @type {'score' | 'new' | 'old'} */ ('score'));
  let highlight = $state('');

  const lang = $derived(String($locale || 'fr').startsWith('en') ? 'en' : 'fr');
  const top = $derived(comments.filter((c) => !c.parentId));
  const repliesOf = $derived.by(() => {
    /** @type {Record<string, PublicComment[]>} */
    const m = {};
    for (const c of comments)
      if (c.parentId) (m[c.parentId] ||= []).push(c);
    // replies always read in order
    for (const k in m) m[k].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return m;
  });
  const sorted = $derived(
    [...top].sort((a, b) => {
      if (sort === 'new') return b.createdAt.localeCompare(a.createdAt);
      if (sort === 'old') return a.createdAt.localeCompare(b.createdAt);
      // highest score; deleted ones sink; ties → oldest first (like SO)
      return Number(a.deleted) - Number(b.deleted) || b.score - a.score || a.createdAt.localeCompare(b.createdAt);
    })
  );
  // deleted placeholders are not counted
  $effect(() => {
    count = comments.filter((c) => !c.deleted).length;
  });

  /** translated error message for an API error code @param {any} r */
  function msg(r) {
    const e = String(r?.error || '');
    if (e.includes('.')) return $_(e); // zod messages are i18n keys
    if (e === 'closed') return $_('comments.closed');
    if (e === 'not_configured') return $_('comments.unavailable');
    const k = `comments.errors.${e}`;
    const t = $_(k);
    return t === k ? $_('comments.errors.default') : t;
  }

  async function load() {
    phase = 'loading';
    const r = await api(`/api/blog/${slug}/comments`);
    if (r.status === 503) {
      phase = 'unavailable';
      return;
    }
    if (!r.ok) {
      phase = 'error';
      return;
    }
    comments = r.comments || [];
    open = enabled && r.open !== false;
    if (typeof r.views === 'number' && views === null) views = r.views;
    phase = 'ready';
    focusHash();
  }

  /** scroll to and flash a #comment-… permalink */
  function focusHash() {
    const id = location.hash.startsWith('#comment-') ? location.hash.slice(9) : '';
    if (!id || !comments.some((c) => c.id === id)) return;
    highlight = id;
    requestAnimationFrame(() => document.getElementById(`comment-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    setTimeout(() => (highlight = ''), 3200);
  }

  onMount(() => {
    load();
    addEventListener('hashchange', focusHash);
    return () => removeEventListener('hashchange', focusHash);
  });

  /** @param {PublicComment} c @param {Partial<PublicComment>} patch */
  const update = (c, patch) => (comments = comments.map((x) => (x.id === c.id ? { ...x, ...patch } : x)));

  /** @param {string} parentId @param {any} p */
  async function create(parentId, p) {
    const r = await api(`/api/blog/${slug}/comments`, { method: 'POST', json: { ...p, parentId, lang } });
    if (!r.ok) return msg(r);
    if (r.comment) {
      saveToken(r.comment.id, r.token);
      comments = [...comments, r.comment];
      toast($_('comments.posted'));
      if (!parentId) {
        sort = 'new';
        highlight = r.comment.id;
        requestAnimationFrame(() => document.getElementById(`comment-${r.comment.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        setTimeout(() => (highlight = ''), 3200);
      }
    }
    return null;
  }

  /** @type {import('./comments.js').Ctx} */
  const ctx = $derived({
    lang,
    open,
    highlight,
    async vote(c, v) {
      const before = { score: c.score, myVote: c.myVote };
      update(c, { score: c.score - c.myVote + v, myVote: v }); // optimistic
      const r = await api(`/api/comments/${c.id}/vote`, { method: 'POST', json: { value: v } });
      if (r.ok) update(c, { score: r.score, myVote: r.myVote });
      else {
        update(c, before);
        toast(msg(r), 'error');
      }
    },
    reply: (parentId, p) => create(parentId, p),
    async edit(c, body) {
      const r = await api(`/api/comments/${c.id}`, { method: 'PATCH', json: { token: tokenOf(c.id), body } });
      if (!r.ok) return msg(r);
      update(c, { body: r.comment.body, html: r.comment.html, editedAt: r.comment.editedAt });
      return null;
    },
    async del(c) {
      if (!confirm($_('comments.confirmDelete'))) return;
      const r = await api(`/api/comments/${c.id}`, { method: 'DELETE', json: { token: tokenOf(c.id) } });
      if (!r.ok) return toast(msg(r), 'error');
      forgetToken(c.id);
      if (r.deleted === 'soft') update(c, { deleted: true, body: '', html: '', name: '' });
      else comments = comments.filter((x) => x.id !== c.id);
    },
    async flag(c) {
      const r = await api(`/api/comments/${c.id}/flag`, { method: 'POST' });
      toast(r.ok ? $_('comments.flagged') : msg(r), r.ok ? 'info' : 'error');
    },
    async share(c) {
      const url = `${location.origin}${location.pathname}#comment-${c.id}`;
      try {
        await navigator.clipboard.writeText(url);
        toast($_('comments.copied'), 'info');
      } catch {
        prompt($_('comments.share'), url);
      }
    }
  });

  const tips = $derived(/** @type {string[]} */ (/** @type {unknown} */ ($json('comments.tips'))) || []);

  const SORTS = /** @type {const} */ ([
    ['score', 'comments.sortScore'],
    ['new', 'comments.sortNew'],
    ['old', 'comments.sortOld']
  ]);
</script>

<section id="commentaires" class="scroll-mt-28" aria-labelledby="comments-title">
  <div class="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
    <div>
      <span class="t-badge !px-4 !py-1.5">{$_('comments.label')}</span>
      <h2 id="comments-title" class="t-h3 mt-4">
        {phase === 'ready' ? $_('comments.title', { values: { count } }) : $_('comments.title', { values: { count: 0 } })}
      </h2>
    </div>
    {#if phase === 'ready' && top.length > 1}
      <div class="flex items-center gap-3">
        <span class="hidden text-sm font-semibold text-ink/50 sm:block">{$_('comments.sortLabel')}</span>
        <div class="flex whitespace-nowrap rounded-full border border-line bg-white p-1 text-[13px] font-semibold sm:text-sm" role="tablist" aria-label={$_('comments.sortLabel')}>
          {#each SORTS as [k, label]}
            <button
              type="button"
              role="tab"
              aria-selected={sort === k}
              class="rounded-full px-3 py-1.5 transition sm:px-3.5 {sort === k ? 'bg-ink text-white' : 'text-ink/60 hover:text-ink'}"
              onclick={() => (sort = k)}>{$_(label)}</button
            >
          {/each}
        </div>
      </div>
    {/if}
  </div>

  {#if phase === 'loading'}
    <div class="divide-y divide-line" aria-busy="true">
      {#each [0, 1] as i}
        <div class="flex animate-pulse gap-6 py-8" style="animation-delay: {i * 150}ms">
          <div class="flex w-12 flex-col items-center gap-2"><div class="h-9 w-9 rounded-full bg-line"></div><div class="h-5 w-6 rounded bg-line"></div><div class="h-9 w-9 rounded-full bg-line"></div></div>
          <div class="flex-1 space-y-3 pt-1"><div class="h-4 w-11/12 rounded bg-line"></div><div class="h-4 w-4/5 rounded bg-line"></div><div class="h-4 w-2/5 rounded bg-line"></div></div>
        </div>
      {/each}
    </div>
  {:else if phase === 'error'}
    <div class="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-claysoft px-6 py-5">
      <p class="flex items-center gap-2 font-semibold text-cbrown"><i class="ph-bold ph-wifi-slash text-xl"></i>{$_('comments.loadError')}</p>
      <button type="button" class="btn-ghost !px-5 !py-2.5" onclick={load}><i class="ph-bold ph-arrow-clockwise"></i>{$_('comments.retry')}</button>
    </div>
  {:else if phase === 'unavailable'}
    <div class="mt-8 flex items-center gap-4 rounded-[24px] bg-paper px-6 py-6">
      <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl text-moss"><i class="ph-bold ph-chats-circle"></i></span>
      <p class="font-semibold text-ink/70">{$_('comments.unavailable')}</p>
    </div>
  {:else}
    {#if sorted.length}
      <div class="divide-y divide-line">
        {#each sorted as c (c.id)}
          <CommentItem {c} replies={repliesOf[c.id] || []} {ctx} />
        {/each}
      </div>
    {:else}
      <div class="flex flex-col items-center gap-3 py-14 text-center">
        <span class="grid h-16 w-16 place-items-center rounded-[20px] bg-sage text-3xl text-moss"><i class="ph-bold ph-chats-circle"></i></span>
        <p class="t-h4">{$_('comments.emptyTitle')}</p>
        {#if open}<p class="max-w-md text-ink/60">{$_('comments.emptyText')}</p>{/if}
      </div>
    {/if}

    <!-- new comment -->
    <div class="mt-4 border-t border-line pt-10">
      {#if open}
        <h3 class="t-h4">{$_('comments.yourComment')}</h3>
        <div class="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_240px]">
          <div class="min-w-0"><CommentComposer uid="new" onsubmit={(p) => create('', p)} /></div>
          <aside class="h-fit rounded-[24px] bg-sunsoft p-5 text-[15px]">
            <p class="flex items-center gap-2 font-bold text-cbrown"><i class="ph-bold ph-lightbulb"></i>{$_('comments.tipsTitle')}</p>
            <ul class="mt-3 space-y-2 text-cbrown/80">
              {#each tips as tip}
                <li class="flex gap-2"><i class="ph-bold ph-check mt-1 text-xs"></i>{tip}</li>
              {/each}
            </ul>
            <p class="mt-4 border-t border-cbrown/15 pt-3 text-[13px] text-cbrown/70">{$_('comments.editWindow')}</p>
          </aside>
        </div>
      {:else}
        <p class="flex items-center gap-2 rounded-[24px] bg-paper px-6 py-5 font-semibold text-ink/60"><i class="ph-bold ph-lock-simple"></i>{$_('comments.closed')}</p>
      {/if}
    </div>
  {/if}
</section>

<style>
  :global(.c-row) {
    transition: background-color 0.6s;
  }
  :global(.c-row.is-hl) {
    background-color: #fff3c4;
    border-radius: 20px;
    box-shadow: 0 0 0 12px #fff3c4;
  }
</style>
