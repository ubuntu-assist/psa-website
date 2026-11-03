<script>
  // Filterable product catalogue, after codrops/FilterableProductGrid (MIT): category chips
  // + a « de saison ce mois-ci » toggle filter the grid (cards animate in place), and each
  // card has a swipeable photo strip. Products are edited in the CMS (src/content/products/).
  import { onMount } from 'svelte';
  import { flip } from 'svelte/animate';
  import { fade, scale } from 'svelte/transition';
  import { _, json, locale } from 'svelte-i18n';
  import { getProducts } from '$lib/content.js';
  import { categories as catCfg, glyph, wa, waAgri } from './data.js';
  import { currentMonth } from './calendar.js';
  import { reveal } from './reveal.js';

  const products = $derived(getProducts($locale));
  let cat = $state('all');
  let seasonal = $state(false);
  let month = $state(currentMonth());
  onMount(() => (month = currentMonth()));

  const usedCats = $derived(catCfg.filter((c) => products.some((p) => p.category === c.slug)));
  const shown = $derived(
    products.filter((p) => (cat === 'all' || p.category === cat) && (!seasonal || (p.months || []).includes(month)))
  );
  const hasSeasonal = $derived(products.some((p) => (p.months || []).length));
  // category titles come from the i18n `categories` array (same order as data.js)
  const titles = $derived(/** @type {any[]} */ ($json('categories') || []).map((c) => c.titre));
  /** @param {string} slug */
  const catName = (slug) => {
    const i = catCfg.findIndex((c) => c.slug === slug);
    return i >= 0 ? titles[i] : slug;
  };
  const catGlyph = (/** @type {string} */ slug) => catCfg.find((c) => c.slug === slug)?.glyph || 'pousse';
  const tone = (/** @type {string} */ slug) => catCfg.find((c) => c.slug === slug)?.tone || 'bg-cream';

  // photo strip index per product
  let slide = $state(/** @type {Record<string, number>} */ ({}));
  /** @param {Event} e @param {string} slug */
  const onStrip = (e, slug) => {
    const el = /** @type {HTMLElement} */ (e.currentTarget);
    slide[slug] = Math.round(el.scrollLeft / el.clientWidth);
  };
</script>

{#if products.length}
  <section id="catalogue" class="s-pad scroll-mt-40 bg-cream">
    <div class="container">
      <div class="flex flex-wrap items-end justify-between gap-6" use:reveal>
        <div class="max-w-[640px]">
          <h2 class="t-h2">{$_('catalogue.titlePre')}<span class="t-em text-moss">{$_('catalogue.titleEm')}</span></h2>
          <p class="t-lead pt-5">{$_('catalogue.intro')}</p>
        </div>
        <a href={waAgri} target="_blank" rel="noopener" class="btn-ghost">
          <i class="ph-fill ph-whatsapp-logo text-lg text-[#25D366]"></i>{$_('catalogue.fullCatalogue')}
        </a>
      </div>

      <!-- filters -->
      <div class="flex flex-wrap items-center gap-2 pt-10" role="group" aria-label={$_('catalogue.titleEm')}>
        {#each [{ slug: 'all' }, ...usedCats] as c}
          <button
            aria-pressed={cat === c.slug}
            onclick={() => (cat = c.slug)}
            class="rounded-full border px-4 py-2 text-sm font-semibold transition-colors {cat === c.slug
              ? 'border-forest bg-forest text-paper'
              : 'border-ink/10 bg-paper hover:border-forest'}"
          >
            {c.slug === 'all' ? $_('catalogue.all') : catName(c.slug)}
          </button>
        {/each}
        {#if hasSeasonal}
          <label class="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-sunsoft px-4 py-2 text-sm font-semibold">
            <input type="checkbox" bind:checked={seasonal} class="size-4 accent-[#1B8A3D]" />
            <i class="ph-bold ph-calendar-check"></i>{$_('catalogue.inSeason')}
          </label>
        {/if}
      </div>

      <!-- grid -->
      {#if shown.length}
        <ul class="grid gap-5 pt-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {#each shown as p (p.slug)}
            <li animate:flip={{ duration: 450 }} in:scale={{ start: 0.92, duration: 350 }} out:fade={{ duration: 150 }}
              class="flex flex-col overflow-hidden rounded-[24px] border border-ink/10 bg-paper">
              <div class="relative aspect-[4/3] {tone(p.category)}">
                {#if p.images?.length}
                  <div class="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]" onscroll={(e) => onStrip(e, p.slug)}>
                    {#each p.images as src, k}
                      <img {src} alt="{p.name} — {$_('catalogue.photo', { values: { n: k + 1, total: p.images.length } })}" loading="lazy"
                        class="h-full w-full shrink-0 snap-center object-contain p-3 mix-blend-multiply" />
                    {/each}
                  </div>
                  {#if p.images.length > 1}
                    <div class="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden="true">
                      {#each p.images as _x, k}
                        <span class="size-1.5 rounded-full {(slide[p.slug] || 0) === k ? 'bg-forest' : 'bg-forest/25'}"></span>
                      {/each}
                    </div>
                  {/if}
                {:else}
                  <div class="flex h-full items-center justify-center"><img src={glyph(p.glyph || catGlyph(p.category))} alt="" class="size-24" /></div>
                {/if}
                {#if p.inStock === false}
                  <span class="absolute left-3 top-3 rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold">{$_('catalogue.outOfStock')}</span>
                {/if}
              </div>
              <div class="flex flex-1 flex-col p-5">
                <p class="font-label text-[11px] uppercase tracking-[0.12em] text-moss">{catName(p.category)}</p>
                <h3 class="pt-1.5 font-display text-xl leading-tight">{p.name}</h3>
                <p class="pt-2 text-sm text-ink/65">{p.description}</p>
                <div class="mt-auto flex items-end justify-between gap-3 pt-5">
                  <p>
                    {#if p.price}
                      <span class="block font-display text-lg leading-none">{p.price}</span>
                      {#if p.unit}<span class="text-xs text-ink/50">{p.unit}</span>{/if}
                    {:else}
                      <span class="text-sm font-semibold text-ink/60">{$_('catalogue.onRequest')}</span>
                    {/if}
                  </p>
                  <a href={wa($_('catalogue.orderMsg', { values: { name: p.name } }))} target="_blank" rel="noopener"
                    class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-sm font-bold text-paper transition-colors hover:bg-moss">
                    <i class="ph-fill ph-whatsapp-logo"></i>{$_('catalogue.order')}
                  </a>
                </div>
              </div>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="mt-8 rounded-[22px] bg-paper p-6 text-ink/70">{$_('catalogue.empty')}</p>
      {/if}
    </div>
  </section>
{/if}
