<script>
  // Comment editor, Stack Overflow style: formatting toolbar, Write / Preview tabs,
  // character counter, name + optional email (new comments and replies), spam guards.
  import { onMount, tick } from 'svelte';
  import { _ } from 'svelte-i18n';
  import { formatComment } from './commentFormat.js';
  import { COMMENT_MIN } from './schemas.js';
  import { rememberedName, rememberName } from './comments.js';

  /**
   * @type {{
   *   mode?: 'new' | 'reply' | 'edit',
   *   initial?: string,
   *   uid: string,
   *   onsubmit: (p: { body: string, name: string, email: string, website: string, elapsed: number }) => Promise<string | null>,
   *   oncancel?: () => void,
   *   autofocus?: boolean
   * }}
   */
  let { mode = 'new', initial = '', uid, onsubmit, oncancel, autofocus = false } = $props();

  // the composer is re-created for every edit, so the first value is all it needs
  // svelte-ignore state_referenced_locally
  let body = $state(initial);
  let name = $state('');
  let email = $state('');
  let keep = $state(true);
  let website = $state(''); // honeypot
  let tab = $state(/** @type {'write' | 'preview'} */ ('write'));
  let sending = $state(false);
  let error = $state('');
  let touched = $state(false);
  /** @type {HTMLTextAreaElement | undefined} */
  let ta = $state();
  const started = Date.now();

  const len = $derived(body.trim().length);
  const tooShort = $derived(len < COMMENT_MIN);
  const tooLong = $derived(len > 5000);
  const nameBad = $derived(mode !== 'edit' && name.trim().length < 2);
  const emailBad = $derived(!!email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));
  const preview = $derived(tab === 'preview' ? formatComment(body) : '');

  onMount(() => {
    name = rememberedName();
    if (autofocus) ta?.focus();
  });

  /** wrap the selection (or a placeholder word) in markers @param {string} before @param {string} after @param {string} sample */
  async function wrap(before, after, sample) {
    if (!ta) return;
    tab = 'write';
    const { selectionStart: a, selectionEnd: b } = ta;
    const sel = body.slice(a, b) || sample;
    body = body.slice(0, a) + before + sel + after + body.slice(b);
    await tick();
    ta.focus();
    ta.setSelectionRange(a + before.length, a + before.length + sel.length);
  }

  /** prefix every selected line @param {string} prefix */
  async function lines(prefix) {
    if (!ta) return;
    tab = 'write';
    const a = body.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    const b = ta.selectionEnd;
    const block = body.slice(a, b) || '';
    const next = (block || ' ').split('\n').map((l) => prefix + l.replace(/^(> |- )/, '')).join('\n');
    // a quote / list needs a blank line before it to be its own block
    const pad = a > 0 && body[a - 2] !== '\n' ? '\n' : '';
    body = body.slice(0, a) + pad + next + body.slice(b);
    await tick();
    ta.focus();
    const end = a + pad.length + next.length;
    ta.setSelectionRange(end, end);
  }

  const tools = $derived([
    { icon: 'ph-text-b', label: $_('comments.formatBold'), run: () => wrap('**', '**', $_('comments.formatBold').toLowerCase()), key: 'b' },
    { icon: 'ph-text-italic', label: $_('comments.formatItalic'), run: () => wrap('*', '*', $_('comments.formatItalic').toLowerCase()), key: 'i' },
    { icon: 'ph-code', label: $_('comments.formatCode'), run: () => wrap('`', '`', 'code'), key: '' },
    { icon: 'ph-link-simple', label: $_('comments.formatLink'), run: () => wrap('[', '](https://)', $_('comments.formatLink').toLowerCase()), key: 'k' },
    { icon: 'ph-quotes', label: $_('comments.formatQuote'), run: () => lines('> '), key: '' },
    { icon: 'ph-list-bullets', label: $_('comments.formatList'), run: () => lines('- '), key: '' }
  ]);

  /** Ctrl/Cmd + B / I / K, Ctrl/Cmd + Enter to send @param {KeyboardEvent} e */
  function keys(e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
      return;
    }
    const t = tools.find((t) => t.key && t.key === e.key.toLowerCase());
    if (t) {
      e.preventDefault();
      t.run();
    }
  }

  async function submit() {
    touched = true;
    if (sending || tooShort || tooLong || nameBad || emailBad) return;
    sending = true;
    error = '';
    if (mode !== 'edit') rememberName(name.trim(), keep);
    const err = await onsubmit({ body: body.trim(), name: name.trim(), email: email.trim(), website, elapsed: Date.now() - started });
    sending = false;
    if (err) {
      error = err;
      return;
    }
    if (mode !== 'edit') {
      body = '';
      touched = false;
      tab = 'write';
    }
  }
</script>

<form
  class="flex flex-col gap-4"
  novalidate
  onsubmit={(e) => {
    e.preventDefault();
    submit();
  }}
