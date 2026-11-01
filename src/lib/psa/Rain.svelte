<script>
  // Light rain over an image, inspired by codrops/RainEffect (MIT). The original refracts
  // drops on glass with WebGL; this is a ~2 KB canvas drizzle instead: thin slanted streaks
  // plus a few drops sliding down the "glass". Desktop only, pauses off-screen, and off for
  // reduced motion — so phones on mobile data never pay for it.
  import { onMount } from 'svelte';
  import { reducedMotion } from './motion.js';

  /** @type {{ intensity?: number }} */
  let { intensity = 1 } = $props();
  /** @type {HTMLCanvasElement | undefined} */
  let canvas = $state();
  let on = $state(false);

  onMount(() => {
    if (!canvas || reducedMotion() || !matchMedia('(min-width: 992px)').matches) return;
    on = true;
    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
    const dpr = Math.min(2, devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0, visible = true;
    const resize = () => {
      const r = /** @type {HTMLCanvasElement} */ (canvas).getBoundingClientRect();
      w = r.width; h = r.height;
      /** @type {HTMLCanvasElement} */ (canvas).width = w * dpr;
      /** @type {HTMLCanvasElement} */ (canvas).height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const N = Math.round(90 * intensity);
    const streaks = Array.from({ length: N }, () => ({ x: Math.random() * w, y: Math.random() * h, l: 10 + Math.random() * 18, v: 9 + Math.random() * 9 }));
    const drops = Array.from({ length: 14 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 3, v: 0.2 + Math.random() * 1.4 }));
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const s of streaks) {
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.l * 0.18, s.y + s.l);
        s.y += s.v; s.x -= s.v * 0.18;
        if (s.y > h) { s.y = -s.l; s.x = Math.random() * (w + 40); }
      }
      ctx.stroke();
      for (const d of drops) {
        const g = ctx.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.3, 0, d.x, d.y, d.r);
        g.addColorStop(0, 'rgba(255,255,255,0.75)');
        g.addColorStop(1, 'rgba(255,255,255,0.08)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 0.8, d.r, 0, 0, Math.PI * 2); ctx.fill();
        d.y += d.v * (Math.random() < 0.08 ? 6 : 1);
        if (d.y > h + 6) { d.y = -6; d.x = Math.random() * w; }
      }
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
    io.observe(canvas);
    addEventListener('resize', resize);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', resize); };
  });
</script>

<canvas bind:this={canvas} class="pointer-events-none absolute inset-0 h-full w-full {on ? '' : 'hidden'}" aria-hidden="true"></canvas>
