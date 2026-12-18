<script>
  import SectionHead from './SectionHead.svelte';
  import { _, json } from 'svelte-i18n';
  import { temoignageHeads } from './data.js';
  import { reveal } from './reveal.js';

  const items = $derived(
    /** @type {any[]} */ ($json('temoignages.items') || []).map((t, i) => ({
      ...t,
      head: temoignageHeads[i % temoignageHeads.length]
    }))
  );
</script>

<section class="pb-20 md:pb-28">
  <div class="panel bg-ink py-20 text-white md:py-28">
    <div class="container">
      <SectionHead dark label={$_('labels.temoignages')} title={$_('temoignages.title')} />

      <ul class="columns-1 gap-4 pt-14 md:columns-2 lg:columns-3">
        {#each items.slice(0, 6) as t, i}
          <li class="mb-4 break-inside-avoid" use:reveal={{ delay: (i % 3) * 90 }}>
            <figure class="rounded-[32px] bg-cgreen p-7">
              <figcaption class="flex items-center gap-3">
                <img src="/assets/images/{t.head}" alt="" loading="lazy" class="size-12 rounded-full object-cover ring-2 ring-white/20" />
                <span>
                  <span class="block font-bold">{t.nom}</span>
                  <span class="block text-[15px] text-white/70">{t.role}</span>
                </span>
              </figcaption>
              <blockquote class="pt-6 font-serif text-[20px] italic leading-[1.45] text-white/95">{t.texte}</blockquote>
            </figure>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>
