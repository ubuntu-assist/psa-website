<script>
  // Twelve months as a strip of symbols (the small-glyph strips of xrpl-commons.org, but
  // carrying data): sun for the dry months, rain in two colours for the two rainy cycles,
  // read from the calendar's own SEASON_OF. The current month is marked.
  import { onMount } from 'svelte';
  import { _, locale } from 'svelte-i18n';
  import { SEASON_OF, currentMonth, monthName } from './calendar.js';

  /** @type {{ dark?: boolean, class?: string }} */
  let { dark = false, class: cls = '' } = $props();

  // prerendered with the build month, then corrected in the visitor's browser
  let today = $state(currentMonth());
  onMount(() => (today = currentMonth()));

  const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const colour = $derived({ dry: '#FDC500', rain1: dark ? '#35B85A' : '#1B8A3D', rain2: dark ? '#FBF8F2' : '#0F2E1F' });
  const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    return `M${40 + 21 * c} ${40 + 21 * s}L${40 + 32 * c} ${40 + 32 * s}`;
  });
  const SUN = `M29 40a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z${rays.join('')}`;
  const RAIN = 'M30 12L18 40M50 26L34 68M66 12L54 40';
</script>

<ul class="grid grid-cols-12 {cls}">
  {#each MONTHS as m}
    {@const season = SEASON_OF[m]}
    <li class="flex flex-col items-center gap-1.5" title="{monthName(m, $locale)} — {$_('calendar.seasons.' + season)}">
      <svg viewBox="0 0 80 80" class="w-full max-w-[56px]" fill="none" stroke={colour[season]} stroke-width="8" aria-hidden="true">
        <path d={season === 'dry' ? SUN : RAIN} />
      </svg>
      <span
        class="flex size-6 items-center justify-center rounded-full font-label text-[11px] uppercase {m === today
          ? 'bg-sun font-bold text-ink'
          : dark ? 'text-paper/60' : 'text-ink/60'}"
        aria-hidden="true">{monthName(m, $locale, 'narrow')}</span>
      <span class="sr-only">{monthName(m, $locale)} : {$_('calendar.seasons.' + season)}</span>
    </li>
  {/each}
</ul>
