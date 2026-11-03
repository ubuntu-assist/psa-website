<script>
  // Tall stem beside a statement (the big brace of xrpl-commons.org, as a plant). It grows
  // and puts out its leaves as you scroll; same drawing as glyphs/tige-dark.svg.
  import { onMount } from 'svelte';
  import { reducedMotion, scrollProgress } from './motion.js';

  /** @type {{ class?: string }} */
  let { class: cls = '' } = $props();
  /** @type {SVGSVGElement | undefined} */
  let el = $state();
  let grow = $state(1);
  onMount(() => {
    if (reducedMotion() || !el) return;
    return scrollProgress(/** @type {any} */ (el), { cb: (p) => (grow = p), start: 0.95, end: 1 }).destroy;
  });

  // a part starts drawing once the stem reaches `at`, and takes 20% of the scroll to finish
  const left = (/** @type {number} */ at) => 1 - Math.min(1, Math.max(0, (grow - at) / 0.2));
  const parts = [
    { d: 'M84 356C84 300 112 276 146 270C146 322 124 352 84 356Z', at: 0.3 },
    { d: 'M74 250C74 196 44 170 10 164C10 216 34 246 74 250Z', at: 0.45 },
    { d: 'M66 150C70 96 100 70 136 66C134 118 108 146 66 150Z', at: 0.6 },
    { d: 'M62 58C42 44 40 22 62 6C84 22 82 44 62 58Z', at: 0.78, stroke: '#FDC500' }
  ];
</script>

<svg bind:this={el} viewBox="0 0 150 620" class={cls} fill="none" stroke="#35B85A" stroke-width="18" aria-hidden="true">
  <path d="M34 620C34 500 84 420 84 310C84 210 56 150 62 58" pathLength="1" stroke-dasharray="1" stroke-dashoffset={1 - Math.min(1, grow / 0.8)} />
  {#each parts as p}
    <path d={p.d} stroke={p.stroke} stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset={left(p.at)} />
  {/each}
</svg>
