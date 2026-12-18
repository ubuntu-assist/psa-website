<script>
  import SectionHead from '$lib/psa/SectionHead.svelte';
  import { _, json } from 'svelte-i18n';
  import PageHeader from '$lib/psa/PageHeader.svelte';
  import InternshipForm from '$lib/psa/InternshipForm.svelte';
  import { reveal } from '$lib/psa/reveal.js';

  const benefits = $derived(/** @type {string[]} */ ($json('stage.benefits') || []));
  const icons = ['ph-users-three', 'ph-plant', 'ph-certificate', 'ph-graduation-cap'];
  import Seo from '$lib/psa/Seo.svelte';
</script>

<Seo title={$_('stage.title')} description={$_('seo.stage')} image="/og/stage.jpg" />

<PageHeader
  kicker={$_('stage.introKicker')}
  title={$_('stage.title')}
  subtitle={$_('stage.subtitle')}
  image="/assets/images/fixed_price_service_img.jpg"
/>

<section class="s-pad">
  <div class="container">
    <SectionHead label={$_('stage.introKicker')} title={$_('stage.introTitle')} intro={$_('stage.introPara')} />
  </div>
  <ul class="container grid gap-4 pt-14 sm:grid-cols-2 lg:grid-cols-4">
    {#each benefits as b, i}
      <li class="flex min-h-[220px] flex-col justify-between rounded-[24px] bg-cream p-6 border border-line" use:reveal={{ delay: i * 80 }}>
        <i class="ph-bold {icons[i % icons.length]} text-3xl text-moss"></i>
        <span class="font-display font-semibold text-xl leading-snug tracking-tight">{b}</span>
      </li>
    {/each}
  </ul>
</section>

<section class="pb-20 md:pb-28">
  <div class="container">
    <SectionHead class="mb-10" label={$_('labels.candidature')} title={$_('stage.formTitle')} />
    <InternshipForm />
  </div>
</section>
