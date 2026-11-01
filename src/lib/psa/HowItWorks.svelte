<script>
  import { _, json } from 'svelte-i18n';
  import { reveal } from './reveal.js';
  import { demarcheIcons } from './data.js';
  import { onMount } from 'svelte';
  import { scrollProgress, reducedMotion } from './motion.js';

  // Growing stem between the steps, after codrops/OnScrollPathAnimations (MIT): the path
  // draws itself as the steps scroll up the screen, and a leaf unfurls at each step.
  let grow = $state(1);
  /** @type {HTMLElement | undefined} */
  let stepsEl = $state();
  onMount(() => {
    if (reducedMotion() || !stepsEl) return;
    return scrollProgress(stepsEl, { cb: (v) => (grow = v), start: 0.9, end: 0.55 }).destroy;
  });
  // leaf i appears once the stem has grown past it
  const leaf = (/** @type {number} */ i) => Math.min(1, Math.max(0, (grow - i * 0.33) / 0.2));

  const etapes = $derived(/** @type {{titre:string,texte:string}[]} */ ($json('howitworks.etapes')) || []);
  const cards = $derived(
    /** @type {{titre:string,texte:string}[]} */ ($json('demarcheCards') || []).map((t, i) => ({ icon: demarcheIcons[i], ...t }))
  );
</script>

<div class="container">
  <div class="grid grid-cols-12 items-end gap-y-8 lg:gap-x-8" use:reveal>
    <div class="col-span-12 lg:col-span-7">
      <h2 class="t-h2">
        {$_('howitworks.titlePre')}<span class="t-em text-moss">{$_('howitworks.titleEm')}</span>
      </h2>
    </div>
  </div>

  <ol bind:this={stepsEl} class="relative grid gap-10 pt-16 md:grid-cols-3 md:gap-8">
    <!-- the stem (desktop: horizontal through the step markers) -->
    <svg
      class="pointer-events-none absolute left-7 top-[calc(4rem+28px)] w-[calc(100%-1.75rem)] hidden h-10 -translate-y-1/2 overflow-visible md:block"
      viewBox="0 0 1000 40"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 20 C 120 6, 220 34, 340 20 S 560 6, 680 20 S 880 34, 1000 18" fill="none" stroke="rgba(10,36,18,.12)" stroke-width="2" vector-effect="non-scaling-stroke" />
      <path
        d="M0 20 C 120 6, 220 34, 340 20 S 560 6, 680 20 S 880 34, 1000 18"
        fill="none"
        stroke="#1B8A3D"
        stroke-width="2.5"
        stroke-linecap="round"
        pathLength="1"
        vector-effect="non-scaling-stroke"
        style="stroke-dasharray:1; stroke-dashoffset:{1 - grow}"
      />
    </svg>
    {#each etapes as e, i}
      <li class="relative" use:reveal={{ delay: i * 120 }}>
        <span
          class="relative flex size-14 items-center justify-center rounded-full font-display text-xl {i === 0
            ? 'bg-sun text-ink'
            : 'border border-ink/15 bg-paper'}"
        >
          {i + 1}
          <!-- leaf unfurling from the stem -->
          <svg viewBox="0 0 24 24" class="absolute -right-5 -top-3 hidden size-6 text-moss md:block" aria-hidden="true"
            style="transform: rotate({-40 + leaf(i) * 40}deg) scale({leaf(i)}); transform-origin: 0 100%; opacity:{leaf(i)}; transition: transform .5s cubic-bezier(.2,.7,.2,1)">
            <path d="M2 22C2 11 9 3 22 2 22 14 14 22 2 22Z" fill="currentColor" />
            <path d="M2 22 15 9" stroke="#FBF8F2" stroke-width="1.2" fill="none" />
          </svg>
        </span>
        <h3 class="t-h3 pt-8">{e.titre}</h3>
        <p class="max-w-[320px] pt-3 text-ink/70">{e.texte}</p>
      </li>
    {/each}
  </ol>

  <ul class="grid gap-4 pt-16 sm:grid-cols-2 lg:grid-cols-3">
    {#each cards as d, i}
      <li class="flex items-start gap-4 rounded-[22px] bg-cream p-6" use:reveal={{ delay: i * 80 }}>
        <span class="flex size-11 shrink-0 items-center justify-center rounded-full bg-paper text-xl text-moss">
          <i class="ph-bold {d.icon}"></i>
        </span>
        <span>
          <span class="block font-bold">{d.titre}</span>
          <span class="block pt-1 text-sm text-ink/60">{d.texte}</span>
        </span>
      </li>
    {/each}
  </ul>
</div>
