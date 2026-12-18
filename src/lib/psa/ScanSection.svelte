<script>
  import SectionHead from './SectionHead.svelte';
  import { _ } from 'svelte-i18n';
  import { channels, TEL_1, TEL_2, TEL_1_HREF, TEL_2_HREF } from './data.js';
  import { reveal } from './reveal.js';

  const boutique = channels.find((c) => c.key === 'boutique');
  const others = channels.filter((c) => c.key !== 'boutique');
</script>

<!-- « Scanner pour nous retrouver » — catalogue + one clickable QR card per channel -->
<section id="nous-retrouver" class="s-pad scroll-mt-24">
  <div class="container">
    <SectionHead label={$_('scan.kicker')} title={$_('scan.title')} intro={$_('scan.para')} />

    <!-- catalogue, featured -->
    {#if boutique}
      <a
        href={boutique.href}
        target="_blank"
        rel="noopener"
        use:reveal
        class="group mt-14 grid items-center gap-8 overflow-hidden rounded-[32px] bg-ink p-8 text-white md:grid-cols-[1fr_auto] lg:p-12"
      >
        <div class="relative z-10">
          <p class="t-badge !px-4 !py-1.5 is-dark">{$_('channels.boutique')}</p>
          <h3 class="t-h2 pt-6">{$_('scan.catalogTitle')}</h3>
          <p class="t-lead max-w-[520px] pt-4 !text-white/75">{$_('scan.catalogText')}</p>
          <span class="btn-sun mt-8">
            {$_('scan.catalogCta')}<i class="ph-bold ph-arrow-right"></i>
          </span>
        </div>
        <div class="relative z-10 flex flex-col items-center gap-3">
          <img
            src="/assets/images/psa/qr/boutique.svg"
            alt="QR code — {$_('channels.boutique')}"
            class="size-44 rounded-[24px] bg-white p-3 transition-transform duration-500 group-hover:scale-105 md:size-52"
          />
          <span class="text-[14px] font-bold text-sun">{$_('scan.scanMe')}</span>
        </div>
      </a>
    {/if}

    <ul class="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 xl:gap-4">
      {#each others as c, i}
        <li use:reveal={{ delay: (i % 6) * 50 }}>
          <a
            href={c.href}
            target="_blank"
            rel="noopener"
            class="group flex h-full flex-col rounded-[24px] p-4 text-white transition-transform duration-300 hover:-translate-y-1 {c.color}"
          >
            <span class="flex items-center gap-2">
              <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-base text-white">
                <i class="ph-fill {c.icon}"></i>
              </span>
              <span class="min-w-0">
                <span class="block truncate text-sm font-bold leading-tight">{$_('channels.' + c.key)}</span>
                <span class="block truncate text-[14px] text-white/70">{c.handle}</span>
              </span>
            </span>
            <img
              src="/assets/images/psa/qr/{c.key}.svg"
              alt="QR code — {$_('channels.' + c.key)}"
              loading="lazy"
              class="mx-auto mt-4 aspect-square w-full max-w-[130px] rounded-[16px] bg-white p-2"
            />
            <span class="flex items-center justify-between pt-3 text-[14px] font-bold text-white">
              {$_('scan.scanMe')}<i class="ph-bold ph-arrow-up-right transition-transform"></i>
            </span>
          </a>
        </li>
      {/each}
      <li class="col-span-2 flex flex-col justify-center rounded-[24px] bg-sunsoft p-5 text-ink sm:col-span-1 lg:col-span-2 xl:col-span-2" use:reveal>
        <p class="text-[14px] font-bold">{$_('scan.directTitle')}</p>
        <a href={TEL_1_HREF} class="whitespace-nowrap pt-3 font-display font-semibold text-2xl leading-tight hover:underline">{TEL_1}</a>
        <a href={TEL_2_HREF} class="whitespace-nowrap font-display font-semibold text-2xl leading-tight hover:underline">{TEL_2}</a>
        <p class="pt-3 text-sm text-ink/70">{$_('scan.directPlace')}</p>
      </li>
    </ul>
  </div>
</section>
