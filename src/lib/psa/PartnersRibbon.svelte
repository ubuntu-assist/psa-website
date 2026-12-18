<script>
  import SectionHead from './SectionHead.svelte';
  import { _ } from 'svelte-i18n';
  import { getPartners } from '$lib/content.js';

  // doubled lists -> seamless CSS marquee (track animates 0 -> -50%)
  const { institutional, technical } = getPartners();
  const bands = [institutional, technical].map((l) => ({
    count: l.length,
    items: [...l, ...l]
  }));
</script>

<section id="partenaires" class="scroll-mt-24 pb-20 md:pb-28">
  <div class="panel relative bg-sage py-20 md:py-28">
  <div class="container mb-14 grid grid-cols-12 items-end gap-y-8 lg:gap-x-8">
    <SectionHead class="col-span-12" label={$_('partenaires.kicker')} title={$_('partenaires.title')} intro={$_('partenaires.para')}>
      <a href="/partenaires" class="btn-primary">
        {$_('partenaires.cta')}<i class="ph-bold ph-arrow-right"></i>
      </a>
    </SectionHead>
  </div>

  <div class="relative [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]">
    <!-- band 1 -->
    <div
      class="flex overflow-hidden"
    >
      <div class="ribbon-track flex w-max shrink-0 gap-3 pr-3">
        {#each bands[0].items as p, i}
          <span
            class="flex h-20 w-[150px] items-center justify-center rounded-[20px] bg-white px-4 md:h-24 md:w-[180px]"
            aria-hidden={i >= bands[0].count ? 'true' : undefined}
          >
            <img
              src={p.logo}
              alt={i >= bands[0].count ? '' : p.name}
              title={p.name}
              class="max-h-12 w-auto max-w-full object-contain md:max-h-14"
            />
          </span>
        {/each}
      </div>
    </div>

    <!-- band 2 (crosses the first, scrolls the other way) -->
    <div
      class="mt-3 flex overflow-hidden"
    >
      <div class="ribbon-track ribbon-track--rev flex w-max shrink-0 gap-3 pr-3">
        {#each bands[1].items as p, i}
          <span
            class="flex h-20 w-[150px] items-center justify-center rounded-[20px] bg-white px-4 md:h-24 md:w-[180px]"
            aria-hidden={i >= bands[1].count ? 'true' : undefined}
          >
            <img
              src={p.logo}
              alt={i >= bands[1].count ? '' : p.name}
              title={p.name}
              class="max-h-12 w-auto max-w-full object-contain md:max-h-14"
            />
          </span>
        {/each}
      </div>
    </div>
  </div>
  </div>
</section>

<style>
  @keyframes ribbon {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(-50%);
    }
  }
  .ribbon-track {
    animation: ribbon 45s linear infinite;
  }
  .ribbon-track--rev {
    animation-direction: reverse;
  }
  section:hover .ribbon-track {
    animation-play-state: paused;
  }
  @media (prefers-reduced-motion: reduce) {
    .ribbon-track {
      animation: none;
    }
  }
</style>
