<script>
  import { page } from '$app/stores';
  import { _ } from 'svelte-i18n';
  import Seo from '$lib/psa/Seo.svelte';
  import { glyph } from '$lib/psa/data.js';

  const missing = $derived($page.status === 404);
</script>

<Seo title={$_(missing ? 'notFound.title' : 'notFound.errorTitle')} noindex />

<section class="pt-16 md:pt-24">
  <div class="container">
    <p class="font-label text-sm text-ink/50">{$page.status}</p>
    <h1 class="t-h1 max-w-[900px] pt-4">{$_(missing ? 'notFound.title' : 'notFound.errorTitle')}</h1>
    <p class="t-lead max-w-[560px] pt-6">{$_(missing ? 'notFound.text' : 'notFound.errorText')}</p>
    <div class="flex flex-wrap gap-3 pt-10">
      <a href="/" class="btn-primary">{$_('notFound.home')}<span class="btn-ico"><i class="ph-bold ph-arrow-right"></i></span></a>
      <a href="/produits" class="btn-ghost">{$_('nav.produits')}</a>
    </div>
  </div>
  <img src={glyph('champ')} alt="" class="mt-12 w-full" />
</section>
