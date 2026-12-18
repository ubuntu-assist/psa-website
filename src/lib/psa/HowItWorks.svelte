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
  // big illustrated icons, after taramoney.com « As easy as sending a text »
  const ART = [
    { back: 'ph-chat-centered-text', front: 'ph-whatsapp-logo', blob: 'bg-sage', a: 'text-moss/30', b: 'text-moss' },
    { back: 'ph-clipboard-text', front: 'ph-plant', blob: 'bg-sunsoft', a: 'text-sun/60', b: 'text-cbrown' },
    { back: 'ph-circle', front: 'ph-check-fat', blob: 'bg-claysoft', a: 'text-clay/25', b: 'text-clay' }
  ];
</script>

<div class="panel bg-ink py-20 text-white md:py-28">
  <div class="container">
    <SectionHead dark label={$_('howitworks.kicker')} title={$_('howitworks.titlePre') + $_('howitworks.titleEm')} />

    <ol class="grid gap-x-4 gap-y-12 pt-20 md:grid-cols-3">
      {#each etapes as e, i}
        {@const art = ART[i % ART.length]}
        <li class="relative" use:reveal={{ delay: i * 120 }}>
          <!-- number tab sticking out of the card -->
          <span class="absolute -top-9 left-7 rounded-t-2xl bg-moss px-4 pb-3 pt-1.5 text-[22px] font-bold leading-none text-white">{String(i + 1).padStart(2, '0')}</span>
          <div class="relative flex h-full flex-col rounded-[32px] bg-white p-7 text-ink md:p-8">
            <span class="relative grid h-[120px] w-[150px] place-items-center" aria-hidden="true">
              <span class="absolute left-3 top-2 size-[100px] rounded-full {art.blob}"></span>
              <i class="ph-fill {art.back} absolute right-0 top-0 text-[88px] {art.a}"></i>
              <i class="ph-fill {art.front} relative -ml-6 mt-4 text-[76px] {art.b}"></i>
            </span>
            <h3 class="t-h3 pt-6">{e.titre}</h3>
            <p class="pt-3 text-mute">{e.texte}</p>
          </div>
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
