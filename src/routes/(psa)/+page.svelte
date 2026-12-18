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
  import { onMount } from 'svelte';
  import { reducedMotion } from '$lib/psa/motion.js';
  import {
    secteurs as secteursCfg,
    categories as catCfg,
    glyph,
    pourquoiIcons,
    waAgri
  } from '$lib/psa/data.js';

  /** @param {string} k */
  const arr = (k) => /** @type {any[]} */ ($json(k) || []);

  const secteurs = $derived(arr('secteurs.items').map((t, i) => ({ ...secteursCfg[i], ...t })));
  const categories = $derived(arr('categories').map((t, i) => ({ ...catCfg[i], ...t })));
  const pourquoi = $derived(arr('pourquoi.items').map((t, i) => ({ icon: pourquoiIcons[i], ...t })));
  const posts = $derived(getPosts($locale));
  const proof = $derived(arr('footer.stats').slice(1, 3));

  // Hero image expansion (after codrops/ImageExpansionTypography): the rounded photo
  // panel grows past the container margins to full bleed during the first ~450px of scroll.
  /** @type {HTMLElement | undefined} */
  let heroVisual = $state();
  let heroP = $state(0);
  let gutter = $state(0);
  onMount(() => {
    if (reducedMotion() || !heroVisual) return;
    const mq = matchMedia('(min-width: 768px)');
    let raf = 0;
    const measure = () => {
      const c = heroVisual?.parentElement?.getBoundingClientRect();
      gutter = mq.matches && c ? Math.max(0, (innerWidth - c.width) / 2) : 0;
    };
    const tick = () => ((raf = 0), (heroP = mq.matches ? Math.min(1, scrollY / 450) : 0));
    const onScroll = () => !raf && (raf = requestAnimationFrame(tick));
    const onResize = () => (measure(), onScroll());
    measure();
    tick();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);
    return () => (removeEventListener('scroll', onScroll), removeEventListener('resize', onResize));
  });
  const ease = (/** @type {number} */ t) => 1 - Math.pow(1 - t, 3);

  const sectorBg = ['bg-cgreen', 'bg-cbrown', 'bg-cblue', 'bg-ink'];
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

