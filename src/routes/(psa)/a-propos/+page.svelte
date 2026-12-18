<script>
  import { _, json } from 'svelte-i18n';
  import PageHeader from '$lib/psa/PageHeader.svelte';
  import StageCta from '$lib/psa/StageCta.svelte';
  import TeamSection from '$lib/psa/TeamSection.svelte';
  import { reveal } from '$lib/psa/reveal.js';
  import { clipReveal } from '$lib/psa/motion.js';
  import { certifsIcons, valeursIcons } from '$lib/psa/data.js';

  /** @param {string} k */
  const arr = (k) => /** @type {any[]} */ ($json(k) || []);

  const certifs = $derived(arr('certifs').map((t, i) => ({ icon: certifsIcons[i], ...t })));
  const whoList = $derived(/** @type {string[]} */ (arr('aproposPage.whoList')));
  const vision = $derived(/** @type {string[]} */ (arr('aproposPage.vision')));
  const missionList = $derived(/** @type {string[]} */ (arr('aproposPage.missionList')));
  const values = $derived(arr('aproposPage.values').map((t, i) => ({ icon: valeursIcons[i], ...t })));

  const CERT = '/assets/images/psa/photos/certificat-activite-semenciere.jpg';
  import Seo from '$lib/psa/Seo.svelte';
  import ScrollText from '$lib/psa/ScrollText.svelte';
  import Timeline from '$lib/psa/Timeline.svelte';
  import SectionHead from '$lib/psa/SectionHead.svelte';
</script>

<Seo title={$_('aproposPage.title')} description={$_('seo.apropos')} image="/og/a-propos.jpg" />

<PageHeader
  kicker={$_('aproposPage.whoKicker')}
  title={$_('aproposPage.whoTitle')}
  crumbs={[{ label: $_('aproposPage.title') }]}
  image="/assets/images/psa/photos/equipe-psa.jpg"
  imageAlt={$_('team.groupAlt')}
/>

