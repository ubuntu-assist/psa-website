// Interaction helpers, adapted from Codrops demos (MIT) and rewritten natively for
// Svelte (no GSAP), so pages stay light on mobile data. Every effect is skipped when
// the visitor asks for reduced motion.
//   magnetic  ← codrops/MagneticButtons
//   burst     ← codrops/ParticleEffectsButtons (seeds & leaves instead of dots)
//   scrollProgress — shared engine for the scroll-scrubbed effects

export const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;

const lerp = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ t) => a + (b - a) * t;

/**
 * Calls `cb(p)` with the element's progress through the viewport, 0 when its top meets
 * `start` (fraction of viewport height from the top) to 1 when its bottom meets `end`.
 * Only runs while the element is near the screen.
 * @param {HTMLElement} node
 * @param {{ cb: (p: number) => void, start?: number, end?: number }} opts
 */
export function scrollProgress(node, { cb, start = 1, end = 0 }) {
  let raf = 0;
  let visible = false;
  const tick = () => {
    raf = 0;
    const r = node.getBoundingClientRect();
    const vh = innerHeight;
    const from = vh * start; // top reaches this line → 0
    const to = vh * end - r.height; // bottom reaches this line → 1
    cb(Math.min(1, Math.max(0, (from - r.top) / (from - to))));
  };
  const onScroll = () => visible && !raf && (raf = requestAnimationFrame(tick));
  const io = new IntersectionObserver(([e]) => ((visible = e.isIntersecting), onScroll()), { rootMargin: '20% 0px' });
  io.observe(node);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  tick();
  return {
    destroy() {
      io.disconnect();
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    }
  };
}

/**
 * Magnetic button: the element drifts toward the pointer when it comes near, its label
 * counter-drifts slightly (depth), and both ease back on leave. Desktop pointers only.
 * @param {HTMLElement} node
 * @param {{ strength?: number }} [opts]
 */
export function magnetic(node, { strength = 0.3 } = {}) {
  if (reducedMotion() || !finePointer()) return;
  const cur = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let raf = 0;
  let near = false;
  const loop = () => {
    cur.x = lerp(cur.x, target.x, 0.15);
    cur.y = lerp(cur.y, target.y, 0.15);
    node.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
    node.style.setProperty('--mx', `${(-cur.x * 0.35).toFixed(2)}px`);
    node.style.setProperty('--my', `${(-cur.y * 0.35).toFixed(2)}px`);
    raf = Math.abs(cur.x - target.x) + Math.abs(cur.y - target.y) > 0.05 || near ? requestAnimationFrame(loop) : 0;
  };
  /** @param {PointerEvent} e */
  const onMove = (e) => {
    const r = node.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9;
    target.x = near ? dx * strength : 0;
    target.y = near ? dy * strength : 0;
    if (!raf) raf = requestAnimationFrame(loop);
  };
  addEventListener('pointermove', onMove, { passive: true });
  return {
    destroy() {
      removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
      node.style.transform = '';
    }
  };
}

const SEEDS = [
  // leaf
  '<svg viewBox="0 0 12 12" width="12" height="12"><path d="M1 11C1 5 5 1 11 1 11 7 7 11 1 11Z" fill="currentColor"/></svg>',
  // seed
  '<svg viewBox="0 0 10 10" width="8" height="8"><ellipse cx="5" cy="5" rx="3" ry="4.6" fill="currentColor"/></svg>',
  // sprout
  '<svg viewBox="0 0 12 12" width="11" height="11"><path d="M6 11V6M6 6C6 3 4 2 1.5 2 1.5 5 3.5 6 6 6Zm0 0c0-2.5 2-4 4.5-4 0 3-2 4-4.5 4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
];
const COLORS = ['#1B8A3D', '#FDC500', '#2FA84F', '#C4552D', '#0F2E1F'];

/**
 * Bursts little seeds, leaves and sprouts out of an element (success feedback).
 * @param {Element | null | undefined} el
 * @param {number} [count]
 */
export function burst(el, count = 16) {
  if (!el || reducedMotion()) return;
  const r = el.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:0;height:0;pointer-events:none;z-index:200`;
  document.body.appendChild(layer);
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.innerHTML = SEEDS[i % SEEDS.length];
    p.style.cssText = `position:absolute;left:0;top:0;color:${COLORS[i % COLORS.length]};display:block`;
    layer.appendChild(p);
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 50 + Math.random() * Math.max(60, r.width * 0.6);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist * 0.75 - 20;
    const rot = (Math.random() - 0.5) * 540;
    p.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0.4) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(${x}px - 50%), calc(${y}px - 50%)) scale(1) rotate(${rot}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(${x * 1.1}px - 50%), calc(${y + 60}px - 50%)) scale(0.8) rotate(${rot * 1.3}deg)`, opacity: 0 }
      ],
      { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'forwards' }
    );
  }
  setTimeout(() => layer.remove(), 1500);
}
