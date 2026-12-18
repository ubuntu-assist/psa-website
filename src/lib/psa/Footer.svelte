<script>
  import { _, locale } from 'svelte-i18n';
  import { newsletterSchema } from './schemas.js';
  import { burst } from './motion.js';
  import { toast } from './toast.svelte.js';
  import { glyph, NIU, RC, TEL_1, TEL_2, TEL_1_HREF, TEL_2_HREF, EMAIL, LINKS, socials } from './data.js';


  const navCols = [
    [
      { href: '/produits', key: 'nav.produits' },
      { href: '/alimentation-sante', key: 'nav.sante' },
      { href: '/a-propos', key: 'nav.apropos' },
      { href: '/partenaires', key: 'nav.partenaires' }
    ],
    [
      { href: '/actions-sociales', key: 'nav.actions' },
      { href: '/mediatheque', key: 'nav.mediatheque' },
      { href: '/calendrier', key: 'calendar.nav' },
      { href: '/stage', key: 'stage.title' },
      { href: '/blog', key: 'nav.blog' },
      { href: '/contact', key: 'nav.contact' }
    ]
  ];


  // Newsletter: /api/newsletter adds the address to Resend Contacts and sends a welcome email.
  let email = $state('');
  let honeypot = $state('');
  let status = $state(/** @type {'' | 'invalid' | 'sending' | 'sent' | 'error'} */ (''));
  /** @param {SubmitEvent} e */
  const subscribe = async (e) => {
    e.preventDefault();
    if (!newsletterSchema.safeParse({ email }).success) return void (status = 'invalid');
    status = 'sending';
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), lang: ($locale || 'fr').slice(0, 2), website: honeypot })
      });
      if (!res.ok) throw new Error(String(res.status));
      status = 'sent';
      toast($_('toast.subscribed'));
      burst(/** @type {HTMLFormElement} */ (e.target).querySelector('[type=submit]'));
      email = '';
    } catch {
      status = 'error';
    }
  };
</script>

