<script>
  import { _, json, locale } from 'svelte-i18n';
  import Seo from '$lib/psa/Seo.svelte';
  import CalendarTeaser from '$lib/psa/CalendarTeaser.svelte';
  import { getPosts } from '$lib/content.js';
  import SectionHead from '$lib/psa/SectionHead.svelte';
  import HowItWorks from '$lib/psa/HowItWorks.svelte';
  import CtaBand from '$lib/psa/CtaBand.svelte';
  import StageCta from '$lib/psa/StageCta.svelte';
  import PartnersRibbon from '$lib/psa/PartnersRibbon.svelte';
  import Testimonials from '$lib/psa/Testimonials.svelte';
  import PostCard from '$lib/psa/PostCard.svelte';
  import StatsBand from '$lib/psa/StatsBand.svelte';
  import { reveal } from '$lib/psa/reveal.js';
  import {
    secteurs as secteursCfg,
    categories as catCfg,
    glyph,
    pourquoiIcons,
    waAgri,
    TEL_1_HREF
  } from '$lib/psa/data.js';

  /** @param {string} k */
  const arr = (k) => /** @type {any[]} */ ($json(k) || []);

  const secteurs = $derived(arr('secteurs.items').map((t, i) => ({ ...secteursCfg[i], ...t })));
  const categories = $derived(arr('categories').map((t, i) => ({ ...catCfg[i], ...t })));
  const certifs = $derived(arr('certifs'));
  const pourquoi = $derived(arr('pourquoi.items').map((t, i) => ({ icon: pourquoiIcons[i], ...t })));
  const posts = $derived(getPosts($locale));
  const proof = $derived(arr('footer.stats').slice(1, 3));
  const hectares = $derived(arr('stats.items')[1]);


  const tints = ['bg-sage text-cgreen', 'bg-sunsoft text-cbrown', 'bg-claysoft text-clay', 'bg-[#E3ECFA] text-cblue'];

  // bento layout for the 7 categories (4-col grid, 3 rows on desktop)
  const bento = [
    'sm:col-span-2 lg:col-span-2 lg:row-span-2',
    'lg:col-span-2',
    '',
    '',
    'lg:col-span-2',
    '',
    ''
  ];
</script>

<Seo title={$_('meta.homeTitle')} description={$_('meta.homeDesc')} image="/og/home.jpg" />

