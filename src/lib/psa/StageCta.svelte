<script>
  import { _ } from 'svelte-i18n';
  import { reveal } from './reveal.js';
</script>

<!-- stage / formation teaser: one pastel panel, quote on a white card (Tara style) -->
<section class="pb-16 md:pb-20">
  <div class="panel bg-sunsoft">
    <div class="container grid items-center gap-10 py-16 md:py-20 lg:grid-cols-12 lg:gap-12" use:reveal>
      <div class="lg:col-span-7">
        <p class="t-badge !px-4 !py-1.5">{$_('labels.stage')}</p>
        <h2 class="t-h2 pt-5 text-balance">{$_('stage.cta.titlePre')}{$_('stage.cta.titleEm')}</h2>
        <p class="t-sub pt-5">
          {$_('stage.cta.paraPre')}{$_('stage.cta.paraEm1')}{$_('stage.cta.paraMid')}{$_('stage.cta.paraEm2')}{$_('stage.cta.paraPost')}
        </p>
        <div class="flex flex-wrap gap-3 pt-9">
          <a href="/stage" class="btn-primary">{$_('stage.cta.button')}<i class="ph-bold ph-arrow-right"></i></a>
          <a href="/contact" class="btn-ghost">{$_('stage.cta.buttonSecondary')}</a>
        </div>
      </div>
      <figure class="rounded-[32px] bg-cgreen p-8 text-white lg:col-span-5 md:p-10">
        <i class="ph-fill ph-quotes text-3xl text-white/40" aria-hidden="true"></i>
        <blockquote class="pt-4 font-serif text-[22px] italic leading-[1.45] md:text-[24px]">{$_('stage.cta.quote')}</blockquote>
        <figcaption class="pt-8 text-[15px]">
          <b>{$_('stage.cta.quoteName')}</b> <span class="text-white/70">— {$_('stage.cta.quoteRole')}</span>
        </figcaption>
      </figure>
    </div>
  </div>
</section>
