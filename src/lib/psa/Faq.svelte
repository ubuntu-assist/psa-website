<script>
  import SectionHead from './SectionHead.svelte';
  import { _, json } from 'svelte-i18n';
  import { reveal } from './reveal.js';

  const items = $derived(/** @type {{q:string,a:string}[]} */ ($json('faq.items')) || []);
  let open = $state(0);
  /** @param {number} i */
  const toggle = (i) => (open = open === i ? -1 : i);
</script>

<div class="container">
  <SectionHead label={$_('faq.kicker')} title={$_('faq.titlePre') + $_('faq.titleEm')} intro={$_('faq.subtitle')} />

  <ul class="mx-auto flex max-w-[880px] flex-col gap-3 pt-14">
    {#each items as item, i}
      <li class="card px-6 md:px-8" use:reveal={{ delay: i * 40 }}>
        <button
          class="group flex w-full items-start justify-between gap-6 py-6 text-left"
          onclick={() => toggle(i)}
          aria-expanded={open === i}
          aria-controls="faq-{i}"
        >
          <span class="flex gap-5">
            <span class="font-display font-semibold text-xl tracking-tight transition-colors group-hover:text-moss md:text-2xl">{item.q}</span>
          </span>
          <span
            class="flex size-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500 {open === i
 ? 'rotate-45 border-moss bg-moss text-white'
              : 'border-line'}"
          >
            <i class="ph-bold ph-plus"></i>
          </span>
        </button>
        <div id="faq-{i}" class="grid transition-[grid-template-rows] duration-500 {open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}">
          <div class="overflow-hidden">
            <p class="max-w-[600px] pb-7 text-mute">{item.a}</p>
          </div>
        </div>
      </li>
    {/each}
  </ul>

  <div class="mx-auto mt-3 flex max-w-[880px] flex-col items-start justify-between gap-5 rounded-[32px] bg-cgreen p-7 text-white sm:flex-row sm:items-center md:px-8" use:reveal>
    <div>
      <p class="t-h4">{$_('faq.boxTitle')}</p>
      <p class="pt-1 text-white/80">{$_('faq.boxText')}</p>
    </div>
    <a href="/contact" class="btn-sun shrink-0">{$_('faq.cta')}<i class="ph-bold ph-arrow-right"></i></a>
  </div>
</div>