<!-- ═══ HERO (after taramoney.com: faded portrait, proof chips, CTA pill, green panel) ═══ -->
<section class="relative isolate overflow-hidden bg-paper">
  <!-- faded photo, top right — blends into the page -->
  <div class="hero-fade pointer-events-none absolute right-0 top-0 -z-10 h-[520px] w-full md:h-[640px] md:w-[56%] md:max-w-[880px]" aria-hidden="true">
    <!-- Photo : Richard Nyoni / Unsplash (Unsplash License) -->
    <img
      src="/assets/images/psa/photos/hero-farmer-1200.jpg"
      srcset="/assets/images/psa/photos/hero-farmer-1200.jpg 1200w, /assets/images/psa/photos/hero-farmer.jpg 2400w"
      sizes="(min-width: 768px) 56vw, 100vw"
      alt=""
      fetchpriority="high"
      class="h-full w-full object-cover object-[35%_35%]"
    />
  </div>
  <!-- soft glows -->
  <div class="pointer-events-none absolute -left-40 top-24 -z-10 size-[520px] rounded-full bg-sage blur-3xl" aria-hidden="true"></div>
  <div class="pointer-events-none absolute left-1/3 top-[-180px] -z-10 size-[420px] rounded-full bg-sunsoft/70 blur-3xl" aria-hidden="true"></div>

  <div class="container flex flex-col items-center pb-14 pt-14 text-center md:pb-16 md:pt-24">
    <p class="t-badge rise"><b>PSA</b>{$_('hero.badge1')}</p>

    <h1
      class="t-display rise max-w-[15ch] pt-7 text-[46px] sm:text-[64px] md:text-[78px] lg:text-[92px] text-balance"
      style="animation-delay:80ms"
    >
      {$_('hero.name')}
    </h1>

    <p class="rise max-w-[760px] pt-6 text-[19px] leading-relaxed text-ink/65 md:text-[23px] text-balance" style="animation-delay:140ms">{$_('hero.tagline')}</p>

    <!-- proof row -->
    <ul class="rise mt-8 flex max-w-[980px] flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-line pt-6" style="animation-delay:180ms">
      {#each proof as p, i}
        <li class="flex items-center gap-2.5">
          <span class="grid size-8 place-items-center rounded-full text-[15px] {i ? 'bg-sunsoft text-cbrown' : 'bg-sage text-moss'}"><i class="ph-fill {i ? 'ph-plant' : 'ph-users-three'}"></i></span>
          <span class="font-serif text-[16px] italic text-ink/70 md:text-[17px]"><b class="font-display font-bold not-italic text-ink">{p.value}</b> {p.label}</span>
        </li>
      {/each}
      {#if hectares}
        <li class="flex items-center gap-2.5">
          <span class="grid size-8 place-items-center rounded-full bg-claysoft text-[15px] text-clay"><i class="ph-fill ph-tree-evergreen"></i></span>
          <span class="font-serif text-[16px] italic text-ink/70 md:text-[17px]"><b class="font-display font-bold not-italic text-ink">{hectares.value}</b> {hectares.label}</span>
        </li>
      {/if}
    </ul>

    <!-- CTA pill -->
    <div class="rise mt-9 inline-flex items-center gap-1.5 rounded-full border border-line bg-white p-1.5 shadow-[0_14px_34px_-14px_rgba(0,0,0,.22)]" style="animation-delay:220ms">
      <a href={waAgri} target="_blank" rel="noopener" class="flex items-center gap-2 whitespace-nowrap rounded-full bg-cgreen py-3 pl-4 pr-5 text-[15px] font-semibold text-white transition hover:bg-moss sm:text-[17px]">
        <i class="ph-fill ph-whatsapp-logo text-xl"></i>{$_('hero.cta')}
      </a>
      <a href={TEL_1_HREF} class="grid size-11 shrink-0 place-items-center rounded-full bg-cblue sm:size-12 text-xl text-white transition hover:scale-105" aria-label={$_('hero.call')} title={$_('hero.call')}>
        <i class="ph-fill ph-phone"></i>
      </a>
      <a href="/produits" class="grid size-11 shrink-0 place-items-center rounded-full bg-ink sm:size-12 text-xl text-white transition hover:scale-105" aria-label={$_('hero.discover')} title={$_('hero.discover')}>
        <i class="ph-fill ph-storefront"></i>
      </a>
    </div>
  </div>

  <!-- green panel: the four métiers -->
  <div class="px-2 md:px-4">
    <div class="rise relative overflow-hidden rounded-[36px] bg-cgreen px-4 pb-5 pt-8 sm:px-5 md:px-6 md:pb-6 md:pt-10" style="animation-delay:260ms">
      <div class="pointer-events-none absolute -right-32 -top-40 size-[520px] rounded-full bg-moss/40 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-48 -left-24 size-[460px] rounded-full bg-[#0f3d14] blur-3xl" aria-hidden="true"></div>
      <div class="relative flex flex-wrap items-end justify-between gap-4 px-2 pb-8 text-white md:pb-10">
        <h2 class="font-display text-[28px] font-bold leading-tight md:text-[38px]">
          {$_('home.secteursTitlePre')}<span class="font-serif font-normal italic text-sunsoft">{$_('home.secteursTitleEm')}</span>
        </h2>
        <span class="hidden rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white/85 sm:inline">{$_('labels.secteurs')}</span>
      </div>
      <ul class="relative grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {#each secteurs as s, i}
          <li use:reveal={{ delay: i * 80 }}>
            <a href={s.href} class="group block">
              <span class="relative z-10 -mb-5 ml-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-2.5 rounded-[26px] bg-ink py-1.5 pl-1.5 pr-5 text-white shadow-[0_10px_24px_-10px_rgba(0,0,0,.6)]">
                <span class="grid size-9 shrink-0 place-items-center rounded-full bg-white text-[15px] font-bold text-ink">0{i + 1}</span>
                <span class="font-display text-[16px] font-bold leading-tight md:text-[17px]">{s.heading}</span>
              </span>
              <span class="block overflow-hidden rounded-[28px] bg-white transition-transform duration-500 group-hover:-translate-y-1">
                <span class="relative block aspect-[4/3] overflow-hidden">
                  <img src="/assets/images/{s.image}" alt="" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span class="absolute bottom-3 left-3 grid size-11 place-items-center rounded-2xl text-[22px] {tints[i]}"><i class="ph-fill {s.icon}"></i></span>
                </span>
                <span class="flex items-end justify-between gap-3 p-5">
                  <span class="font-serif text-[17px] italic leading-snug text-ink/70">{s.text}</span>
                  <span class="grid size-10 shrink-0 place-items-center rounded-full bg-sage text-cgreen transition group-hover:bg-cgreen group-hover:text-white"><i class="ph-bold ph-arrow-up-right"></i></span>
                </span>
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>

<!-- ═══ DEPUIS 2014 ═══ -->
<StatsBand />

<!-- ═══ 03 — POURQUOI PSA (after taramoney.com « your financial companion ») ═══ -->
<section class="px-2 pb-6 md:px-4">
  <div class="relative mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-ink px-5 py-14 text-white sm:px-8 md:py-20 lg:px-14">
    <div class="pointer-events-none absolute -right-40 top-10 size-[520px] rounded-full bg-moss/25 blur-3xl" aria-hidden="true"></div>
    <div class="relative grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <span class="t-badge !border-white/15 !bg-white/5 !px-4 !py-1.5 !text-white">{$_('home.pourquoiKicker')}</span>
        <h2 class="pt-6 font-display text-[36px] font-bold leading-[1.05] tracking-tight md:text-[52px] text-balance">{$_('pourquoi.title')}</h2>
        <p class="max-w-[520px] pt-5 font-serif text-[20px] italic leading-snug text-white/75 md:text-[23px]">{$_('pourquoi.subtitle')}</p>

        <ul class="grid gap-3 pt-9 sm:grid-cols-2">
          {#each pourquoi as p, i}
            <li class="flex items-start gap-3.5 rounded-[20px] bg-white p-4 text-ink {i === 2 ? 'sm:col-span-2' : ''}" use:reveal={{ delay: i * 80 }}>
              <span class="grid size-11 shrink-0 place-items-center rounded-xl text-[22px] {tints[i % tints.length]}"><i class="ph-fill {p.icon}"></i></span>
              <span>
                <span class="block font-bold leading-tight">{p.titre}</span>
                <span class="block pt-1 text-[14px] leading-snug text-ink/60">{p.texte}</span>
              </span>
            </li>
          {/each}
        </ul>

        <ul class="flex flex-wrap gap-x-6 gap-y-3 pt-7">
          {#each [['ph-seal-check', certifs[2]?.titre], ['ph-leaf', certifs[3]?.titre], ['ph-handshake', certifs[4]?.titre]] as [icon, label]}
            {#if label}
              <li class="flex items-center gap-2.5">
                <span class="grid size-8 place-items-center rounded-full bg-moss text-[15px]"><i class="ph-fill {icon}"></i></span>
                <span class="font-serif text-[16px] italic text-white/80">{label}</span>
              </li>
            {/if}
          {/each}
        </ul>

        <p class="pt-10 text-[18px] font-bold">{$_('ctaBand.kicker')}</p>
        <div class="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white p-1.5">
          <a href={waAgri} target="_blank" rel="noopener" class="flex items-center gap-2 whitespace-nowrap rounded-full bg-cgreen py-3 pl-4 pr-5 text-[15px] font-semibold text-white transition hover:bg-moss sm:text-[16px]">
            <i class="ph-fill ph-whatsapp-logo text-xl"></i>WhatsApp
          </a>
          <a href={TEL_1_HREF} class="flex items-center gap-2 whitespace-nowrap rounded-full bg-cblue py-3 pl-4 pr-5 text-[15px] font-semibold text-white transition hover:brightness-110 sm:text-[16px]">
            <i class="ph-fill ph-phone text-xl"></i>{$_('hero.call')}
          </a>
          <a href="/contact" class="hidden items-center gap-2 whitespace-nowrap rounded-full bg-sun py-3 pl-4 pr-5 text-[16px] font-semibold text-ink transition hover:brightness-105 sm:flex">
            <i class="ph-fill ph-envelope-simple text-xl"></i>Email
          </a>
        </div>
      </div>

      <!-- round photo in a ring, floating channel icons -->
      <div class="relative mx-auto aspect-square w-full max-w-[460px]" aria-hidden="true">
        <div class="absolute inset-0 rounded-full border-2 border-moss/70"></div>
        <div class="absolute inset-[9%] overflow-hidden rounded-full bg-cgreen">
          <img src="/assets/images/psa/photos/equipe-psa.jpg" alt="" loading="lazy" class="h-full w-full object-cover object-[50%_35%]" />
        </div>
        <span class="hero-float absolute right-[6%] top-[4%] grid size-16 place-items-center rounded-full bg-[#25D366] text-[34px] text-white shadow-xl"><i class="ph-fill ph-whatsapp-logo"></i></span>
        <span class="hero-float absolute -left-[2%] top-[46%] grid size-20 place-items-center rounded-full bg-sun text-[40px] text-ink shadow-xl" style="animation-delay:-2.3s"><i class="ph-fill ph-plant"></i></span>
        <span class="hero-float absolute bottom-[4%] right-[10%] grid size-[72px] place-items-center rounded-full bg-cblue text-[34px] text-white shadow-xl" style="animation-delay:-4.6s"><i class="ph-fill ph-phone"></i></span>
      </div>
    </div>
  </div>
</section>

<!-- ═══ 02 — PRODUITS & SERVICES (bento) ═══ -->
<section class="s-pad">
  <div class="container">
    <SectionHead label={$_('labels.produits')} title={$_('home.produitsTitlePre') + $_('home.produitsTitleEm')}>
      <a href="/produits" class="btn-ghost">{$_('common.seeAll')}<i class="ph-bold ph-arrow-right"></i></a>
    </SectionHead>

    <div class="grid gap-4 pt-14 sm:grid-cols-2 lg:auto-rows-[300px] lg:grid-cols-4">
      {#each categories as c, i}
        {@const white = c.tone === 'bg-cream'}
        <a
          href="/produits#{c.slug}"
          use:reveal={{ delay: (i % 4) * 70 }}
          class="group flex min-h-[320px] flex-col gap-2 overflow-hidden rounded-[32px] p-3 lg:min-h-0 {white ? 'border border-line bg-white' : c.tone} {bento[i]}"
        >
          <div class="relative flex min-h-[160px] flex-1 items-center justify-center overflow-hidden rounded-[24px] {white ? 'bg-paper' : 'bg-white'}">
            {#if c.image && c.fit === 'cover'}
              <img src="/assets/images/{c.image}" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            {:else if c.image}
              <img src="/assets/images/{c.image}" alt="" loading="lazy" class="max-h-full w-auto max-w-full object-contain p-5 mix-blend-multiply transition-transform duration-700 group-hover:scale-[1.04] {i === 0 ? 'lg:max-h-[340px]' : 'max-h-[170px]'}" />
            {:else}
              <img src={glyph(c.glyph)} alt="" class="size-20 transition-transform duration-700 group-hover:scale-110" />
            {/if}
          </div>

          <div class="flex items-end justify-between gap-3 px-3 pb-2 pt-2">
            <div class="min-w-0">
              <h3 class="font-display font-bold tracking-tight {i === 0 ? 'text-[28px] md:text-[34px]' : 'text-[20px] lg:text-[18px] xl:text-[20px]'}" style="line-height:1.15">{c.titre}</h3>
              {#if i === 0}<p class="pt-2 font-serif text-[18px] italic text-ink/70">{c.accroche}</p>{/if}
            </div>
            <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform duration-500 group-hover:translate-x-1">
              <i class="ph-bold ph-arrow-right"></i>
            </span>
          </div>
        </a>
      {/each}
    </div>
  </div>
</section>

<!-- ═══ CALENDRIER — ce mois-ci ═══ -->
<CalendarTeaser />

<!-- ═══ 04 — DÉMARCHE ═══ -->
<section id="demarche" class="scroll-mt-24 bg-paper pb-8">
  <HowItWorks />
</section>

<StageCta />

<Testimonials />

<PartnersRibbon />

<!-- ═══ JOURNAL ═══ -->
<section class="s-pad">
  <div class="container">
    <SectionHead label={$_('home.actusKicker')} title={$_('actus.titlePre') + $_('actus.titleEm')}>
      <a href="/blog" class="btn-ghost">{$_('common.allArticles')}<i class="ph-bold ph-arrow-right"></i></a>
    </SectionHead>
    <div class="grid gap-4 pt-14 md:grid-cols-3">
      {#each posts.slice(0, 3) as post, i}
        <div use:reveal={{ delay: i * 90 }}>
          <PostCard {post} />
        </div>
      {/each}
    </div>
  </div>
</section>

<CtaBand />
