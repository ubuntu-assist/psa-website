<script>
  import { onMount } from 'svelte';
  import { _, json } from 'svelte-i18n';
  import PageHeader from '$lib/psa/PageHeader.svelte';
  import ScanSection from '$lib/psa/ScanSection.svelte';
  import Catalogue from '$lib/psa/Catalogue.svelte';
  import Results from '$lib/psa/Results.svelte';
  import { reveal } from '$lib/psa/reveal.js';
  import { clipReveal } from '$lib/psa/motion.js';
  import { categories as catCfg, glyph, waAgri } from '$lib/psa/data.js';

  const categories = $derived(
    /** @type {any[]} */ ($json('categories') || []).map((t, i) => ({ ...catCfg[i], ...t }))
  );
  /** @type {Record<string, string>} */
  const ctaHref = { order: waAgri, stage: '/stage', contact: '/contact' };
  /** @type {Record<string, string>} */
  const ctaLabel = { order: 'ctaOrder', stage: 'ctaStage', contact: 'ctaContact' };

  // scroll-spy for the sticky category index
  let active = $state(catCfg[0].slug);
  onMount(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) active = e.target.id;
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    catCfg.forEach((c) => {
      const el = document.getElementById(c.slug);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  });
  import Seo from '$lib/psa/Seo.svelte';
</script>

<Seo title={$_('produitsPage.title')} description={$_('seo.produits')} image="/og/produits.jpg" />

<PageHeader
  kicker={$_('produitsPage.introKicker')}
  title={$_('produitsPage.title')}
  subtitle={$_('produitsPage.subtitle')}
  image="/assets/images/psa/stock/secteur-agriculture.jpg"
/>

<!-- sticky index -->
<nav class="sticky top-[78px] z-30 pt-3 md:top-[84px]" aria-label={$_('produitsPage.introKicker')}>
  <ul class="container flex gap-1 overflow-x-auto rounded-full border border-line bg-white/95 p-2 shadow-[0_8px_24px_-18px_rgba(26,26,26,.3)] backdrop-blur-xl [scrollbar-width:none]">
    {#each categories as c, i}
      <li class="shrink-0">
        <a
          href="#{c.slug}"
          class="flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-bold transition-colors duration-300 {active === c.slug
 ? 'bg-ink text-white'
            : 'text-ink/60 hover:bg-paper hover:text-ink'}"
        >
          <img src={glyph(c.glyph, active === c.slug)} alt="" class="size-4" />{c.titre}
        </a>
      </li>
    {/each}
  </ul>
</nav>

<!-- chapters: one pastel card per category (Tara feature blocks) -->
<div class="flex flex-col gap-4 pb-20 pt-10 md:gap-6 md:pb-28 md:pt-14">
  {#each categories as c, i}
    {@const white = c.tone === 'bg-cream'}
    <article id={c.slug} class="container scroll-mt-40">
      <div class="grid grid-cols-12 items-center gap-y-8 rounded-[32px] p-4 sm:p-6 md:rounded-[40px] lg:gap-x-12 lg:p-8 {white ? 'border border-line bg-white' : c.tone}">
        <div class="col-span-12 lg:col-span-6 {i % 2 ? 'lg:order-2' : ''}">
          <div class="relative overflow-hidden rounded-[24px] {white ? 'bg-paper' : 'bg-white'} {c.fit === 'cover' ? '' : 'p-8 md:p-12'}" use:clipReveal>
            {#if c.image && c.fit === 'cover'}
              <img src="/assets/images/{c.image}" alt={c.titre} loading="lazy" class="aspect-[4/3] w-full object-cover" />
            {:else if c.image}
              <img src="/assets/images/{c.image}" alt={c.titre} loading="lazy" class="mx-auto max-h-[380px] w-auto mix-blend-multiply" />
            {:else}
              <div class="flex aspect-[4/3] items-center justify-center">
                <img src={glyph(c.glyph)} alt="" class="size-40" />
              </div>
            {/if}
          </div>
        </div>

        <div class="col-span-12 px-2 pb-2 sm:px-4 lg:col-span-6 lg:px-6 {i % 2 ? 'lg:order-1' : ''}" use:reveal={{ delay: 120 }}>
          <span class="flex size-14 items-center justify-center rounded-[18px] {white ? 'bg-sage' : 'bg-white'}">
            <img src={glyph(c.glyph)} alt="" class="size-7" />
          </span>
          <h2 class="t-h2 pt-6 !text-[34px] md:!text-[46px]">{c.titre}</h2>
          <p class="t-sub pt-4 !text-[20px] md:!text-[24px]">{c.accroche}</p>

          <dl class="grid gap-3 pt-8 sm:grid-cols-2">
            <div class="rounded-[24px] {white ? 'bg-paper' : 'bg-white/70'} p-5">
              <dt class="text-[15px] font-bold">{$_('produitsPage.offre')}</dt>
              <dd class="pt-2 text-[16px] text-ink/75">{c.offre}</dd>
            </div>
            <div class="rounded-[24px] {white ? 'bg-paper' : 'bg-white/70'} p-5">
              <dt class="text-[15px] font-bold">{$_('produitsPage.engagement')}</dt>
              <dd class="pt-2 text-[16px] text-ink/75">{c.engagement}</dd>
            </div>
          </dl>

          <a
            href={ctaHref[c.cta]}
            target={c.cta === 'order' ? '_blank' : undefined}
            rel={c.cta === 'order' ? 'noopener' : undefined}
            class="btn-primary mt-8"
          >
            {#if c.cta === 'order'}<i class="ph-fill ph-whatsapp-logo text-lg"></i>{/if}
            {$_('produitsPage.' + ctaLabel[c.cta])}
            <i class="ph-bold ph-arrow-right"></i>
          </a>
        </div>
      </div>
    </article>
  {/each}
</div>

<Results />
<Catalogue />

<!-- Alimentation & Santé -->
<section class="pb-20 md:pb-28">
  <div class="container">
    <a
      href="/alimentation-sante"
      use:reveal
      class="group grid items-center gap-8 overflow-hidden rounded-[32px] bg-claysoft md:grid-cols-2"
    >
      <div class="p-8 md:p-12">
        <h2 class="t-h2">{$_('produitsPage.santeTitle')}</h2>
        <p class="t-lead pt-5">{$_('produitsPage.santeText')}</p>
        <span class="btn-primary mt-8">{$_('produitsPage.santeCta')}<i class="ph-bold ph-arrow-right"></i></span>
      </div>
      <img
        use:clipReveal={{ shape: 'curtain' }}
        src="/assets/images/home_one_contact_img.jpg"
        alt=""
        loading="lazy"
        class="h-full max-h-[460px] w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
    </a>
  </div>
</section>

<ScanSection />
