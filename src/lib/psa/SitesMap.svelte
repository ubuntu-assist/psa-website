<script>
  // Schematic map of PSA's two sites, after codrops/InteractivePoints (MIT): pins at their
  // real relative positions (decoded from the Google Maps plus codes) over a decorative
  // contour background; selecting a pin opens a card with directions. No map tiles, no
  // third-party cookies, a few KB instead of a Google Maps embed.
  import { _ } from 'svelte-i18n';
  import Topography from './Topography.svelte';
  import { SITES } from './data.js';

  const W = 800;
  const H = 560;
  const M_PER_DEG = 111_320;

  // equirectangular projection around the midpoint, metres → px
  const midLat = (SITES[0].lat + SITES[1].lat) / 2;
  const midLng = (SITES[0].lng + SITES[1].lng) / 2;
  const kx = M_PER_DEG * Math.cos((midLat * Math.PI) / 180);
  const spanM = Math.max(...SITES.map((s) => Math.hypot((s.lng - midLng) * kx, (s.lat - midLat) * M_PER_DEG))) * 2;
  const pxPerM = (H * 0.62) / spanM;
  const pins = SITES.map((s, i) => ({
    ...s,
    i,
    x: W / 2 + (s.lng - midLng) * kx * pxPerM,
    y: H / 2 - (s.lat - midLat) * M_PER_DEG * pxPerM
  }));
  const distKm = (Math.hypot((SITES[0].lng - SITES[1].lng) * kx, (SITES[0].lat - SITES[1].lat) * M_PER_DEG) / 1000).toFixed(1);
  const scaleM = 500;

  let active = $state(0);
</script>

<figure class="relative overflow-hidden rounded-[24px] border border-ink/10 bg-sage">
  <div class="relative aspect-[10/7] w-full">
    <Topography class="absolute inset-0 h-full w-full" color="#1B8A3D" opacity={0.22} seed={21} peaks={4} rings={9} />

    <svg viewBox="0 0 {W} {H}" class="absolute inset-0 h-full w-full" aria-hidden="true">
      <!-- link between the sites -->
      <line x1={pins[0].x} y1={pins[0].y} x2={pins[1].x} y2={pins[1].y} stroke="#0F2E1F" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round" />
      <!-- north arrow -->
      <g transform="translate({W - 56},56)">
        <circle r="22" fill="#FBF8F2" fill-opacity="0.85" />
        <path d="M0 -14 L7 8 L0 3 L-7 8 Z" fill="#0F2E1F" />
      </g>
      <text x={W - 56} y="102" text-anchor="middle" class="font-label" font-size="14" font-weight="700" fill="#0F2E1F">{$_('sitesMap.north')}</text>
      <!-- scale bar -->
      <g transform="translate(36,{H - 40})">
        <rect width={scaleM * pxPerM} height="6" fill="#0F2E1F" rx="3" />
        <text y="-10" class="font-label" font-size="14" fill="#0F2E1F">{scaleM} m</text>
      </g>
    </svg>

    {#each pins as p}
      <button
        type="button"
        onclick={() => (active = p.i)}
        aria-pressed={active === p.i}
        aria-label={$_('sitesMap.' + p.key)}
        class="group absolute -translate-x-1/2 -translate-y-full"
        style="left:{(p.x / W) * 100}%; top:{(p.y / H) * 100}%"
      >
        <span
          class="flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-xs font-bold shadow-[0_12px_24px_-12px_rgba(10,36,18,.6)] transition-all duration-300 {active === p.i
            ? 'bg-forest text-paper'
            : 'bg-paper text-ink group-hover:bg-sun'}"
        >
          <span class="flex size-7 items-center justify-center rounded-full {active === p.i ? 'bg-sun text-ink' : 'bg-sage text-forest'}">
            <i class="ph-fill {p.key === 'graines' ? 'ph-grains' : 'ph-plant'}"></i>
          </span>
          {$_('sitesMap.' + p.key)}
        </span>
        <span class="mx-auto block h-3 w-0.5 bg-forest"></span>
        <span class="relative mx-auto block size-2.5">
          {#if active === p.i}<span class="absolute inset-0 animate-ping rounded-full bg-forest/50"></span>{/if}
          <span class="relative block size-2.5 rounded-full bg-forest ring-4 ring-forest/20"></span>
        </span>
      </button>
    {/each}
  </div>

  <!-- card for the selected site -->
  <figcaption class="flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 bg-paper px-5 py-4">
    <span>
      <span class="block font-display text-xl">{$_('sitesMap.' + pins[active].key)}</span>
      <span class="block text-sm text-ink/60">{$_('sitesMap.' + pins[active].key + 'Sub')}</span>
    </span>
    <a href={pins[active].href} target="_blank" rel="noopener" class="btn-primary !py-2.5">
      <i class="ph-bold ph-navigation-arrow"></i>{$_('sitesMap.directions')}
    </a>
    <span class="w-full text-xs text-ink/50">
      {$_('sitesMap.distance', { values: { km: distKm.replace('.', ',') } })} · {$_('sitesMap.note')}
    </span>
  </figcaption>
</figure>
