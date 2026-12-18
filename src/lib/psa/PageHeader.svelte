<script>
  // Inner-page hero (after taramoney.com): centred badge, bold title, italic serif subtitle,
  // then the photo as a large rounded panel.
  import { _ } from 'svelte-i18n';
  import Rain from './Rain.svelte';

  /** @type {{ title: string, subtitle?: string, kicker?: string, image?: string, imageAlt?: string, crumbs?: {label:string, href?:string}[], rain?: boolean }} */
  let { title, subtitle = '', kicker = '', image = '', imageAlt = '', crumbs = [], rain = false } = $props();

  const trail = $derived(crumbs.length ? crumbs : [{ label: title }]);
</script>

<section class="bg-paper">
  <div class="container pt-8 text-center md:pt-12">
    <!-- breadcrumb kept for screen readers and SEO; visually the badge does the job -->
    <nav aria-label="Fil d'Ariane" class="sr-only">
      <ol class="flex flex-wrap items-center justify-center gap-2 text-[15px] text-mute">
        <li><a href="/" class="transition-colors hover:text-moss">{$_('nav.accueil')}</a></li>
        {#each trail as c}
          <li aria-hidden="true" class="text-ink/25">/</li>
          <li>
            {#if c.href}<a href={c.href} class="transition-colors hover:text-moss">{c.label}</a>{:else}<span class="text-ink">{c.label}</span>{/if}
          </li>
        {/each}
      </ol>
    </nav>

    {#if kicker}
      <p class="t-badge rise" style="animation-delay:60ms"><b>PSA</b>{kicker}</p>
    {/if}
    <h1 class="t-display rise mx-auto max-w-[18ch] pt-6 text-[40px] text-balance sm:text-[52px] md:text-[64px] lg:text-[72px]" style="animation-delay:100ms">{title}</h1>
    {#if subtitle}
      <p class="t-sub rise mx-auto max-w-[720px] pt-5 text-balance" style="animation-delay:160ms">{subtitle}</p>
    {/if}
  </div>

  {#if image}
    <div class="container pb-4 pt-10 md:pt-12">
      <div class="rise relative aspect-[4/3] overflow-hidden rounded-[32px] bg-sage sm:aspect-[16/8] lg:aspect-[21/8]" style="animation-delay:220ms">
        <img src={image} alt={imageAlt} class="h-full w-full object-cover" />
        {#if rain}<Rain />{/if}
      </div>
    </div>
  {:else}
    <div class="pb-10"></div>
  {/if}
</section>