<!-- Qui sommes-nous -->
<section class="s-pad">
  <div class="container grid grid-cols-12 gap-y-10 lg:gap-x-10 lg:gap-16">
    <div class="col-span-12 lg:col-span-4" use:reveal>
      <p class="text-lg font-semibold text-ink/60">{$_('aproposPage.since')}</p>
      <p class="t-display pt-4 text-[96px] md:text-[128px]">2014</p>
      <p class="pt-2 font-semibold text-ink/60">{$_('aproposPage.sinceLabel')}</p>
    </div>
    <div class="col-span-12 lg:col-span-7 lg:col-start-6">
      <ScrollText
        text={$_('aproposPage.whoPara')}
        highlights={arr('aproposPage.whoHighlights')}
        class="font-display font-semibold text-[26px] leading-[1.35] tracking-tight md:text-[32px]"
      />
      <ul class="grid gap-x-8 sm:grid-cols-2 pt-10">
        {#each whoList as item}
          <li class="flex items-start gap-3 border-t border-line py-4">
            <i class="ph-fill ph-check-circle mt-0.5 text-lg text-moss"></i>
            <span class="font-semibold">{item}</span>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>

<!-- Notre histoire -->
<Timeline />

<!-- Vision -->
<section class="panel relative bg-cgreen text-white">
  <div class="container relative z-10 s-pad">
    <div class="grid grid-cols-12 gap-x-8 pt-2">
    <h2 class="col-span-12 md:col-span-3" use:reveal><span class="t-badge !px-4 !py-1.5 is-dark">{$_('labels.vision')}</span></h2>
    <div class="col-span-12 min-w-0 md:col-span-9">
    <ScrollText
      text={'« ' + (vision[0] || '') + ' »'}
      highlights={arr('aproposPage.visionHighlights')}
      dark
      class="t-display max-w-[1000px] pt-4 text-[32px] sm:text-[40px] lg:text-[52px] [line-height:1.12] md:pt-0"
    />
    {#if vision[1]}
      <p class="t-lead max-w-[640px] pt-10 !text-white/80" use:reveal>{vision[1]}</p>
    {/if}
    </div>
    </div>
  </div>
</section>

<!-- Mission -->
<section class="s-pad">
  <div class="container grid grid-cols-12 gap-y-10 lg:gap-x-10">
    <div class="col-span-12 lg:col-span-5">
      <div class="lg:sticky lg:top-32" use:reveal>
        <h2><span class="t-badge !px-4 !py-1.5">{$_('labels.mission')}</span></h2>
        <ScrollText text={$_('aproposPage.mission')} highlights={arr('aproposPage.missionHighlights')} class="t-h3 pt-6" />
        <p class="t-sub pt-6 !text-[20px]">{$_('aproposPage.missionIntro')}</p>
      </div>
    </div>
    <ol class="col-span-12 flex flex-col gap-3 lg:col-span-6 lg:col-start-7">
      {#each missionList as m, i}
        <li class="card flex items-start gap-5 p-6" use:reveal={{ delay: i * 60 }}>
          <span class="shrink-0 rounded-full bg-moss px-3 py-1 text-[15px] font-bold text-white">{String(i + 1).padStart(2, '0')}</span>
          <span class="pt-0.5 text-lg first-letter:uppercase">{m}</span>
        </li>
      {/each}
    </ol>
  </div>
</section>

<!-- Valeurs -->
<section class="s-pad">
  <div class="container">
    <SectionHead label={$_('aproposPage.valuesKicker')} title={$_('aproposPage.valuesTitle')} intro={$_('aproposPage.valuesIntro')} />
    <ul class="mt-14 grid overflow-hidden rounded-[24px] border border-line bg-ink/10 sm:grid-cols-2 lg:grid-cols-3" style="gap:1px">
      {#each values as v, i}
        <li class="group bg-cream p-8 transition-colors duration-500 hover:bg-paper lg:p-10" use:reveal={{ delay: (i % 3) * 80 }}>
          <i class="ph-bold {v.icon} text-3xl text-moss"></i>
          <h3 class="t-h4 pt-6">{v.titre}</h3>
          <p class="pt-3 text-ink/70">{v.texte}</p>
        </li>
      {/each}
    </ul>
  </div>
</section>

<!-- Opportunité -->
<section class="overflow-hidden bg-sun py-16 md:py-20">
  <p class="t-display text-center text-[40px] sm:text-[56px] lg:text-[80px]" use:reveal>
    {$_('aproposPage.opportunity')}
  </p>
</section>

<!-- Certificat et références -->
<section class="s-pad">
  <div class="container grid grid-cols-12 items-center gap-y-10 lg:gap-x-10 lg:gap-16">
    <div class="col-span-12 lg:col-span-5">
      <SectionHead stacked label={$_('aproposPage.certsKicker')} title={$_('aproposPage.certsTitle')} />
      <ul class="pt-10">
        {#each certifs as c, i}
          <li class="flex gap-4 border-t border-line py-5" use:reveal={{ delay: i * 60 }}>
            <i class="ph-bold {c.icon} pt-0.5 text-2xl text-moss"></i>
            <span>
              <span class="block font-bold">{c.titre}</span>
              <span class="block pt-1 text-sm text-ink/60">{c.texte}</span>
            </span>
          </li>
        {/each}
      </ul>
    </div>

    <figure class="col-span-12 lg:col-span-7">
      <a href={CERT} target="_blank" rel="noopener" class="group block rounded-[32px] bg-cream p-4 md:p-8 border border-line" use:clipReveal={{ shape: 'curtain', delay: 120 }}>
        <img
          src={CERT}
          alt={$_('aproposPage.certImageAlt')}
          loading="lazy"
          class="w-full rounded-[16px] shadow-[0_30px_60px_-30px_rgba(10,36,18,0.45)] transition-transform duration-700 group-hover:scale-[1.02]"
        />
      </a>
      <figcaption class="flex items-center gap-2 pt-4 text-sm text-ink/60">
        <i class="ph ph-magnifying-glass-plus"></i>{$_('aproposPage.certImageCaption')}
      </figcaption>
    </figure>
  </div>
</section>

<TeamSection />

<StageCta />
