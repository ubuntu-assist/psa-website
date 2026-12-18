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


  // « Get Tara on WhatsApp »-style cards: scan or tap (QR files from `npm run qr`)
  const qrCards = [
    { key: 'boutique', href: LINKS.boutique, label: 'channels.boutique', icon: 'ph-storefront', bg: 'bg-ink', chip: 'bg-white text-ink' },
    { key: 'whatsapp', href: LINKS.whatsapp, label: 'channels.whatsapp', icon: 'ph-whatsapp-logo', bg: 'bg-cgreen', chip: 'bg-[#25D366] text-white' },
    { key: 'facebook', href: LINKS.facebook, label: 'channels.facebook', icon: 'ph-facebook-logo', bg: 'bg-[#1877F2]', chip: 'bg-white text-[#1877F2]' },
    { key: 'youtube', href: LINKS.youtube, label: 'channels.youtube', icon: 'ph-youtube-logo', bg: 'bg-clay', chip: 'bg-white text-clay' }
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

<footer class="relative overflow-hidden bg-[#FCF1EC] text-ink">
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

    <!-- columns (after taramoney.com footer) -->
    <div class="grid gap-x-12 gap-y-12 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)]">
      <div>
        <a href="/" class="inline-flex items-center gap-3">
          <img src="/assets/images/logo.png" alt="" class="h-16 w-auto" />
          <span class="font-display text-[22px] font-bold leading-tight">{$_('brand.name')}<br /><span class="text-moss">({$_('brand.short')})</span></span>
        </a>
        <p class="max-w-[340px] pt-5 text-[16px] leading-relaxed text-ink/70">{$_('hero.tagline')}</p>

        <dl class="grid max-w-[380px] grid-cols-2 gap-x-6 gap-y-5 pt-8 text-[15px]">
          <div class="col-span-2">
            <dt class="text-ink/50">Email</dt>
            <dd><a href="mailto:{EMAIL}" class="t-link break-all font-semibold">{EMAIL}</a></dd>
          </div>
          <div>
            <dt class="text-ink/50">{$_('contact.fTel')}</dt>
            <dd><a href={TEL_1_HREF} class="t-link whitespace-nowrap font-semibold">{TEL_1}</a></dd>
          </div>
          <div>
            <dt class="text-ink/50">&nbsp;</dt>
            <dd><a href={TEL_2_HREF} class="t-link whitespace-nowrap font-semibold">{TEL_2}</a></dd>
          </div>
          <div class="col-span-2">
            <dt class="text-ink/50">{$_('contact.locate')}</dt>
            <dd><a href={LINKS.graines} target="_blank" rel="noopener" class="t-link font-semibold">{$_('contact.locateText')}</a></dd>
          </div>
        </dl>

        <div class="flex flex-col items-start gap-2 pt-8 text-[13px] text-ink/60">
          <span class="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5">
            <i class="ph-fill ph-seal-check text-moss"></i><b class="text-ink">{$_('footer.minader')}</b> — {$_('footer.minaderDesc')}
          </span>
          <span class="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5">
            <i class="ph-fill ph-leaf text-moss"></i><b class="text-ink">{$_('footer.bio')}</b> — {$_('footer.bioDesc')}
          </span>
        </div>
      </div>

      <div>
        <div class="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {#each navCols as col, i}
            <div>
              <p class="text-[15px] font-bold">{i ? $_('nav.entreprise') : $_('footer.navTitle')}</p>
              <ul class="flex flex-col gap-3 pt-5 text-[15px]">
                {#each col as l}
                  <li><a href={l.href} class="t-link text-ink/70 hover:text-ink">{$_(l.key)}</a></li>
                {/each}
              </ul>
            </div>
          {/each}
          <div>
            <p class="text-[15px] font-bold">{$_('footer.followTitle')}</p>
            <ul class="flex flex-col gap-3 pt-5 text-[15px]">
              {#each socials as s}
                <li>
                  <a href={s.href} target="_blank" rel="noopener" class="t-link inline-flex items-center gap-2 text-ink/70 hover:text-ink"><i class="ph {s.icon} text-base"></i>{$_('channels.' + s.key)}</a>
                </li>
              {/each}
            </ul>
          </div>
        </div>

        <!-- QR cards -->
        <ul class="grid grid-cols-2 gap-3 pt-12 md:grid-cols-4">
          {#each qrCards as q}
            <li>
              <a href={q.href} target="_blank" rel="noopener" class="group relative flex h-full flex-col rounded-[24px] p-4 pt-9 text-white transition-transform duration-300 hover:-translate-y-1 {q.bg}">
                <span class="absolute -top-5 left-4 grid size-12 place-items-center rounded-2xl border-4 border-[#FCF1EC] text-[22px] {q.chip}"><i class="ph-fill {q.icon}"></i></span>
                <span class="block min-h-[2.6em] font-bold leading-tight underline decoration-white/40 underline-offset-4 group-hover:decoration-white">{$_(q.label)}</span>
                <span class="mt-3 block rounded-2xl bg-white p-2"><img src="/assets/images/psa/qr/{q.key}.svg" alt="" loading="lazy" class="aspect-square w-full" /></span>
              </a>
            </li>
          {/each}
        </ul>
      </div>
    </div>

    <p class="border-t border-ink/10 py-8 text-[13px] text-ink/50">NIU {NIU} · {RC} · © {new Date().getFullYear()} {$_('footer.rights')}</p>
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