>
  <div class="overflow-hidden rounded-2xl border bg-white transition-colors focus-within:border-moss {touched && (tooShort || tooLong) ? 'border-clay' : 'border-line'}">
    <!-- toolbar + tabs -->
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-2 py-1.5">
      <div class="flex items-center gap-0.5" role="toolbar" aria-label={$_('comments.formatHelp')}>
        {#each tools as t}
          <button
            type="button"
            class="grid h-9 w-9 place-items-center rounded-lg text-[18px] text-ink/60 transition hover:bg-white hover:text-ink focus-visible:bg-white"
            title={t.key ? `${t.label} (Ctrl+${t.key.toUpperCase()})` : t.label}
            aria-label={t.label}
            onclick={t.run}
          >
            <i class="ph-bold {t.icon}"></i>
          </button>
        {/each}
      </div>
      <div class="flex rounded-full bg-line/70 p-0.5 text-sm font-semibold" role="tablist">
        {#each [['write', $_('comments.write')], ['preview', $_('comments.preview')]] as [k, label]}
          <button
            type="button"
            role="tab"
            aria-selected={tab === k}
            class="rounded-full px-3.5 py-1.5 transition {tab === k ? 'bg-white text-ink shadow-sm' : 'text-ink/55 hover:text-ink'}"
            onclick={() => (tab = /** @type {'write' | 'preview'} */ (k))}>{label}</button
          >
        {/each}
      </div>
    </div>

    {#if tab === 'write'}
      <label for="cb-{uid}" class="sr-only">{$_('comments.yourComment')}</label>
      <textarea
        bind:this={ta}
        bind:value={body}
        id="cb-{uid}"
        rows={mode === 'new' ? 6 : 4}
        maxlength="6000"
        placeholder={mode === 'reply' ? $_('comments.replyPlaceholder') : $_('comments.placeholder')}
        class="block w-full resize-y border-0 bg-transparent px-5 py-4 text-[17px] leading-relaxed outline-none placeholder:text-ink/35"
        onkeydown={keys}
        aria-invalid={touched && (tooShort || tooLong)}
      ></textarea>
    {:else}
      <div class="c-body min-h-[9.5rem] px-5 py-4">
        {#if preview}{@html preview}{:else}<p class="text-ink/40">{$_('comments.previewEmpty')}</p>{/if}
      </div>
    {/if}

    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-2.5 text-[13px]">
      <code class="hidden truncate font-mono text-ink/40 sm:block">{$_('comments.syntax')}</code>
      <span class="ml-auto tabular-nums font-semibold {tooLong || (touched && tooShort) ? 'text-clay' : len >= COMMENT_MIN ? 'text-moss' : 'text-ink/45'}">
        {#if tooLong}{$_('comments.tooLong')}{:else if len >= COMMENT_MIN}{len} / 5000{:else}{$_('comments.chars', { values: { count: len, min: COMMENT_MIN } })}{/if}
      </span>
    </div>
  </div>
  {#if touched && tooShort}<p class="-mt-2 text-sm text-clay">{$_('comments.tooShort')}</p>{/if}

  {#if mode !== 'edit'}
    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <div class="fl" class:is-invalid={touched && nameBad}>
          <input bind:value={name} id="cn-{uid}" type="text" autocomplete="name" maxlength="60" placeholder=" " aria-invalid={touched && nameBad} />
          <label for="cn-{uid}">{$_('comments.name')}</label>
          <span class="fl-line"></span>
        </div>
        {#if touched && nameBad}<p class="pt-1 text-sm text-clay">{$_('validation.nomMin')}</p>{/if}
      </div>
      <div>
        <div class="fl" class:is-invalid={emailBad}>
          <input bind:value={email} id="ce-{uid}" type="email" autocomplete="email" maxlength="200" placeholder=" " aria-invalid={emailBad} />
          <label for="ce-{uid}">{$_('comments.email')}</label>
          <span class="fl-line"></span>
        </div>
        {#if emailBad}<p class="pt-1 text-sm text-clay">{$_('validation.emailInvalid')}</p>
        {:else}<p class="pt-1 text-[13px] text-ink/45">{$_('comments.emailHint')}</p>{/if}
      </div>
    </div>
    <!-- honeypot: invisible to people, filled by bots -->
    <div class="absolute -left-[9999px]" aria-hidden="true">
      <label>Website <input bind:value={website} name="website" tabindex="-1" autocomplete="off" /></label>
    </div>
  {/if}

  {#if error}
    <p class="flex items-start gap-2 rounded-2xl bg-claysoft px-4 py-3 text-sm font-medium text-cbrown" role="alert">
      <i class="ph-bold ph-warning-circle mt-0.5 text-base"></i>{error}
    </p>
  {/if}

  <div class="flex flex-wrap items-center gap-3">
    <button type="submit" class="btn-primary !px-6 !py-3" disabled={sending} aria-busy={sending}>
      {#if sending}<i class="ph-bold ph-circle-notch animate-spin"></i>{$_('comments.sending')}
      {:else}<i class="ph-bold {mode === 'edit' ? 'ph-check' : 'ph-paper-plane-tilt'}"></i>{mode === 'edit' ? $_('comments.save') : mode === 'reply' ? $_('comments.publishReply') : $_('comments.publish')}{/if}
    </button>
    {#if oncancel}
      <button type="button" class="rounded-full px-4 py-3 text-sm font-semibold text-ink/60 transition hover:bg-line/60 hover:text-ink" onclick={oncancel}>{$_('comments.cancel')}</button>
    {/if}
    {#if mode !== 'edit'}
      <label class="ml-auto flex cursor-pointer items-center gap-2 text-sm text-ink/60">
        <input type="checkbox" bind:checked={keep} class="h-4 w-4 rounded border-line accent-moss" />
        {$_('comments.remember')}
      </label>
    {/if}
  </div>
</form>
