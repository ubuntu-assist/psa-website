<script>
  import { _, locale } from 'svelte-i18n';
  import { formatDate } from '$lib/content.js';
  /** @type {{ post: import('$lib/content.js').Post, showExcerpt?: boolean, feature?: boolean }} */
  let { post, showExcerpt = false, feature = false } = $props();
</script>

<article class="group h-full">
  <a href="/blog/{post.slug}" class="flex h-full flex-col rounded-[32px] border border-line bg-white p-3 transition-transform duration-500 hover:-translate-y-1">
    <div class="overflow-hidden rounded-[24px] bg-paper">
      <img
        src={post.image}
        alt=""
        loading="lazy"
        class="w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] {feature ? 'aspect-[16/10]' : 'aspect-[4/3]'}"
      />
    </div>
    <div class="flex flex-1 flex-col px-3 pb-3">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 pt-5 text-sm font-semibold text-mute">
        <span class="rounded-full bg-sage px-2.5 py-0.5 text-cgreen">{post.category}</span>
        <time datetime={post.date}>{formatDate(post.date, $locale)}</time>
      </div>
      <h3 class="pt-3 font-display font-bold tracking-tight {feature ? 'text-3xl md:text-4xl' : 'text-[22px]'}" style="line-height:1.2">
        {post.title}
      </h3>
      {#if showExcerpt && post.excerpt}
        <p class="pt-3 text-mute">{post.excerpt}</p>
      {/if}
      <span class="mt-auto flex items-center gap-2 pt-5 text-[15px] font-semibold">
        {$_('common.readArticle')}
        <span class="flex size-8 items-center justify-center rounded-full bg-ink text-white transition-transform duration-500 group-hover:translate-x-1"><i class="ph-bold ph-arrow-right text-sm"></i></span>
      </span>
    </div>
  </a>
</article>
