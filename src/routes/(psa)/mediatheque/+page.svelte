<script>
  import { _, locale } from 'svelte-i18n';
  import PageHeader from '$lib/psa/PageHeader.svelte';
  import Seo from '$lib/psa/Seo.svelte';
  import { reveal } from '$lib/psa/reveal.js';
  import { LINKS } from '$lib/psa/data.js';
  import Slideshow from '$lib/psa/Slideshow.svelte';
  import { scrollProgress, reducedMotion } from '$lib/psa/motion.js';
  import { getMediatheque } from '$lib/content.js';

  const media = $derived(getMediatheque($locale));
  const docs = $derived(media.docs);
  const photos = $derived(media.photos);

  /** YouTube id from any watch / youtu.be / shorts / embed URL @param {string} url */
  const ytId = (url) => url?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1] || '';
  const videos = $derived((media.videos || []).map((v) => ({ ...v, id: ytId(v.url) })).filter((v) => v.id));
  // play on demand: thumbnail first, the YouTube player only loads after a click
  let playing = $state(/** @type {string | null} */ (null));

  const TABS = /** @type {const} */ (['docs', 'photos', 'videos']);
  const ICONS = { docs: 'ph-file-text', photos: 'ph-images', videos: 'ph-play-circle' };
  let tab = $state(/** @type {'docs' | 'photos' | 'videos'} */ ('docs'));

  // grid → full-screen slideshow (codrops/GridToSlider + ImageToGridTransition)
  let viewing = $state(/** @type {number | null} */ (null));
  let origin = $state(/** @type {HTMLElement | null} */ (null));
  /** @param {number} k @param {Event} e */
  const open = (k, e) => {
    origin = /** @type {HTMLElement} */ (e.currentTarget).querySelector('img');
    viewing = k;
  };

  // with 6+ photos, desktop shows 3 columns drifting in opposite directions (codrops/ColumnScroll)
  const columns = $derived(
    photos.length >= 6 ? [0, 1, 2].map((c) => photos.map((p, k) => ({ ...p, k })).filter((p) => p.k % 3 === c)) : []
  );
  let drift = $state(0);
  /** @type {HTMLElement | undefined} */
  let gallery = $state();
  $effect(() => {
    if (!gallery || !columns.length || reducedMotion() || !matchMedia('(min-width: 992px)').matches) return;
    return scrollProgress(gallery, { cb: (v) => (drift = v), start: 1, end: 0 }).destroy;
  });
</script>

<Seo title={$_('mediatheque.title')} description={$_('seo.mediatheque')} image="/og/mediatheque.jpg" />


<PageHeader
  kicker={$_('nav.mediatheque')}
  title={$_('mediatheque.title')}
  subtitle={$_('mediatheque.subtitle')}
  image="/assets/images/psa/stock/secteur-rural.jpg"
/>

