<script>
  import SectionHead from '$lib/psa/SectionHead.svelte';
  import { _, locale } from 'svelte-i18n';
  import BlogHero from '$lib/psa/BlogHero.svelte';
  import PostCard from '$lib/psa/PostCard.svelte';
  import Seo from '$lib/psa/Seo.svelte';
  import { reveal } from '$lib/psa/reveal.js';
  import { waSante, SITE_URL, BUSINESS } from '$lib/psa/data.js';
  import CommentsSection from '$lib/psa/CommentsSection.svelte';
  import { getPosts, formatDate, lang } from '$lib/content.js';
  import { api } from '$lib/psa/comments.js';
  import { onMount } from 'svelte';

  let { data } = $props();

  let views = $state(/** @type {number | null} */ (null));
  let commentCount = $state(0);
  // one view per browser per day (cookie set by the endpoint; bots ignored)
  onMount(async () => {
    const r = await api(`/api/blog/${data.slug}/view`, { method: 'POST' });
    if (r.ok && typeof r.views === 'number') views = r.views;
  });

  const all = $derived(getPosts($locale));
  const post = $derived(all.find((p) => p.slug === data.slug));
  const others = $derived(all.filter((p) => p.slug !== data.slug).slice(0, 3));
  const html = $derived(data.body[lang($locale)] || data.body.fr);
  const minutes = $derived(Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 200)));
  const abs = (/** @type {string} */ u) => (/^https?:/.test(u) ? u : SITE_URL + u);
  const article = $derived(
    post && {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      image: abs(post.image),
      datePublished: post.date,
      inLanguage: String($locale || 'fr').slice(0, 2),
      mainEntityOfPage: SITE_URL + '/blog/' + post.slug,
      author: { '@type': 'Organization', name: BUSINESS.name, url: SITE_URL },
      publisher: { '@id': SITE_URL + '/#business' }
    }
  );
</script>

{#if post}
  <Seo
    title={post.title}
    description={post.excerpt}
    image={post.image}
    imageAlt={post.title}
    type="article"
    published={post.date}
    jsonld={article}
  />
{/if}

{#if post}
  <BlogHero title={post.title} crumb={post.category} subtitle={formatDate(post.date, $locale)} />

  <article class="pb-20 md:pb-28">
    <div class="container grid grid-cols-12 gap-y-10 lg:gap-x-10 pt-16">
      <aside class="col-span-12 lg:col-span-3">
        <div class="flex flex-col gap-4 text-sm lg:sticky lg:top-32">
          <img src={post.image} alt="" class="w-full rounded-[24px]" />
          <p><span class="block text-sm font-bold text-ink/50">{$_('blogPost.tag')}</span><span class="font-semibold text-moss">{post.category}</span></p>
          <dl class="flex flex-col gap-2.5 border-y border-line py-4 text-[15px]">
            <div class="flex items-center gap-2.5">
              <dt class="sr-only">{$_('blogPost.published')}</dt>
              <i class="ph-bold ph-calendar-blank text-lg text-ink/40"></i>
              <dd class="font-semibold"><time datetime={post.date}>{formatDate(post.date, $locale)}</time></dd>
            </div>
            <div class="flex items-center gap-2.5">
              <i class="ph-bold ph-clock text-lg text-ink/40"></i>
              <dd>{$_('blogPost.readTime', { values: { min: minutes } })}</dd>
            </div>
            {#if views !== null}
              <div class="flex items-center gap-2.5">
                <i class="ph-bold ph-eye text-lg text-ink/40"></i>
                <dd class="tabular-nums">{$_('blogPost.views', { values: { count: views } })}</dd>
              </div>
            {/if}
            <div class="flex items-center gap-2.5">
              <i class="ph-bold ph-chat-circle-text text-lg text-ink/40"></i>
              <dd><a href="#commentaires" class="font-semibold text-moss hover:underline">{$_('blogPost.commentsLink', { values: { count: commentCount } })}</a></dd>
            </div>
          </dl>
          <a href={waSante} target="_blank" rel="noopener" class="btn-primary self-start !px-5 !py-3">
            <i class="ph-fill ph-whatsapp-logo"></i>{$_('blogPost.ask')}
          </a>
        </div>
      </aside>

      <div class="col-span-12 lg:col-span-7 lg:col-start-5">
        <p class="font-display font-semibold text-[26px] leading-[1.35] tracking-tight md:text-[30px]">{post.excerpt}</p>
        <div class="prose-psa">{@html html}</div>

        <div class="mt-20">
          <CommentsSection slug={data.slug} enabled={data.body.commentsEnabled} bind:count={commentCount} bind:views />
        </div>
      </div>
    </div>
  </article>

  <section class="s-pad">
    <div class="container">
      <SectionHead label={$_('labels.journal')} title={$_('common.readAlso')} />
      <div class="grid gap-10 pt-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {#each others as p, i}
          <div use:reveal={{ delay: i * 90 }}><PostCard post={p} /></div>
        {/each}
      </div>
    </div>
  </section>
{/if}
