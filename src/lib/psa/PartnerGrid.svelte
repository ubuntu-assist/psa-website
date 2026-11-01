<script>
  import { onMount } from 'svelte';
  import { reveal } from './reveal.js';
  import { reducedMotion } from './motion.js';
  /** @type {{ partners: {logo:string, name:string, url?:string}[] }} */
  let { partners } = $props();

  // Elastic columns, after codrops/ElasticGridScroll (MIT): while the page scrolls, each
  // column trails a little — outer columns more than the centre one — then settles.
  // The original uses GSAP ScrollSmoother; this keeps native scrolling and only offsets
  // the columns (CSS `translate`, so it composes with the reveal animation's `transform`).
  /** @type {HTMLUListElement | undefined} */
  let grid = $state();

  onMount(() => {
    if (!grid || reducedMotion() || !matchMedia('(min-width: 992px) and (hover: hover)').matches) return;
    const el = grid;
    let smooth = scrollY;
    let raf = 0;
    const layout = () => {
      const cols = getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
      const mid = (cols - 1) / 2;
      [...el.children].forEach((li, i) => /** @type {HTMLElement} */ (li).style.setProperty('--k', String(0.6 + Math.abs((i % cols) - mid) * 0.35)));
    };
    const loop = () => {
      smooth += (scrollY - smooth) * 0.09;
      const lag = Math.max(-90, Math.min(90, smooth - scrollY));
      el.style.setProperty('--lag', `${lag.toFixed(2)}px`);
      raf = Math.abs(scrollY - smooth) > 0.3 ? requestAnimationFrame(loop) : (el.style.setProperty('--lag', '0px'), 0);
    };
    const onScroll = () => !raf && (raf = requestAnimationFrame(loop));
    layout();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', layout);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', layout);
      cancelAnimationFrame(raf);
    };
  });
</script>

<ul bind:this={grid} class="grid grid-cols-2 border-l border-t border-ink/10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
  {#each partners as p, i}
    <li
      use:reveal={{ delay: (i % 5) * 50 }}
      style="translate: 0 calc(var(--lag, 0px) * var(--k, 0))"
      class="group relative flex min-h-[180px] flex-col items-center justify-between gap-3 border-b border-r border-ink/10 bg-paper p-4 text-center transition-colors duration-500 hover:bg-white sm:min-h-[220px] sm:p-6"
    >
      <img
        src={p.logo}
        alt={p.name}
        loading="lazy"
        class="my-auto max-h-20 max-w-[78%] object-contain opacity-90 grayscale-[70%] transition-all duration-500 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0 md:max-h-28"
      />
      {#if p.url}
        <a href={p.url} target="_blank" rel="noopener" class="text-[11px] font-semibold leading-snug text-ink/50 underline-offset-2 transition-colors after:absolute after:inset-0 hover:underline group-hover:text-ink">
          {p.name}
        </a>
      {:else}
        <p class="text-[11px] font-semibold leading-snug text-ink/50 transition-colors group-hover:text-ink">{p.name}</p>
      {/if}
    </li>
  {/each}
</ul>
