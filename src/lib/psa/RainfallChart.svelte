<script>
  // Monthly rainfall as a living "water line", after codrops/SurfReport (MIT): a smooth
  // area graph (Catmull-Rom → Bézier) that fills in when it scrolls into view, with a
  // sun or rain glyph per month. The selected month is highlighted and clickable.
  import { onMount } from 'svelte';
  import { _, locale } from 'svelte-i18n';
  import { monthName, SEASON_OF } from './calendar.js';
  import { reducedMotion } from './motion.js';

  /** @type {{ data: number[], month?: number }} */
  let { data, month = $bindable(1) } = $props();

  const W = 1200;
  const H = 300;
  const PAD = { top: 56, bottom: 46, x: 50 };
  const max = $derived(Math.max(...data, 1) * 1.12);
  const step = (W - PAD.x * 2) / 11;
  const pts = $derived(
    data.map((v, i) => /** @type {[number, number]} */ ([PAD.x + i * step, H - PAD.bottom - (v / max) * (H - PAD.top - PAD.bottom)]))
  );

  /** open Catmull-Rom spline (as in SurfReport's catmullrom2bezier) @param {[number, number][]} p */
  const curve = (p) => {
    let d = `M${p[0][0]},${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i];
      const p1 = p[i];
      const p2 = p[i + 1];
      const p3 = p[i + 2] || p2;
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    return d;
  };
  const line = $derived(curve(pts));
  const area = $derived(`${line} L${W - PAD.x},${H - PAD.bottom} L${PAD.x},${H - PAD.bottom} Z`);
  const total = $derived(data.reduce((a, b) => a + b, 0));

  /** @type {SVGSVGElement | undefined} */
  let svg = $state();
  let shown = $state(true);
  onMount(() => {
    if (reducedMotion() || !svg) return;
    shown = false;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && ((shown = true), io.disconnect()), { threshold: 0.35 });
    io.observe(svg);
    return () => io.disconnect();
  });
</script>

<figure class="overflow-hidden rounded-[28px] border border-ink/10 bg-paper">
  <figcaption class="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-5 md:px-8 md:pt-7">
    <span class="t-h4">{$_('calendar.rainTitle')}</span>
    <span class="font-label text-xs uppercase tracking-[0.12em] text-ink/50">
      {$_('calendar.rainTotal', { values: { total: total.toLocaleString(String($locale || 'fr').startsWith('en') ? 'en-GB' : 'fr-FR') } })}
    </span>
  </figcaption>
  <div class="overflow-x-auto">
    <svg bind:this={svg} viewBox="0 0 {W} {H}" class="block w-full min-w-[640px]" role="img" aria-label={$_('calendar.rainTitle')}>
      <defs>
        <linearGradient id="rain-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1B8A3D" stop-opacity="0.55" />
          <stop offset="1" stop-color="#DDE7D3" stop-opacity="0.15" />
        </linearGradient>
        <clipPath id="rain-reveal">
          <rect x="0" y="0" height={H} width={shown ? W : 0} style="transition: width 1.8s cubic-bezier(0.65, 0, 0.35, 1)" />
        </clipPath>
      </defs>

      <!-- selected month column -->
      <rect x={PAD.x + (month - 1) * step - step / 2} y="16" width={step} height={H - 28} rx="16" fill="#FDC500" fill-opacity="0.16" />

      <g clip-path="url(#rain-reveal)">
        <path d={area} fill="url(#rain-fill)" />
        <path d={line} stroke="#1B8A3D" stroke-width="3" fill="none" stroke-linecap="round" />
      </g>

      {#each pts as [x, y], i}
        {@const m = i + 1}
        {@const dry = SEASON_OF[m] === 'dry'}
        <g role="button" tabindex="0" aria-label="{monthName(m, $locale)} : {data[i]} mm" class="cursor-pointer"
          onclick={() => (month = m)} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (month = m)}>
          <rect x={x - step / 2} y="0" width={step} height={H} fill="transparent" />
          <circle cx={x} cy={y} r={month === m ? 7 : 4.5} fill={month === m ? '#0F2E1F' : '#FBF8F2'} stroke="#1B8A3D" stroke-width="2.5"
            style="opacity:{shown ? 1 : 0}; transition: opacity .4s ease {0.15 * i}s" />
          <text x={x} y={y - 16} text-anchor="middle" class="font-label" font-size="15" font-weight={month === m ? 700 : 500}
            fill={month === m ? '#0A2412' : 'rgba(10,36,18,.55)'} style="opacity:{shown ? 1 : 0}; transition: opacity .4s ease {0.15 * i}s">{data[i]}</text>
          <!-- sun (dry) or rain (wet) glyph -->
          <g transform="translate({x - 10},{H - 40})" opacity={month === m ? 1 : 0.55}>
            {#if dry}
              <circle cx="10" cy="10" r="5" fill="#FDC500" />
              {#each [0, 45, 90, 135, 180, 225, 270, 315] as a}
                <line x1="10" y1="1.5" x2="10" y2="3.5" stroke="#FDC500" stroke-width="1.6" stroke-linecap="round" transform="rotate({a} 10 10)" />
              {/each}
            {:else}
              <path d="M4.5 10.5a3.5 3.5 0 0 1 .6-6.9 4.6 4.6 0 0 1 8.7 1.2 2.9 2.9 0 0 1 .4 5.7Z" fill="#9AB4A2" />
              {#each [5, 9.5, 14] as dx}
                <line x1={dx} y1="13" x2={dx - 1.2} y2="17" stroke="#1B8A3D" stroke-width="1.6" stroke-linecap="round" />
              {/each}
            {/if}
          </g>
          <text x={x} y={H - 6} text-anchor="middle" class="font-label uppercase" font-size="13"
            fill={month === m ? '#0A2412' : 'rgba(10,36,18,.5)'} font-weight={month === m ? 700 : 500}>{monthName(m, $locale, 'short').slice(0, 3)}</text>
        </g>
      {/each}
    </svg>
  </div>
  <p class="px-5 pb-5 text-xs text-ink/50 md:px-8">{$_('calendar.rainNote')}</p>
</figure>
