<script>
  // Contour lines of the West Cameroon highlands, after codrops/GradientTopographyAnimation (MIT):
  // concentric organic rings around a few "summits", drawn as smooth SVG paths that drift
  // very slowly. Deterministic (seeded), so server and client render identical markup.
  /** @type {{ color?: string, opacity?: number, seed?: number, peaks?: number, rings?: number, class?: string, animate?: boolean }} */
  let { color = 'currentColor', opacity = 0.18, seed = 7, peaks = 3, rings = 9, class: cls = '', animate = true } = $props();

  const W = 1200;
  const H = 700;

  /** tiny seeded PRNG (mulberry32) @param {number} a */
  const rng = (a) => () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /** closed Catmull-Rom spline through points → cubic Bézier path @param {[number, number][]} pts */
  const smooth = (pts) => {
    const n = pts.length;
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  };

  const paths = $derived.by(() => {
    const r = rng(seed);
    const out = [];
    for (let k = 0; k < peaks; k++) {
      const cx = W * (0.12 + r() * 0.76);
      const cy = H * (0.15 + r() * 0.7);
      const maxR = 160 + r() * 260;
      // per-summit "terrain" harmonics: shared by all its rings so they nest like real contours
      const harm = [2, 3, 5].map((j) => ({ j, a: 0.05 + r() * 0.12, ph: r() * Math.PI * 2 }));
      for (let ringI = 1; ringI <= rings; ringI++) {
        const R = (maxR * ringI) / rings;
        const pts = /** @type {[number, number][]} */ ([]);
        for (let s = 0; s < 18; s++) {
          const th = (s / 18) * Math.PI * 2;
          const wob = harm.reduce((acc, h) => acc + h.a * Math.sin(h.j * th + h.ph + ringI * 0.12), 0);
          const rr = R * (1 + wob);
          pts.push([cx + Math.cos(th) * rr * 1.25, cy + Math.sin(th) * rr * 0.8]);
        }
        out.push({ d: smooth(pts), w: ringI === rings ? 1.6 : 1, k });
      }
    }
    return out;
  });
</script>

<svg
  class="pointer-events-none {cls}"
  viewBox="0 0 {W} {H}"
  preserveAspectRatio="xMidYMid slice"
  fill="none"
  aria-hidden="true"
>
  {#each Array.from({ length: peaks }, (_, k) => k) as k}
    <g class={animate ? 'topo-drift' : ''} style="animation-delay:{-k * 13}s; transform-origin:{50 + (k - 1) * 20}% 50%">
      {#each paths.filter((p) => p.k === k) as p}
        <path d={p.d} stroke={color} stroke-width={p.w} stroke-opacity={opacity} vector-effect="non-scaling-stroke" />
      {/each}
    </g>
  {/each}
</svg>
