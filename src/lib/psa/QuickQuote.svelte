<script>
  // Sentence-style quote request, after codrops/NaturalLanguageForm (MIT): the visitor
  // completes a sentence (who, where, what, when) with inline selects and fields, and it is
  // sent pre-filled to PSA's WhatsApp. Works with the keyboard; values are real form controls.
  import { _, json } from 'svelte-i18n';
  import { glyph, wa } from './data.js';
  import { burst } from './motion.js';

  const roles = $derived(/** @type {string[]} */ ($json('quickQuote.roles') || []));
  const whens = $derived(/** @type {string[]} */ ($json('quickQuote.whenOptions') || []));

  let role = $state(0);
  let place = $state('Dschang');
  let need = $state('');
  let when = $state(0);
  let error = $state(false);

  /** @param {SubmitEvent} e */
  const send = (e) => {
    e.preventDefault();
    if (!need.trim()) return void (error = true);
    const sentence = `${$_('quickQuote.iAm')} ${roles[role]} ${$_('quickQuote.in')} ${place.trim() || '—'} ${$_('quickQuote.lookingFor')} ${need.trim()} ${$_('quickQuote.for')} ${whens[when]}.`;
    burst(/** @type {HTMLFormElement} */ (e.currentTarget).querySelector('[type=submit]'));
    window.open(wa(`${$_('quickQuote.msgIntro')}\n${sentence}`), '_blank', 'noopener');
  };

  // inline control styling: underline that grows on focus, width follows the content
  const ctl =
    'mx-1 inline-block border-0 border-b-2 border-dashed border-moss/50 bg-transparent px-1 font-display italic text-moss outline-none transition-colors focus:border-solid focus:border-moss';
</script>

<form onsubmit={send} class="relative overflow-hidden rounded-[32px] bg-ink p-6 text-white sm:p-10" novalidate>
  <img src={glyph('planteur', true)} alt="" class="absolute bottom-0 right-8 hidden w-[270px] lg:block xl:right-14 xl:w-[320px]" />
  <div class="relative z-10 lg:pr-[290px] xl:pr-[370px]">
    <p class="t-badge !px-4 !py-1.5 is-dark">{$_('quickQuote.title')}</p>
    <p class="pt-4 font-serif text-[20px] italic text-white/80">{$_('quickQuote.intro')}</p>

    <p class="pt-8 font-display font-semibold text-2xl leading-[1.9] sm:text-[30px]">
      {$_('quickQuote.iAm')}
      <select bind:value={role} aria-label={$_('quickQuote.iAm')} class="{ctl} !text-sun [&>option]:text-ink">
        {#each roles as r, i}<option value={i}>{r}</option>{/each}
      </select>
      {$_('quickQuote.in')}
      <input bind:value={place} aria-label={$_('quickQuote.placePh')} placeholder={$_('quickQuote.placePh')}
        class="{ctl} !text-sun w-[7.5em] placeholder:text-paper/30" />
      {$_('quickQuote.lookingFor')}
      <input bind:value={need} oninput={() => (error = false)} aria-label={$_('quickQuote.needPh')} aria-invalid={error}
        placeholder={$_('quickQuote.needPh')} class="{ctl} !text-sun w-full max-w-[17em] placeholder:text-paper/30 {error ? '!border-clay' : ''}" />
      {$_('quickQuote.for')}
      <select bind:value={when} aria-label={$_('quickQuote.for')} class="{ctl} !text-sun [&>option]:text-ink">
        {#each whens as w, i}<option value={i}>{w}</option>{/each}
      </select>.
    </p>
    {#if error}<p class="pt-2 text-sm font-semibold text-sunsoft" role="alert">{$_('quickQuote.needRequired')}</p>{/if}

    <button type="submit" class="btn-sun mt-8">
      <i class="ph-fill ph-whatsapp-logo text-lg"></i>{$_('quickQuote.send')}
    </button>
  </div>
</form>
