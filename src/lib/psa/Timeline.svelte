<script>
  import SectionHead from './SectionHead.svelte';
  // Vertical timeline, after codrops/Blueprint-VerticalTimeline (MIT), with a stem that
  // grows down the page as you scroll (as in « Comment ça marche »). Milestones are edited
  // in the CMS (src/content/history.json); hidden until there are at least two.
  import { onMount } from 'svelte';
  import { _, locale } from 'svelte-i18n';
  import { getHistory } from '$lib/content.js';
  import { scrollProgress, reducedMotion } from './motion.js';
  import { reveal } from './reveal.js';

  const items = $derived(getHistory($locale).milestones || []);
  let grow = $state(1);
  /** @type {HTMLElement | undefined} */
  let el = $state();
  onMount(() => {
    if (reducedMotion() || !el) return;
    return scrollProgress(el, { cb: (v) => (grow = v), start: 0.75, end: 0.6 }).destroy;
  });
</script>

{#if items.length >= 2}
  <section class="s-pad">
    <div class="container">
      <SectionHead label={$_('labels.histoire')} title={$_('aproposPage.historyTitlePre') + $_('aproposPage.historyTitleEm')} />

      <ol bind:this={el} class="relative mt-14 md:mt-20">
        <!-- stem -->
        <span class="absolute bottom-0 left-[19px] top-0 w-0.5 bg-ink/10 md:left-1/2 md:-translate-x-1/2" aria-hidden="true"></span>
        <span
          class="absolute left-[19px] top-0 w-0.5 origin-top bg-moss md:left-1/2 md:-translate-x-1/2"
          style="height:100%; transform: scaleY({grow})"
          aria-hidden="true"
        ></span>

        {#each items as m, i}
          <li class="relative grid gap-4 pb-14 pl-14 last:pb-0 md:grid-cols-2 md:gap-16 md:pl-0">
            <!-- node -->
            <span
              class="absolute left-0 top-1 flex size-10 items-center justify-center rounded-full border-2 transition-colors duration-500 md:left-1/2 md:-translate-x-1/2 {grow > i / items.length
 ? 'border-moss bg-sun'
                : 'border-line bg-paper'}"
              aria-hidden="true"
            >
              <i class="ph-fill ph-plant text-forest"></i>
            </span>

            <div class="md:text-right {i % 2 ? 'md:order-2 md:text-left' : ''}" use:reveal>
              <p class="t-display text-[48px] md:text-[64px]">{m.year}</p>
            </div>
            <div class={i % 2 ? 'md:order-1 md:text-right' : ''} use:reveal={{ delay: 120 }}>
              <h3 class="t-h3">{m.title}</h3>
              <p class="pt-3 text-ink/70 {i % 2 ? 'md:ml-auto' : ''} max-w-[460px]">{m.text}</p>
              {#if m.image}
                <img src={m.image} alt="" loading="lazy" class="mt-5 aspect-[16/10] w-full max-w-[460px] rounded-[24px] object-cover {i % 2 ? 'md:ml-auto' : ''}" />
              {/if}
            </div>
          </li>
        {/each}
      </ol>
    </div>
  </section>
{/if}
