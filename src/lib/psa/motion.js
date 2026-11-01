// Interaction helpers, adapted from Codrops demos (MIT) and rewritten natively for
// Svelte (no GSAP), so pages stay light on mobile data. Every effect is skipped when
// the visitor asks for reduced motion.
//   magnetic  ← codrops/MagneticButtons
//   burst     ← codrops/ParticleEffectsButtons (seeds & leaves instead of dots)
//   hoverImage ← codrops/ImageRevealHover (cursor-following preview on lists)
//   clipReveal ← codrops on-scroll image reveals (arch / curtain masks)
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

// one floating preview shared by every `hoverImage` element on the page
/** @type {{ show: (src: string, contain: boolean, x: number, y: number, owner: object) => void, move: (x: number, y: number) => void, hide: (owner: object) => void } | null} */
let floater = null;
const W = 240;
const H = 300;
const getFloater = () => {
  if (floater) return floater;
  const el = document.createElement('div');
  el.className = 'hover-img';
  el.setAttribute('aria-hidden', 'true');
  const img = document.createElement('img');
  img.alt = '';
  el.append(img);
  document.body.append(el);
  const pos = { x: 0, y: 0 };
  const cur = { x: 0, y: 0 };
  /** @type {object | null} */
  let owner = null;
  let raf = 0;
  const loop = () => {
    cur.x = lerp(cur.x, pos.x, 0.14);
    cur.y = lerp(cur.y, pos.y, 0.14);
    // sits below-right of the cursor, kept on screen; tilts with the lag
    const x = Math.min(cur.x + 28, innerWidth - W - 16);
    const y = Math.min(cur.y + 28, innerHeight - H - 16);
    const tilt = Math.max(-8, Math.min(8, (pos.x - cur.x) * 0.06));
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    raf = owner || Math.abs(pos.x - cur.x) + Math.abs(pos.y - cur.y) > 0.5 ? requestAnimationFrame(loop) : 0;
  };
  floater = {
    show(src, contain, x, y, o) {
      if (!owner) Object.assign(cur, { x, y });
      Object.assign(pos, { x, y });
      owner = o;
      img.src = src;
      el.classList.toggle('is-contain', contain);
      el.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(loop);
    },
    move(x, y) {
      Object.assign(pos, { x, y });
    },
    hide(o) {
      if (owner !== o) return;
      owner = null;
      el.classList.remove('is-on');
    }
  };
  return floater;
};

/**
 * Shows a photo that follows the cursor while hovering the element (desktop only).
 * @param {HTMLElement} node
 * @param {{ src?: string, contain?: boolean }} opts — `contain` for product packshots
 */
export function hoverImage(node, opts) {
  if (reducedMotion() || !finePointer()) return;
  let o = opts;
  const me = {};
  /** @param {PointerEvent} e */
  const enter = (e) => o.src && innerWidth >= 992 && getFloater().show(o.src, !!o.contain, e.clientX, e.clientY, me);
  /** @param {PointerEvent} e */
  const move = (e) => floater?.move(e.clientX, e.clientY);
  const leave = () => floater?.hide(me);
  node.addEventListener('pointerenter', enter);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerleave', leave);
  node.addEventListener('click', leave);
  return {
    /** @param {{ src?: string, contain?: boolean }} next */
    update: (next) => (o = next),
    destroy() {
      leave();
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
      node.removeEventListener('click', leave);
    }
  };
}

/**
 * Uncovers the element with a mask the first time it scrolls into view: `arch` rises
 * from the bottom with a rounded top (the arch motif of the page headers), `curtain`
 * wipes from the left. A photo inside settles from a slight zoom. Like `reveal`, elements
 * already on screen at mount are left alone.
 * @param {HTMLElement} node
 * @param {{ shape?: 'arch' | 'curtain', delay?: number }} [opts]
 */
export function clipReveal(node, { shape = 'arch', delay = 0 } = {}) {
  if (typeof IntersectionObserver === 'undefined' || reducedMotion()) return;
  if (node.getBoundingClientRect().top < innerHeight * 0.9) return;
  node.classList.add('clip-reveal', 'clip-' + shape);
  if (delay) node.style.setProperty('--clip-delay', delay + 'ms');
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      node.classList.add('is-in');
      io.disconnect();
    },
    { threshold: 0.15 }
  );
  // watch the parent: a fully clipped element has no visible area, so it would never intersect
  io.observe(node.parentElement || node);
  return { destroy: () => io.disconnect() };
}
