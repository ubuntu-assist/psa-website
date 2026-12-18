<script>
  import SectionHead from './SectionHead.svelte';
  import { _, locale } from 'svelte-i18n';
  import { getTeam } from '$lib/content.js';
  import { reveal } from './reveal.js';
  import { slide } from 'svelte/transition';

  // Team grid: uniform portraits, name and role underneath. Members are edited in the
  // CMS (src/content/team.json).
  const members = $derived(
    getTeam($locale).members.map((m) => ({
      ...m,
      initials: m.name
        .replace(/^(Ing|Eng)\.\s*/, '')
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
    }))
  );

  // Expanding profile, after codrops/ThumbnailGridExpandingPreview (MIT): members with a
  // bio (CMS field « Biographie ») are clickable; the bio opens in a panel inserted right
  // after the last card of the clicked card's row.
  let openI = $state(-1);
  let rowEnd = $state(-1);
  /** @type {HTMLUListElement | undefined} */
  let list = $state();
  /** @param {number} i */
  const toggle = (i) => {
    if (openI === i) return void (openI = -1);
    const items = /** @type {HTMLElement[]} */ ([...(list?.querySelectorAll(':scope > li[data-member]') || [])]);
    const top = items[i]?.offsetTop;
    rowEnd = items.reduce((end, el, k) => (el.offsetTop === top ? k : end), i);
    openI = i;
  };

</script>

<section class="relative py-20 md:py-28">
  <div class="container">
    <SectionHead label={$_('labels.equipe')} title="{$_('team.titlePre')} {$_('team.titleEm')}" intro={$_('team.para')}>
      <a href="/stage" class="btn-ghost">{$_('team.hiring')}</a>
    </SectionHead>

    <ul bind:this={list} class="grid grid-cols-2 gap-x-5 gap-y-10 pt-14 sm:grid-cols-3 md:pt-16 lg:grid-cols-4 lg:gap-x-6">
      {#each members as m, i}
        <li data-member class="group" use:reveal={{ delay: (i % 4) * 60 }}>
          <svelte:element
            this={m.bio ? 'button' : 'figure'}
            type={m.bio ? 'button' : undefined}
            role={m.bio ? 'button' : undefined}
            onclick={m.bio ? () => toggle(i) : undefined}
            aria-expanded={m.bio ? openI === i : undefined}
            class="block w-full text-left {m.bio ? 'cursor-pointer' : ''}"
          >
            <div class="aspect-[4/5] w-full overflow-hidden rounded-[24px] bg-sage">
              {#if m.photo}
                <img
                  src={m.photo}
                  alt={m.name}
                  loading="lazy"
                  class="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
              {:else}
                <div class="flex h-full w-full items-center justify-center bg-forest font-display font-semibold text-5xl text-sun">{m.initials}</div>
              {/if}
            </div>
            <span class="mt-4 block border-t border-line pt-4">
              <span class="flex items-start justify-between gap-3">
                <span class="font-display font-semibold text-xl leading-tight">{m.name}</span>
                {#if m.bio}
                  <i class="ph-bold ph-plus mt-1 shrink-0 text-moss transition-transform duration-300 {openI === i ? 'rotate-45' : ''}"></i>
                {/if}
              </span>
              <span class="block pt-1 text-[15px] leading-snug text-ink/60">{m.role}</span>
            </span>
          </svelte:element>
        </li>
        {#if openI >= 0 && i === rowEnd}
          {@const o = members[openI]}
          <li class="col-span-full" transition:slide={{ duration: 400 }}>
            <div class="grid items-start gap-6 border-y border-line py-8 sm:grid-cols-[160px_1fr] md:gap-10">
              {#if o.photo}<img src={o.photo} alt="" class="aspect-[4/5] w-full max-w-[160px] rounded-[24px] object-cover object-top" />{/if}
              <div class="max-w-[640px]">
                <p class="t-h4">{o.name}</p>
                <p class="pt-1 text-[15px] font-semibold text-moss">{o.role}</p>
                <p class="pt-4 leading-relaxed text-ink/75">{o.bio}</p>
              </div>
            </div>
          </li>
        {/if}
      {/each}
    </ul>
  </div>
</section>
