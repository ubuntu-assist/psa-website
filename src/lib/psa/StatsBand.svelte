<script>
  // « Depuis 2014 » + chiffres-clés — after taramoney.com « Tarifs »: a white rounded
  // container holding saturated colour cards with a giant number, and a note line below.
  import { _, json } from 'svelte-i18n';
  import { reveal } from './reveal.js';
  import CountUp from './CountUp.svelte';
  import SectionHead from './SectionHead.svelte';

  const items = $derived(/** @type {{value:string,label:string}[]} */ ($json('stats.items')) || []);

  // same order in FR / EN: emplois, hectares, stagiaires, clients, variétés
  const ICONS = ['ph-briefcase', 'ph-tree-evergreen', 'ph-student', 'ph-users-three', 'ph-plant'];
  const BG = ['bg-cbrown', 'bg-cgreen', 'bg-cblue', 'bg-ink', 'bg-cnavy'];

  /** « ≈ 9 500 ha » → { pre: '≈', num: '9 500', unit: 'ha' } @param {string} v */
  function split(v) {
    const m = String(v).match(/^\s*([^\d]*?)\s*([\d][\d\s.,  ]*)\s*(.*)$/);
    return m ? { pre: m[1], num: m[2].trim(), unit: m[3] } : { pre: '', num: v, unit: '' };
  }
</script>

<section class="s-pad">
  <div class="px-2 md:px-4">
    <div class="mx-auto max-w-[1400px] rounded-[36px] border border-line bg-white px-4 py-14 sm:px-6 md:py-20 lg:px-10">
      <SectionHead label={$_('labels.resultats')} title={$_('stats.since') + ' ' + $_('stats.year')} intro={$_('stats.sinceText')} />

      <ul class="grid grid-cols-2 gap-3 pt-12 md:grid-cols-3 md:gap-4 xl:grid-cols-5">
        {#each items as s, i}
          {@const v = split(s.value)}
          <li
            class="flex min-h-[210px] flex-col rounded-[24px] p-4 text-white sm:rounded-[28px] sm:p-5 md:min-h-[290px] md:p-6 {BG[i % BG.length]} {i === items.length - 1 && items.length % 2 ? 'max-xl:col-span-2' : ''}"
            use:reveal={{ delay: i * 80 }}
          >
            <span class="grid size-12 place-items-center rounded-full bg-white text-[22px] text-ink md:size-14 md:text-[26px]">
              <i class="ph-fill {ICONS[i % ICONS.length]}"></i>
            </span>
            <span class="block pt-4 text-[16px] font-semibold leading-snug sm:pt-5 md:text-[19px]">{s.label}</span>
            <span class="mt-auto flex flex-wrap items-baseline gap-x-1 whitespace-nowrap pt-6 font-display font-bold leading-none">
              {#if v.pre}<span class="text-[20px] text-white/70 sm:text-[26px] md:text-[30px]">{v.pre}</span>{/if}
              <span class="text-[32px] tracking-tight min-[400px]:text-[36px] sm:text-[52px] xl:text-[42px] min-[1400px]:text-[48px] 2xl:text-[54px]"><CountUp value={v.num} /></span>
              {#if v.unit}<span class="text-[18px] sm:text-[22px] md:text-[26px]">{v.unit}</span>{/if}
            </span>
          </li>
        {/each}
      </ul>

      <p class="mx-auto mt-8 flex max-w-[640px] items-start gap-3 rounded-[22px] border border-line bg-paper px-5 py-4 text-left text-[15px] text-ink/70" use:reveal>
        <span class="grid size-9 shrink-0 place-items-center rounded-full bg-sage text-lg text-moss"><i class="ph-fill ph-map-pin"></i></span>
        <span><b class="block text-ink">{$_('footer.minader')} · Dschang</b>{$_('stats.since')} {$_('stats.year')} {$_('stats.sinceText')}</span>
      </p>
    </div>
  </div>
</section>
