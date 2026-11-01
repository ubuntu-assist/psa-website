<script>
  // Page transition after codrops/KineticTypePageTransition (MIT): a forest-green curtain
  // rises with the destination's name set large in Fraunces italic, the page swaps
  // underneath, then the curtain lifts away. Only for internal navigation between pages.
  import { onNavigate, afterNavigate } from '$app/navigation';
  import { _ } from 'svelte-i18n';
  import { NAV } from './data.js';
  import { reducedMotion } from './motion.js';

  let phase = $state(/** @type {'' | 'is-in' | 'is-out'} */ (''));
  let label = $state('');

  /** @param {string} path */
  const labelFor = (path) => {
    if (path.startsWith('/blog/')) return $_('nav.blog');
    if (path === '/stage') return $_('stage.title');
    const hit = NAV.find((l) => l.href === path);
    return hit ? $_('nav.' + hit.key) : $_('brand.name');
  };

  onNavigate((nav) => {
    const from = nav.from?.url.pathname;
    const to = nav.to?.url.pathname;
    // same page (hash links, filters) or reduced motion → no curtain
    if (!to || from === to || reducedMotion() || nav.type === 'popstate') return;
    label = labelFor(to);
    phase = 'is-in';
    return new Promise((resolve) => setTimeout(resolve, 480));
  });

  afterNavigate(() => {
    if (phase !== 'is-in') return;
    requestAnimationFrame(() => {
      phase = 'is-out';
      setTimeout(() => (phase = ''), 700);
    });
  });
</script>

<div class="psa-curtain {phase}" aria-hidden="true">
  <div class="psa-curtain-title flex w-full items-end justify-between gap-6">
    <p class="t-display text-[52px] sm:text-[80px] lg:text-[120px]"><span class="t-em text-sun">{label}</span></p>
    <img src="/favicon.svg" alt="" class="mb-3 size-12 sm:size-16" />
  </div>
</div>
