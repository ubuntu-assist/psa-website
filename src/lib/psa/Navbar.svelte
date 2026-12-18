<script>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { _ } from 'svelte-i18n';
  import { cubicInOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';
  import { NAV, TEL_1, TEL_2, TEL_1_HREF, TEL_2_HREF, waAgri, socials } from './data.js';
  import LangSwitch from './LangSwitch.svelte';

  let open = $state(false);
  let drop = $state(false);
  const topLinks = NAV.filter((l) => !l.mobileOnly && !l.group);
  const groupLinks = NAV.filter((l) => l.group);
  let scrolled = $state(false);

  /** @param {string} href */
  const isActive = (href) => {
    const path = $page.url.pathname;
    return href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
  };

  const groupActive = $derived(groupLinks.some((g) => isActive(g.href)));
  // close the dropdown on navigation
  $effect(() => {
    void $page.url.pathname;
    drop = false;
  });

  onMount(() => {
    const onScroll = () => (scrolled = window.scrollY > 40);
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

<svelte:window
  onkeydown={(e) => e.key === 'Escape' && ((open = false), (drop = false))}
  onclick={(e) => drop && !(/** @type {Element} */ (e.target)).closest('#nav-entreprise, [aria-controls="nav-entreprise"]') && (drop = false)}
/>

<!-- floating pill bar (after taramoney.com) -->
<header class="sticky top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
  <div
    class="mx-auto flex max-w-[1400px] items-center justify-between gap-3 rounded-full border border-line bg-white/95 py-2 pl-4 pr-2 backdrop-blur-xl transition-shadow duration-500 md:pl-6 {scrolled || open
      ? 'shadow-[0_12px_32px_-16px_rgba(26,26,26,0.25)]'
      : 'shadow-[0_6px_24px_-18px_rgba(26,26,26,0.25)]'}"
  >
    <a href="/" class="shrink-0" aria-label="{$_('brand.name')} ({$_('brand.short')})" onclick={() => (open = false)}>
      <img src="/assets/images/logo.png" alt="" class="h-10 w-auto md:h-11" />
    </a>

    <nav class="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex" aria-label="Menu">
      {#each topLinks as l, i}
        <a
          href={l.href}
          aria-current={isActive(l.href) ? 'page' : undefined}
          class="whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors duration-300 {isActive(l.href)
            ? 'bg-sage text-cgreen'
            : 'text-ink hover:bg-paper'}"
        >
          {$_('nav.' + l.key)}
        </a>
        {#if i === 0}
          <!-- « L'entreprise » dropdown -->
          <div class="relative" role="presentation" onpointerenter={(e) => e.pointerType === 'mouse' && (drop = true)} onpointerleave={(e) => e.pointerType === 'mouse' && (drop = false)}>
            <button
              type="button"
              class="flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors duration-300 {groupActive
                ? 'bg-sage text-cgreen'
                : 'text-ink hover:bg-paper'}"
              aria-expanded={drop}
              aria-controls="nav-entreprise"
              onclick={() => (drop = !drop)}
            >
              {$_('nav.entreprise')}<i class="ph-bold ph-caret-down text-xs transition-transform duration-300 {drop ? 'rotate-180' : ''}"></i>
            </button>
            {#if drop}
              <div id="nav-entreprise" class="absolute left-1/2 top-full -translate-x-1/2 pt-3" transition:fly={{ y: 6, duration: 200 }}>
                <ul class="w-[280px] rounded-[24px] border border-line bg-white p-2 shadow-[0_20px_40px_-20px_rgba(26,26,26,0.3)]">
                  {#each groupLinks as g}
                    <li>
                      <a
                        href={g.href}
                        onclick={() => (drop = false)}
                        aria-current={isActive(g.href) ? 'page' : undefined}
                        class="flex items-center gap-3 rounded-[16px] p-2.5 text-[15px] font-medium transition-colors hover:bg-paper {isActive(g.href) ? 'text-cgreen' : ''}"
                      >
                        <span class="flex size-9 items-center justify-center rounded-[12px] bg-sage text-lg text-cgreen"><i class="ph-fill {g.icon}"></i></span>
                        {$_('nav.' + g.key)}
                      </a>
                    </li>
                  {/each}
                </ul>
              </div>
            {/if}
          </div>
        {/if}
      {/each}
    </nav>

    <div class="flex shrink-0 items-center gap-2">
      <div class="hidden sm:block"><LangSwitch /></div>
      <a href={waAgri} target="_blank" rel="noopener" class="btn-primary hidden !px-5 !py-2.5 !text-[15px] md:inline-flex">
        {$_('nav.order')}<i class="ph-bold ph-arrow-right"></i>
      </a>
      <button
        class="flex size-11 items-center justify-center rounded-full bg-ink text-xl text-white xl:hidden"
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
              <span class="font-display font-semibold text-[34px] leading-none tracking-tight sm:text-5xl">{$_('nav.' + l.key)}</span>
              {#if isActive(l.href)}<i class="ph-fill ph-plant ml-auto self-center text-xl"></i>{/if}
            </a>
          </li>
        {/each}
      </ul>

      <div class="menu-foot flex flex-col gap-6" style="animation-delay:{180 + NAV.length * 45}ms">
        <div class="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p class="text-[14px] text-paper/45">{$_('footer.contactTitle')}</p>
            <a href={TEL_1_HREF} class="block pt-2 font-display font-semibold text-xl hover:text-sun">{TEL_1}</a>
            <a href={TEL_2_HREF} class="block font-display font-semibold text-xl hover:text-sun">{TEL_2}</a>
          </div>
          <div>
            <p class="text-[14px] text-paper/45">{$_('footer.followTitle')}</p>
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
