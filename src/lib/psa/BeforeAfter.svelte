<script>
  // Before / after comparison, after codrops' image comparison sliders: drag the handle
  // (or use the arrow keys — it is a real range input) to wipe between the two photos.
  import { _ } from 'svelte-i18n';

  /** @type {{ before: string, after: string, caption?: string, alt?: string }} */
  let { before, after, caption = '', alt = '' } = $props();
  let pos = $state(50);
</script>

<figure>
  <div class="relative aspect-[4/3] select-none overflow-hidden rounded-[24px] bg-cream border border-line">
    <img src={after} alt="{alt} — {$_('results.after')}" loading="lazy" class="absolute inset-0 h-full w-full object-cover" draggable="false" />
    <img
      src={before}
      alt="{alt} — {$_('results.before')}"
      loading="lazy"
      class="absolute inset-0 h-full w-full object-cover"
      style="clip-path: inset(0 {100 - pos}% 0 0)"
      draggable="false"
    />
    <span class="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1 text-sm font-bold backdrop-blur">{$_('results.before')}</span>
    <span class="absolute right-4 top-4 rounded-full bg-sun px-3 py-1 text-sm font-bold">{$_('results.after')}</span>

    <!-- handle -->
    <span class="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-paper" style="left:{pos}%" aria-hidden="true">
      <span class="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0.5 rounded-full bg-paper text-forest shadow-lg">
        <i class="ph-bold ph-caret-left"></i><i class="ph-bold ph-caret-right"></i>
      </span>
    </span>
    <input
      type="range"
      min="0"
      max="100"
      step="0.5"
      bind:value={pos}
      aria-label={$_('results.slider')}
      class="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
    />
  </div>
  {#if caption}<figcaption class="pt-4 text-sm text-ink/65">{caption}</figcaption>{/if}
</figure>