<!-- ═══ HERO ═══ -->
<section class="bg-paper">
  <div class="container flex flex-col items-center pt-12 text-center md:pt-20">
    <p class="t-badge rise"><b>PSA</b>{$_('hero.badge1')}</p>

    <h1
      class="t-display rise max-w-[16ch] pt-7 text-[44px] sm:text-[60px] md:text-[72px] lg:text-[84px] text-balance"
      style="animation-delay:80ms"
    >
      {$_('hero.name')}
    </h1>

    <p class="t-sub rise max-w-[720px] pt-6 text-balance" style="animation-delay:140ms">{$_('hero.tagline')}</p>

    <ul class="rise -mx-4 flex max-w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 pt-7 [scrollbar-width:none] sm:mx-0 sm:max-w-full sm:flex-wrap sm:justify-center sm:px-0" style="animation-delay:180ms">
      {#each secteurs as s}
        <li class="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-white px-3.5 py-1.5 text-[15px] font-medium">
          <i class="ph-fill {s.icon} text-moss"></i>{s.heading}
        </li>
      {/each}
    </ul>

    <div class="rise flex flex-wrap justify-center gap-3 pt-9" style="animation-delay:220ms">
      <a href={waAgri} target="_blank" rel="noopener" class="btn-primary">
        <i class="ph-fill ph-whatsapp-logo text-lg"></i>{$_('hero.cta')}
      </a>
      <a href="/produits" class="btn-ghost">
        {$_('hero.discover')}<i class="ph-bold ph-arrow-right"></i>
      </a>
    </div>

    <!-- proof line: real figures already published on the site -->
    <ul class="rise flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-7 text-[15px] text-mute" style="animation-delay:240ms">
      {#each proof as p, i}
        {#if i}<li aria-hidden="true" class="text-ink/20">•</li>{/if}
        <li><b class="font-semibold text-ink">{p.value}</b> {p.label}</li>
      {/each}
      <li aria-hidden="true" class="text-ink/20">•</li>
      <li class="flex items-center gap-1.5"><i class="ph-fill ph-seal-check text-moss"></i><b class="font-semibold text-ink">{$_('footer.minader')}</b></li>
    </ul>
  </div>

  <div class="container pb-4 pt-12 md:pt-16">
    <div
      bind:this={heroVisual}
      class="rise relative h-[360px] overflow-hidden rounded-[32px] bg-forest sm:h-[460px] md:h-[600px]"
      style="animation-delay:260ms; {heroP
        ? `margin-inline:${(-gutter * ease(heroP)).toFixed(1)}px; border-radius:${(32 * (1 - ease(heroP) * 0.6)).toFixed(1)}px`
        : ''}"
    >
      <!-- Photo : Richard Nyoni / Unsplash (Unsplash License) -->
      <img
        src="/assets/images/psa/photos/hero-farmer.jpg"
        srcset="/assets/images/psa/photos/hero-farmer-1200.jpg 1200w, /assets/images/psa/photos/hero-farmer.jpg 2400w"
        sizes="(min-width: 1400px) 1296px, 100vw"
        alt={$_('hero.imageAlt')}
        fetchpriority="high"
        class="absolute inset-0 h-full w-full object-cover object-[30%_40%]"
      />
      <p class="absolute bottom-5 left-5 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-[15px] font-semibold backdrop-blur md:bottom-8 md:left-8">
        <i class="ph-fill ph-map-pin text-moss"></i>{$_('hero.badge2')}
      </p>
    </div>
  </div>
</section>

<!-- ═══ 01 — SECTEURS ═══ -->
<section class="s-pad">
  <div class="container">
    <SectionHead label={$_('labels.secteurs')} title={$_('home.secteursTitlePre') + $_('home.secteursTitleEm')} />

    <ul class="grid gap-4 pt-14 sm:grid-cols-2 lg:grid-cols-4">
      {#each secteurs as s, i}
        <li use:reveal={{ delay: i * 80 }}>
          <a
            href={s.href}
            class="group flex h-full min-h-[340px] flex-col rounded-[32px] p-6 text-white transition-transform duration-500 hover:-translate-y-1 {sectorBg[i]}"
          >
            <span class="flex size-14 items-center justify-center rounded-[18px] bg-white/15 text-[28px]">
              <i class="ph-fill {s.icon}"></i>
            </span>
            <span class="mt-auto block pt-10 font-display text-[24px] font-bold leading-tight">{s.heading}</span>
            <span class="block pt-3 font-serif text-[18px] italic text-white/80">{s.text}</span>
            <span class="mt-6 flex size-11 items-center justify-center rounded-full bg-white text-ink transition-transform duration-500 group-hover:translate-x-1">
              <i class="ph-bold ph-arrow-right"></i>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  </div>
</section>

<!-- ═══ DEPUIS 2014 ═══ -->
<StatsBand />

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

<!-- ═══ 03 — POURQUOI PSA ═══ -->
<section class="s-pad">
  <div class="container">
    <SectionHead label={$_('home.pourquoiKicker')} title={$_('pourquoi.title')} intro={$_('pourquoi.subtitle')} />
    <ul class="grid gap-4 pt-14 sm:grid-cols-2 lg:grid-cols-3">
      {#each pourquoi as p, i}
        <li class="card flex flex-col p-7" use:reveal={{ delay: i * 80 }}>
          <span class="flex size-14 items-center justify-center rounded-[18px] text-[26px] {tints[i % tints.length]}">
            <i class="ph-fill {p.icon}"></i>
          </span>
          <span class="t-h4 block pt-8">{p.titre}</span>
          <span class="block pt-3 text-mute">{p.texte}</span>
        </li>
      {/each}
    </ul>
  </div>
</section>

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
