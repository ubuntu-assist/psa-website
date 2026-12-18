<script>
  // Section opener (after taramoney.com): a white pill badge — small green « PSA » pill +
  // label — then a large heading and an italic serif subtitle. Centred by default;
  // `stacked` aligns it left for headers that sit in a half-width column.
  import { reveal } from './reveal.js';

  /** @type {{ label?: string, title: string, intro?: string, dark?: boolean, stacked?: boolean, tag?: string, class?: string, children?: import('svelte').Snippet }} */
  let { label = '', title, intro = '', dark = false, stacked = false, tag = 'h2', class: cls = '', children } = $props();
</script>

<header class="flex flex-col {stacked ? 'items-start text-left' : 'mx-auto max-w-[960px] items-center text-center'} {cls}" use:reveal>
  {#if label}
    <p class="t-badge !px-4 !py-1.5 {dark ? 'is-dark' : ''}">{label}</p>
  {/if}
  <svelte:element this={tag} class="t-h2 pt-5 text-balance {dark ? 'text-white' : ''}">{title}</svelte:element>
  {#if intro}
    <p class="t-sub max-w-[760px] pt-4 text-balance {dark ? '!text-white/85' : ''}">{intro}</p>
  {/if}
  {#if children}
    <div class="flex flex-wrap gap-3 pt-8 {stacked ? '' : 'justify-center'}">{@render children()}</div>
  {/if}
</header>
