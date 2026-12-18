<script>
  // Counts a figure up when it scrolls into view (after Magic UI « Number Ticker »).
  // Works on display strings such as « ≈ 10 000 » or « 9 500 ha »: only the number moves,
  // with the original thousands separator. SSR / no-JS / reduced motion show the final value.
  import { onMount } from 'svelte';

  /** @type {{ value: string, duration?: number, class?: string }} */
  let { value, duration = 1600, class: cls = '' } = $props();

  const m = $derived(String(value).match(/^(\D*?)(\d[\d\s  ]*\d|\d)(.*)$/s));
  const target = $derived(m ? Number(m[2].replace(/\D/g, '')) : 0);
  const sep = $derived(m?.[2].match(/[\s  ]/)?.[0] ?? '');
  const fmt = (/** @type {number} */ n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);

  let n = $state(-1); // -1: show the value as written
  /** @type {HTMLElement | undefined} */
  let el = $state();

  onMount(() => {
    if (!m || !el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < innerHeight * 0.9) return;
    n = 0;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (/** @type {number} */ t) => {
        const p = Math.min(1, (t - t0) / duration);
        n = Math.round(target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => (io.disconnect(), cancelAnimationFrame(raf));
  });
</script>

<span bind:this={el} class="tabular-nums {cls}"
  ><span class="sr-only">{value}</span><span aria-hidden="true">{#if m && n >= 0}{m[1]}{fmt(n)}{m[3]}{:else}{value}{/if}</span></span
>