<footer class="relative overflow-hidden bg-sage text-ink">
  <div>
  <div class="container relative z-10 pt-16 md:pt-20">
    <!-- tagline + newsletter -->
    <div class="grid grid-cols-12 items-center gap-y-6 rounded-[32px] bg-white p-6 md:p-10 lg:gap-x-10">
      <div class="col-span-12 lg:col-span-6">
        <h3 class="t-h3">{$_('newsletter.title')}</h3>
        <p class="pt-2 font-serif text-[18px] italic text-ink/70">{$_('newsletter.text')}</p>
      </div>
      <div class="col-span-12 lg:col-span-6">
        <form onsubmit={subscribe} novalidate>
          <div
            class="flex flex-col gap-1.5 rounded-[24px] border border-line bg-paper p-1.5 transition-colors focus-within:border-moss min-[420px]:flex-row min-[420px]:items-center min-[420px]:rounded-full"
          >
            <label class="sr-only" for="psa-newsletter">{$_('newsletter.placeholder')}</label>
            <input
              id="psa-newsletter"
              type="email"
              autocomplete="email"
              bind:value={email}
              oninput={() => (status = '')}
              placeholder={$_('newsletter.placeholder')}
              aria-invalid={status === 'invalid'}
              class="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-ink outline-none placeholder:text-ink/40"
            />
            <input bind:value={honeypot} name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="absolute -left-[9999px] h-px w-px" />
            <button type="submit" class="btn-primary w-full shrink-0 !py-2.5 disabled:opacity-60 min-[420px]:w-auto" disabled={status === 'sending'}>
              {$_('newsletter.button')}
              <i class="ph-bold ph-arrow-right"></i>
            </button>
          </div>
          {#if status === 'invalid'}
            <p class="pt-2 text-sm font-medium text-clay" role="alert">{$_('newsletter.invalid')}</p>
          {:else if status === 'sent'}
            <p class="pt-2 text-sm font-medium" role="status">{$_('newsletter.sent')}</p>
          {:else if status === 'error'}
            <p class="pt-2 text-sm font-medium text-clay" role="alert">{$_('newsletter.error')}</p>
          {/if}
        </form>
      </div>
    </div>

    <!-- columns -->
    <div class="grid grid-cols-12 gap-y-10 lg:gap-x-10 py-16">
      <div class="col-span-12 sm:col-span-6 lg:col-span-3">
        <a href="/" class="inline-flex items-center gap-3">
          <img src="/assets/images/logo.png" alt="" class="h-14 w-auto" />
          <span class="font-display font-semibold text-xl leading-tight">{$_('brand.name')}<br /><span class="text-moss">({$_('brand.short')})</span></span>
        </a>
        <p class="max-w-[300px] pt-6 font-serif text-[18px] italic text-ink/70">{$_('hero.tagline')}</p>
      </div>

      <div class="col-span-12 sm:col-span-6 lg:col-span-4 lg:col-start-5">
        <p class="text-sm font-bold text-ink/50">{$_('footer.navTitle')}</p>
        <div class="grid grid-cols-2 gap-x-6 pt-6">
          {#each navCols as col}
            <ul class="flex flex-col gap-3">
              {#each col as l}
                <li><a href={l.href} class="t-link text-ink/80 hover:text-ink">{$_(l.key)}</a></li>
              {/each}
            </ul>
          {/each}
        </div>
      </div>

      <div class="col-span-12 sm:col-span-6 lg:col-span-3 lg:col-start-10">
        <p class="text-sm font-bold text-ink/50">{$_('footer.contactTitle')}</p>
        <ul class="flex flex-col gap-3 pt-6 text-ink/85">
          <li><a href={TEL_1_HREF} class="t-link">{TEL_1}</a></li>
          <li><a href={TEL_2_HREF} class="t-link">{TEL_2}</a></li>
          <li><a href="mailto:{EMAIL}" class="t-link break-all">{EMAIL}</a></li>
          <li>
            <a href={LINKS.graines} target="_blank" rel="noopener" class="t-link">{$_('contact.locateText')}</a>
          </li>
        </ul>
        <p class="pt-8 text-sm font-bold text-ink/50">{$_('footer.followTitle')}</p>
        <div class="flex flex-wrap gap-2 pt-4">
          {#each socials as s}
            <a
              href={s.href}
              target="_blank"
              rel="noopener"
              aria-label={$_('channels.' + s.key)}
              class="flex size-10 items-center justify-center rounded-full border border-ink/15 bg-white text-lg transition-colors duration-300 hover:border-moss hover:bg-moss hover:text-white"
              ><i class="ph {s.icon}"></i></a
            >
          {/each}
        </div>
      </div>
    </div>

    <!-- certifications + legal -->
    <div
      class="flex flex-col gap-6 border-t border-ink/10 py-8 text-sm text-ink/60 lg:flex-row lg:items-center lg:justify-between"
    >
      <div class="flex flex-wrap gap-3">
        <span class="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2">
          <i class="ph-fill ph-seal-check text-moss"></i>
          <b class="text-ink">{$_('footer.minader')}</b> — {$_('footer.minaderDesc')}
        </span>
        <span class="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2">
          <i class="ph-fill ph-leaf text-moss"></i>
          <b class="text-ink">{$_('footer.bio')}</b> — {$_('footer.bioDesc')}
        </span>
      </div>
      <p>NIU {NIU} · {RC} · © {new Date().getFullYear()} {$_('footer.rights')}</p>
    </div>
  </div>

  <img src={glyph('champ')} alt="" loading="lazy" class="relative z-10 mt-10 w-full" />

  <!-- closing line: logo + « Semons l'avenir » -->
  <div class="relative z-10 flex select-none items-center justify-center gap-[2vw] overflow-hidden px-[3vw] pb-[3vw] pt-10" aria-hidden="true">
    <img src="/assets/images/logo.png" alt="" class="w-[9vw] max-w-[120px] shrink-0" />
    <p class="t-display whitespace-nowrap text-[10vw] text-ink" style="line-height:1.15 !important">
      {$_('footer.bigLinePre')}<span class="t-em text-moss">{$_('footer.bigLineEm')}</span>
    </p>
  </div>
  </div>
</footer>