<section class="pb-20 md:pb-28">
  <div class="sticky top-[78px] z-30 pt-3 md:top-[84px]">
    <div role="tablist" class="container flex w-fit gap-1 rounded-full border border-line bg-white/95 p-2 shadow-[0_8px_24px_-18px_rgba(26,26,26,.3)] backdrop-blur-xl">
      {#each TABS as t}
        <button
          role="tab"
          aria-selected={tab === t}
          onclick={() => (tab = t)}
          class="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors duration-300 {tab === t
 ? 'bg-ink text-white'
            : 'text-ink/60 hover:bg-cream hover:text-ink'} border border-line"
        >
          <i class="ph-bold {ICONS[t]}"></i>
          {$_('mediatheque.tabs.' + t)}
        </button>
      {/each}
    </div>
  </div>

  <div class="container pt-14" role="tabpanel">
    {#if tab === 'docs'}
      <ul class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {#each docs as d, i}
          <li use:reveal={{ delay: i * 80 }}>
            <a href={d.file} target="_blank" rel="noopener" class="group block">
              <div class="aspect-[4/3] overflow-hidden rounded-[24px] bg-cream p-5 border border-line">
                <img
                  src={d.file}
                  alt=""
                  loading="lazy"
                  class="h-full w-full rounded-[12px] object-cover object-top shadow-[0_20px_40px_-25px_rgba(10,36,18,0.5)] transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div class="flex items-start gap-4 pt-5">
                <span class="flex size-11 shrink-0 items-center justify-center rounded-full bg-sage text-lg text-forest"><i class="ph-bold ph-file-text"></i></span>
                <div class="flex-1">
                  <h3 class="t-h4 transition-colors group-hover:text-moss">{d.title}</h3>
                  <p class="pt-1 text-sm text-ink/60">{d.text}</p>
                </div>
                <i class="ph-bold ph-arrow-up-right pt-1 text-lg transition-transform"></i>
              </div>
            </a>
          </li>
        {/each}
      </ul>
    {:else if tab === 'photos'}
      {#snippet tile(/** @type {{image:string, caption:string}} */ ph, /** @type {number} */ k)}
        <button type="button" data-photo={k} onclick={(e) => open(k, e)} class="group block w-full text-left">
          <span class="block overflow-hidden rounded-[24px] bg-cream border border-line">
            <img src={ph.image} alt={ph.caption} loading="lazy" class="w-full transition-transform duration-700 group-hover:scale-[1.03]" />
          </span>
          <span class="flex items-center justify-between gap-3 pt-3 text-sm font-semibold text-ink/70">
            {ph.caption}<i class="ph-bold ph-arrows-out-simple"></i>
          </span>
        </button>
      {/snippet}
      {#if columns.length}
        <div bind:this={gallery} class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:overflow-hidden lg:py-16">
          {#each columns as col, c}
            <ul class="flex flex-col gap-6" style="translate: 0 {(c === 1 ? 1 : -1) * (drift - 0.5) * 140}px">
              {#each col as ph}<li>{@render tile(ph, ph.k)}</li>{/each}
            </ul>
          {/each}
        </div>
      {:else}
        <ul class="columns-1 gap-6 sm:columns-2 lg:columns-3">
          {#each photos as ph, k}
            <li class="mb-6 break-inside-avoid">{@render tile(ph, k)}</li>
          {/each}
        </ul>
      {/if}
    {:else}
      {#if videos.length}
        <ul class="grid gap-6 pb-10 md:grid-cols-2">
          {#each videos as v (v.id)}
            <li>
              <div class="relative aspect-video overflow-hidden rounded-[24px] bg-forest">
                {#if playing === v.id}
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/{v.id}?autoplay=1&rel=0"
                    title={v.title}
                    class="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                  ></iframe>
                {:else}
                  <button type="button" class="group absolute inset-0" onclick={() => (playing = v.id)} aria-label={v.title}>
                    <img src="https://i.ytimg.com/vi/{v.id}/hqdefault.jpg" alt="" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span class="absolute inset-0 flex items-center justify-center bg-forest/20">
                      <span class="flex size-16 items-center justify-center rounded-full bg-sun text-2xl text-ink transition-transform duration-500 group-hover:scale-110">
                        <i class="ph-fill ph-play"></i>
                      </span>
                    </span>
                  </button>
                {/if}
              </div>
              <p class="t-h4 pt-4">{v.title}</p>
            </li>
          {/each}
        </ul>
      {/if}
      <div class="grid items-center gap-10 overflow-hidden rounded-[32px] bg-cgreen p-8 text-white md:grid-cols-2 md:p-14">
        <div class="relative z-10">
          <h2 class="t-h2">{$_('mediatheque.videosTitle')}</h2>
          <p class="t-lead pt-5 !text-paper/70">{$_('mediatheque.videosText')}</p>
          <div class="flex flex-wrap gap-3 pt-8">
            <a href={LINKS.youtube} target="_blank" rel="noopener" class="btn-sun"><i class="ph-fill ph-youtube-logo text-lg"></i>{$_('mediatheque.youtubeCta')}</a>
            <a href={LINKS.tiktok} target="_blank" rel="noopener" class="btn-ghost-light"><i class="ph-fill ph-tiktok-logo text-lg"></i>{$_('mediatheque.tiktokCta')}</a>
          </div>
        </div>
        <a href={LINKS.youtube} target="_blank" rel="noopener" class="group relative z-10 block overflow-hidden rounded-[24px]" aria-label={$_('mediatheque.youtubeCta')}>
          <img src="/assets/images/psa/photos/prestations.jpg" alt="" class="aspect-video w-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-105" />
          <span class="absolute inset-0 flex items-center justify-center">
            <span class="flex size-20 items-center justify-center rounded-full bg-sun text-3xl text-ink transition-transform duration-500 group-hover:scale-110">
              <i class="ph-fill ph-play"></i>
            </span>
          </span>
        </a>
      </div>
    {/if}
  </div>
</section>

{#if viewing !== null}
  <Slideshow {photos} bind:index={viewing} {origin} onclose={() => (viewing = null)} />
{/if}
