<script>
  import SectionHead from './SectionHead.svelte';
  // « Résultats sur le terrain »: before / after photos attached to products in the CMS
  // (field « Résultat avant / après »). Hidden until at least one product has both photos.
  import { _, locale } from 'svelte-i18n';
  import { getProducts } from '$lib/content.js';
  import BeforeAfter from './BeforeAfter.svelte';
  import { reveal } from './reveal.js';

  const items = $derived(getProducts($locale).filter((p) => p.result?.before && p.result?.after));
</script>

{#if items.length}
  <section class="s-pad">
    <div class="container">
      <SectionHead label={$_('labels.resultats')} title={$_('results.titlePre') + $_('results.titleEm')} intro={$_('results.intro')} />
      <div class="grid gap-10 pt-14 md:grid-cols-2 lg:gap-12">
        {#each items as p, i}
          <div use:reveal={{ delay: i * 100 }}>
            <p class="pb-4 text-[14px] text-moss">{p.name}</p>
            <BeforeAfter before={p.result?.before ?? ''} after={p.result?.after ?? ''} caption={p.result?.caption} alt={p.name} />
          </div>
        {/each}
      </div>
    </div>
  </section>
{/if}
