<script>
  import SectionHead from './SectionHead.svelte';
  import { onMount } from 'svelte';
  import { _, locale } from 'svelte-i18n';
  import { getCalendar } from '$lib/content.js';
  import { cropsForMonth, currentMonth, monthName, phasesIn, PHASE_STYLE } from './calendar.js';
  import { reveal } from './reveal.js';
  import Germination from './Germination.svelte';

  // prerendered with the build month, then corrected in the visitor's browser
  let month = $state(currentMonth());
  onMount(() => (month = currentMonth()));

  const cal = $derived(getCalendar($locale));
  const now = $derived(cropsForMonth(cal.crops, month));
  const name = $derived(monthName(month, $locale));

  // empty month: point to the next month that has something to start
  const next = $derived.by(() => {
    for (let k = 1; k < 12; k++) {
      const m = ((month - 1 + k) % 12) + 1;
      const start = cropsForMonth(cal.crops, m).start;
      if (start.length) return { m, start };
    }
    return null;
  });
</script>

<section class="s-pad relative overflow-hidden bg-paper">
  <div class="container grid grid-cols-12 items-start gap-y-10 lg:gap-x-16">
    <div class="col-span-12 lg:col-span-5">
      <SectionHead
        stacked
        label="{$_('calendar.thisMonth')} · {name}"
        title={$_('calendar.teaserTitlePre') + $_('calendar.teaserTitleEm', { values: { month: String($locale).startsWith('en') ? name : name.toLowerCase() } })}
        intro={$_('calendar.subtitle')}
      >
        <a href="/calendrier" class="btn-primary">
          {$_('calendar.teaserCta')}<i class="ph-bold ph-arrow-right"></i>
        </a>
      </SectionHead>
      <Germination class="pt-10" />
    </div>

    <div class="col-span-12 grid gap-4 sm:grid-cols-2 lg:col-span-7" use:reveal={{ delay: 120 }}>
      {#each [{ key: 'toSow', list: now.start, icon: 'ph-plant', tone: 'bg-sage' }, { key: 'toHarvest', list: now.harvest, icon: 'ph-basket', tone: 'bg-claysoft' }] as col}
        <div class="rounded-[32px] {col.tone} p-6 md:p-7">
          <p class="flex items-center gap-2 font-display font-semibold text-xl">
            <i class="ph-bold {col.icon}"></i>{$_('calendar.' + col.key)}
          </p>
          {#if col.list.length}
            <ul class="flex flex-wrap gap-2 pt-5">
              {#each col.list as c}
                <li class="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold">
                  {#each phasesIn(c, month).filter((p) => (col.key === 'toHarvest') === (p === 'harvest')) as p}
                    <span class="size-2.5 rounded-full {PHASE_STYLE[p]}" title={$_('calendar.phases.' + p)}></span>
                  {/each}
                  {c.name}
                </li>
              {/each}
            </ul>
          {:else if col.key === 'toSow' && next}
            <p class="pt-5 font-serif text-[18px] italic text-ink/75">{$_('calendar.nextSow', { values: { month: String($locale).startsWith('en') ? monthName(next.m, $locale) : monthName(next.m, $locale).toLowerCase() } })}</p>
            <ul class="flex flex-wrap gap-2 pt-4">
              {#each next.start.slice(0, 8) as c}
                <li class="rounded-full bg-white/70 px-3 py-1.5 text-sm font-semibold text-ink/70">{c.name}</li>
              {/each}
            </ul>
          {:else}
            <p class="pt-5 text-sm text-ink/70">{$_('calendar.none')}</p>
          {/if}
        </div>
      {/each}
    </div>
  </div>
</section>
