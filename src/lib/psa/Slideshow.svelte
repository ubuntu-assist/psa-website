<script>
  // Full-screen photo slideshow, after codrops/GridToSlider + ImageToGridTransition (MIT):
  // the clicked thumbnail flies from its place in the grid to full screen (FLIP), then you
  // swipe / use arrows / pick a thumbnail; closing flies it back. Native, no GSAP.
  import { onMount, tick } from 'svelte';
  import { _ } from 'svelte-i18n';
  import { reducedMotion } from './motion.js';

  /**
   * @type {{ photos: {image: string, caption: string}[], index: number,
   *   origin?: HTMLElement | null, onclose: () => void }}
   */
  let { photos, index = $bindable(0), origin = null, onclose } = $props();

  /** @type {HTMLImageElement | undefined} */
  let img = $state();
  /** @type {HTMLElement | undefined} */
  let dialog = $state();
  let closing = $state(false);
  const ph = $derived(photos[index]);

  /** FLIP from one rect to the image's current rect @param {DOMRect} from @param {boolean} [reverse] */
  const flip = (from, reverse = false) => {
    if (!img || reducedMotion()) return Promise.resolve();
    const to = img.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const s = from.width / to.width;
    const frames = [{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, borderRadius: '24px' }, { transform: 'none', borderRadius: '20px' }];
    return img.animate(reverse ? frames.reverse() : frames, { duration: 650, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', fill: 'forwards' }).finished;
  };

  onMount(async () => {
    await tick();
    dialog?.focus();
    if (origin) flip(origin.getBoundingClientRect());
  });

  const close = async () => {
    if (closing) return;
    closing = true;
    // fly back only to the thumbnail it came from (same photo)
    const thumb = /** @type {HTMLElement | null} */ (document.querySelector(`[data-photo="${index}"] img`));
    if (thumb) await flip(thumb.getBoundingClientRect(), true);
    onclose();
  };
  /** @param {number} d */
  const go = (d) => (index = (index + d + photos.length) % photos.length);

  // swipe
  let x0 = 0;
  /** @param {PointerEvent} e */
  const down = (e) => (x0 = e.clientX);
  /** @param {PointerEvent} e */
  const up = (e) => {
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  }}
/>

<div
  bind:this={dialog}
  tabindex="-1"
  class="fixed inset-0 z-[100] flex flex-col bg-forest/95 text-paper backdrop-blur outline-none transition-opacity duration-500 {closing ? 'bg-forest/0' : ''}"
  role="dialog"
  aria-modal="true"
  aria-label={ph.caption}
>
  <div class="flex items-center justify-between gap-4 px-4 py-4 sm:px-8 {closing ? 'opacity-0' : ''} transition-opacity">
    <p class="text-sm tabular-nums text-paper/60">{String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</p>
    <button class="flex size-12 items-center justify-center rounded-full bg-paper text-xl text-ink" aria-label={$_('common.close')} onclick={close}>
      <i class="ph-bold ph-x"></i>
    </button>
  </div>

  <div class="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onpointerdown={down} onpointerup={up} role="presentation">
    {#key index}
      <img bind:this={img} src={ph.image} alt={ph.caption} class="h-full w-auto max-w-full rounded-[24px] object-contain" draggable="false" />
    {/key}
    {#if photos.length > 1}
      <button class="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-paper/10 text-xl hover:bg-paper hover:text-ink sm:flex" aria-label="←" onclick={() => go(-1)}>
        <i class="ph-bold ph-arrow-left"></i>
      </button>
      <button class="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-paper/10 text-xl hover:bg-paper hover:text-ink sm:flex" aria-label="→" onclick={() => go(1)}>
        <i class="ph-bold ph-arrow-right"></i>
      </button>
    {/if}
  </div>

  <div class="px-4 pb-5 pt-4 sm:px-8 {closing ? 'opacity-0' : ''} transition-opacity">
    <p class="text-center font-display font-semibold text-lg">{ph.caption}</p>
    {#if photos.length > 1}
      <ul class="mx-auto mt-4 flex max-w-full justify-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {#each photos as p, k}
          <li class="shrink-0">
            <button onclick={() => (index = k)} aria-label={p.caption} aria-current={k === index}
              class="block overflow-hidden rounded-lg ring-2 transition {k === index ? 'ring-sun' : 'opacity-50 ring-transparent hover:opacity-100'}">
              <img src={p.image} alt="" class="h-12 w-16 object-cover" />
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>
