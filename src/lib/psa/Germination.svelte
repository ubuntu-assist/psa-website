<script>
  // The calendar's four phases drawn as one plant growing: doubles as the phase legend.
  import { _ } from 'svelte-i18n';
  import { PHASES, PHASE_STYLE } from './calendar.js';
  import { glyph } from './data.js';

  /** @type {{ class?: string }} */
  let { class: cls = '' } = $props();
</script>

<figure class="max-w-[760px] {cls}">
  <img src={glyph('germination')} alt="" class="w-full" loading="lazy" />
  <figcaption class="grid grid-cols-4 gap-1 pt-3 text-center text-xs font-semibold sm:text-sm">
    {#each PHASES as p}
      <span class="flex flex-col items-center gap-1.5">
        <span class="size-2.5 rounded-full {PHASE_STYLE[p]}"></span>{$_('calendar.phases.' + p)}
      </span>
    {/each}
  </figcaption>
</figure>
