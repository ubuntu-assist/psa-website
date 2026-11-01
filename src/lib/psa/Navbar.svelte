<script>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { _ } from 'svelte-i18n';
  import { cubicInOut } from 'svelte/easing';
  import { NAV, TEL_1, TEL_2, TEL_1_HREF, TEL_2_HREF, EMAIL, waAgri, socials } from './data.js';
  import LangSwitch from './LangSwitch.svelte';

  let open = $state(false);
  let scrolled = $state(false);
  // logo turns like a sun crossing the sky as the page scrolls (codrops/ContextAwareLogoAnimationScroll)
  let spin = $state(0);

  /** @param {string} href */
  const isActive = (href) => {
    const path = $page.url.pathname;
    return href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
  };

  onMount(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onScroll = () => {
      scrolled = window.scrollY > 40;
      if (!still) spin = (window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 180;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });

  /** @type {HTMLButtonElement | undefined} */
  let menuBtn = $state();
  // the menu grows as a circle centred on the menu button
  const circle = (/** @type {Element} */ _node) => {
    const r = menuBtn?.getBoundingClientRect();
    const at = r ? `${r.left + r.width / 2}px ${r.top + r.height / 2}px` : '100% 0';
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return { duration: still ? 0 : 650, easing: cubicInOut, css: (/** @type {number} */ t) => `clip-path: circle(${t * 150}% at ${at})` };
  };

  // lock page scroll while the full-screen menu is open
  $effect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
  });
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = false)} />

<!-- utility strip -->
<div class="hidden bg-forest text-[13px] text-paper/80 md:block">
  <div class="container flex items-center justify-between py-2">
    <p class="flex items-center gap-2">
      <span class="size-1.5 rounded-full bg-sun"></span>
      {$_('hero.eyebrow')}
    </p>
    <div class="flex items-center gap-6">
      <a href={TEL_1_HREF} class="flex items-center gap-2 hover:text-sun"><i class="ph ph-phone"></i>{TEL_1}</a>
      <a href="mailto:{EMAIL}" class="flex items-center gap-2 hover:text-sun"
        ><i class="ph ph-envelope-simple"></i>{EMAIL}</a
      >
    </div>
  </div>
</div>

<header
  class="sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 {scrolled ||
  open
    ? 'bg-paper/85 shadow-[0_1px_0_rgba(10,36,18,0.08)] backdrop-blur-xl'
    : 'bg-paper'}"
>
  <div class="container flex items-center justify-between gap-4 {scrolled ? 'py-3' : 'py-4'} transition-[padding] duration-500">
    <a
      href="/"
      class="group shrink-0"
      aria-label="{$_('brand.name')} ({$_('brand.short')})"
      onclick={() => (open = false)}
    >
      <img
        src="/assets/images/logo.png"
        alt=""
        class="h-12 w-auto transition-transform duration-700 ease-out xxl:h-14"
        style="transform: rotate({spin}deg)"
      />
    </a>

    <nav class="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex" aria-label="Menu">
      {#each NAV.filter((l) => !l.mobileOnly) as l}
        <a
          href={l.href}
          aria-current={isActive(l.href) ? 'page' : undefined}
          class="nav-link relative whitespace-nowrap rounded-full px-2.5 py-2 text-[13.5px] font-semibold transition-colors duration-300 {isActive(
            l.href
          )
            ? 'bg-sage text-forest'
            : 'text-ink/70 hover:text-ink'}"
        >
          <span class="nav-link-text">{$_('nav.' + l.key)}</span>
        </a>
      {/each}
    </nav>

    <div class="flex shrink-0 items-center gap-3">
      <div class="hidden sm:block"><LangSwitch /></div>
      <a href={waAgri} target="_blank" rel="noopener" class="btn-primary hidden !px-5 !py-2.5 lg:inline-flex xl:hidden">
        <i class="ph-fill ph-whatsapp-logo text-lg"></i>
        {$_('nav.order')}
      </a>
      <button
        class="flex size-11 items-center justify-center rounded-full bg-forest text-xl text-paper xl:hidden"
        aria-label={$_('nav.menu')}
        aria-expanded={open}
        bind:this={menuBtn}
        onclick={() => (open = !open)}
      >
        <i class="ph-bold {open ? 'ph-x' : 'ph-list'}"></i>
      </button>
    </div>
  </div>
</header>

<!-- full-screen mobile menu (codrops menu animations): opens as a circle from the
     menu button, links rise from behind a mask, contacts sit at the bottom -->
{#if open}
  <div class="fixed inset-0 z-40 overflow-y-auto bg-forest pt-24 text-paper xl:hidden" transition:circle>
    <nav class="container flex min-h-full flex-col justify-between gap-10 py-8" aria-label="Menu">
      <ul class="flex flex-col">
        {#each NAV as l, i}
          <li class="overflow-hidden border-b border-paper/10">
            <a
              href={l.href}
              onclick={() => (open = false)}
              aria-current={isActive(l.href) ? 'page' : undefined}
              class="menu-line flex items-baseline gap-4 py-3.5 {isActive(l.href) ? 'text-sun' : 'hover:text-sun'}"
              style="animation-delay:{180 + i * 45}ms"
            >
              <span class="font-label text-xs text-paper/40">{String(i + 1).padStart(2, '0')}</span>
              <span class="font-display text-[34px] leading-none tracking-tight sm:text-5xl">{$_('nav.' + l.key)}</span>
              {#if isActive(l.href)}<i class="ph-fill ph-plant ml-auto self-center text-xl"></i>{/if}
            </a>
          </li>
        {/each}
      </ul>

      <div class="menu-foot flex flex-col gap-6" style="animation-delay:{180 + NAV.length * 45}ms">
        <div class="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p class="font-label text-[11px] uppercase tracking-[0.14em] text-paper/45">{$_('footer.contactTitle')}</p>
            <a href={TEL_1_HREF} class="block pt-2 font-display text-xl hover:text-sun">{TEL_1}</a>
            <a href={TEL_2_HREF} class="block font-display text-xl hover:text-sun">{TEL_2}</a>
          </div>
          <div>
            <p class="font-label text-[11px] uppercase tracking-[0.14em] text-paper/45">{$_('footer.followTitle')}</p>
            <div class="flex flex-wrap gap-2 pt-3">
              {#each socials as so}
                <a href={so.href} target="_blank" rel="noopener" aria-label={$_('channels.' + so.key)}
                  class="flex size-11 items-center justify-center rounded-full border border-paper/15 text-lg hover:border-sun hover:bg-sun hover:text-ink">
                  <i class="ph {so.icon}"></i>
                </a>
              {/each}
            </div>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-4 border-t border-paper/10 pt-6">
          <LangSwitch />
          <a href={waAgri} target="_blank" rel="noopener" class="btn-sun">
            <i class="ph-fill ph-whatsapp-logo text-lg"></i>
            {$_('nav.cta')}
          </a>
        </div>
      </div>
    </nav>
  </div>
{/if}
