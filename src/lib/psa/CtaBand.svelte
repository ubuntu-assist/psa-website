<script>
  import { _ } from 'svelte-i18n';
  import { waContact } from './data.js';
  import { reveal } from './reveal.js';
</script>

<section class="pb-6 md:pb-8">
  <div class="panel bg-cgreen py-20 text-white md:py-28">
    <div class="container flex flex-col items-center text-center" use:reveal>
      <p class="t-badge !px-4 !py-1.5 is-dark">{$_('ctaBand.kicker')}</p>
      <h2 class="t-h2 max-w-[16ch] pt-5 text-balance">{$_('ctaBand.title')}</h2>
      <p class="t-sub max-w-[680px] pt-5 text-balance !text-white/85">{$_('ctaBand.para')}</p>
      <div class="flex flex-wrap justify-center gap-3 pt-9">
        <a href={waContact} target="_blank" rel="noopener" class="btn-sun">
          <i class="ph-fill ph-whatsapp-logo text-lg"></i>{$_('ctaBand.whatsapp')}
        </a>
        <a href="/contact" class="btn-ghost-light">{$_('ctaBand.contact')}<i class="ph-bold ph-arrow-right"></i></a>
      </div>
    </div>
  </div>
</section>
