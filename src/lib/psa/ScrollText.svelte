<script>
  // Scroll-scrubbed text, adapted from codrops/OnScrollTextHighlight + ScrollBlurTypography (MIT):
  // words go from faint to full ink as the paragraph moves up the screen, and key phrases
  // get a marker sweep in the brand yellow. Static (fully inked) without JS or with reduced motion.
  import { onMount } from 'svelte';
  import { scrollProgress, reducedMotion } from './motion.js';

  /** @type {{ text: string, highlights?: string[], tag?: string, class?: string, dark?: boolean }} */
  let { text, highlights = [], tag = 'p', class: cls = '', dark = false } = $props();

  // split into words, flagging the ones inside a highlight phrase
  const parts = $derived.by(() => {
    const words = text.split(/(\s+)/);
    const flags = new Array(words.length).fill(-1);
    const lower = text.toLowerCase();
    highlights.forEach((h, hi) => {
      const at = lower.indexOf(h.toLowerCase());
      if (at < 0) return;
      let pos = 0;
      words.forEach((w, i) => {
        if (pos + w.length > at && pos < at + h.length && w.trim()) flags[i] = hi;
        pos += w.length;
      });
    });
    // a space between two words of the same phrase belongs to the phrase (continuous marker)
    words.forEach((w, i) => {
      if (!w.trim() && i > 0 && flags[i - 1] >= 0 && flags[i - 1] === flags[i + 1]) flags[i] = flags[i - 1];
    });
    let k = 0;
    let last = 0;
    return words.map((w, i) => {
      const word = !!w.trim();
      if (word) last = k;
      return { w, word, space: !word && flags[i] < 0, mark: flags[i], idx: word ? k++ : last };
    });
  });
  const total = $derived(parts.filter((p) => p.word).length || 1);

  let p = $state(1); // 1 = fully revealed (SSR / no-JS / reduced motion)
  let live = $state(false);
  /** @type {HTMLElement | undefined} */
  let el = $state();

  onMount(() => {
    if (reducedMotion() || !el) return;
    live = true;
    // reveal runs while the block travels from 85% to 35% of the viewport height
    return scrollProgress(el, { cb: (v) => (p = v), start: 0.85, end: 0.35 }).destroy;
  });

  /** @param {number} i */
  const ink = (i) => (live ? Math.min(1, Math.max(0, p * (total + 4) - i) / 4) : 1);
</script>

<svelte:element this={tag} bind:this={el} class={cls}>
  {#each parts as part}
    {#if part.space}{part.w}{:else if part.mark >= 0}<mark
        class="bg-no-repeat text-inherit [box-decoration-break:clone] {dark ? 'text-ink' : ''}"
        style="background-image:linear-gradient(transparent 12%, {dark ? '#FDC500' : 'rgba(253,197,0,.55)'} 12%, {dark ? '#FDC500' : 'rgba(253,197,0,.55)'} 90%, transparent 90%);background-size:{ink(part.idx) * 100}% 100%;background-color:transparent;opacity:{0.18 + ink(part.idx) * 0.82}"
        >{part.w}</mark
      >{:else}<span style="opacity:{0.18 + ink(part.idx) * 0.82}">{part.w}</span>{/if}
  {/each}
</svelte:element>
