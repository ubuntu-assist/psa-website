<script>
  import { fly, fade } from 'svelte/transition';
  import { toasts } from './toast.svelte.js';

  const ICON = { success: 'ph-check-circle', error: 'ph-warning-circle', info: 'ph-info' };
</script>

<!-- polite live region: screen readers announce each toast -->
<div class="pointer-events-none fixed bottom-24 left-4 z-[250] flex flex-col gap-2 sm:bottom-8 sm:left-8" role="status" aria-live="polite">
  {#each toasts as t (t.id)}
    <div
      in:fly={{ y: 24, duration: 450 }}
      out:fade={{ duration: 200 }}
      class="pointer-events-auto flex max-w-[340px] items-start gap-3 rounded-2xl px-4 py-3 text-sm font-semibold shadow-[0_20px_40px_-20px_rgba(10,36,18,.6)] {t.kind ===
      'error'
        ? 'bg-clay text-paper'
        : 'bg-forest text-paper'}"
    >
      <i class="ph-fill {ICON[t.kind]} mt-0.5 text-lg {t.kind === 'error' ? '' : 'text-sun'}"></i>
      <span>{t.text}</span>
    </div>
  {/each}
</div>
