<script>
  import SectionHead from './SectionHead.svelte';
  import { _, json } from 'svelte-i18n';
  import { reveal } from './reveal.js';
  import { demarcheIcons } from './data.js';

  const etapes = $derived(/** @type {{titre:string,texte:string}[]} */ ($json('howitworks.etapes')) || []);
  const cards = $derived(
    /** @type {{titre:string,texte:string}[]} */ ($json('demarcheCards') || []).map((t, i) => ({ icon: demarcheIcons[i], ...t }))
  );
  const tints = ['bg-sage text-cgreen', 'bg-sunsoft text-cbrown', 'bg-claysoft text-clay'];
</script>

<div class="panel bg-ink py-20 text-white md:py-28">
  <div class="container">
    <SectionHead dark label={$_('howitworks.kicker')} title={$_('howitworks.titlePre') + $_('howitworks.titleEm')} />

    <ol class="grid gap-4 pt-14 md:grid-cols-3">
      {#each etapes as e, i}
        <li class="flex flex-col rounded-[32px] bg-white p-7 text-ink" use:reveal={{ delay: i * 120 }}>
          <span class="w-fit rounded-full bg-moss px-3 py-1 text-[15px] font-bold text-white">{String(i + 1).padStart(2, '0')}</span>
          <h3 class="t-h3 pt-10">{e.titre}</h3>
          <p class="pt-3 text-mute">{e.texte}</p>
        </li>
      {/each}
    </ol>

    <ul class="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each cards as d, i}
        <li class="flex items-start gap-4 rounded-[24px] p-6 {tints[i % tints.length]}" use:reveal={{ delay: i * 80 }}>
          <i class="ph-fill {d.icon} pt-0.5 text-2xl"></i>
          <span>
            <span class="block font-bold text-ink">{d.titre}</span>
            <span class="block pt-1 text-[15px] text-ink/70">{d.texte}</span>
          </span>
        </li>
      {/each}
    </ul>
  </div>
</div>
