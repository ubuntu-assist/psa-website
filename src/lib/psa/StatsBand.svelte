<script>
  import { _, json } from 'svelte-i18n';
  import { reveal } from './reveal.js';
  import CountUp from './CountUp.svelte';
  import SectionHead from './SectionHead.svelte';

  const items = $derived(/** @type {{value:string,label:string}[]} */ ($json('stats.items')) || []);
</script>

<!-- « Depuis 2014 » + chiffres-clés -->
<section class="s-pad">
  <div class="container">
    <SectionHead label={$_('labels.resultats')} title={$_('stats.since') + ' ' + $_('stats.year')} intro={$_('stats.sinceText')} />

    <ul class="grid grid-cols-2 gap-4 pt-14 md:grid-cols-3 lg:grid-cols-5">
      {#each items as s, i}
        <li
          class="card flex min-h-[180px] flex-col justify-between p-6 md:min-h-[210px] {i === items.length - 1 && items.length % 2 ? 'max-md:col-span-2' : ''}"
          use:reveal={{ delay: i * 80 }}
        >
          <p class="t-display whitespace-nowrap text-[36px] md:text-[44px] lg:text-[36px] xl:text-[44px]"><CountUp value={s.value} /></p>
          <p class="pt-6 font-serif text-[18px] italic text-mute">{s.label}</p>
        </li>
      {/each}
    </ul>
  </div>
</section>
