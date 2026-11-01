<script>
  import { _, locale } from 'svelte-i18n';
  import BlogHero from '$lib/psa/BlogHero.svelte';
  import Seo from '$lib/psa/Seo.svelte';
  import { reveal } from '$lib/psa/reveal.js';
  import { hoverImage } from '$lib/psa/motion.js';
  import { getPosts, formatDate } from '$lib/content.js';

  const posts = $derived(getPosts($locale));
</script>

<Seo title={$_('blogPage.title')} description={$_('seo.blog')} image="/og/blog.jpg" />

<BlogHero title={$_('blogPage.title')} subtitle={$_('blogPage.subtitle')} image="/assets/images/psa/stock/catalogue-agri.jpg" />

<section class="s-pad">
  <div class="container">
    {#if posts[0]}
      <a href="/blog/{posts[0].slug}" class="group grid items-center gap-8 lg:grid-cols-2 lg:gap-16" use:reveal>
        <div class="overflow-hidden rounded-[32px]">
          <img src={posts[0].image} alt="" class="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        </div>
        <div>
          <p class="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-ink/50">
            <span class="text-moss">{posts[0].category}</span>·<time datetime={posts[0].date}>{formatDate(posts[0].date, $locale)}</time>
          </p>
          <h2 class="t-h2 pt-5 transition-colors group-hover:text-moss">{posts[0].title}</h2>
          <p class="t-lead pt-5">{posts[0].excerpt}</p>
          <span class="btn-primary mt-8">{$_('common.readArticle')}<span class="btn-ico"><i class="ph-bold ph-arrow-right"></i></span></span>
        </div>
      </a>
    {/if}

    <!-- editorial list; on desktop the post photo follows the cursor (codrops/ImageRevealHover) -->
    <ul class="mt-20 border-t border-ink/10">
      {#each posts.slice(1) as post, i}
        <li class="border-b border-ink/10" use:reveal={{ delay: i * 90 }}>
          <a
            href="/blog/{post.slug}"
            use:hoverImage={{ src: post.image }}
            class="group grid grid-cols-[88px_1fr] items-center gap-x-5 gap-y-2 py-7 md:grid-cols-[160px_1fr_auto] md:gap-x-10 lg:py-10"
          >
            <img src={post.image} alt="" loading="lazy" class="row-span-2 aspect-square w-full rounded-2xl object-cover md:hidden" />
            <p class="font-label text-xs uppercase tracking-[0.12em] text-ink/50">
              <time datetime={post.date}>{formatDate(post.date, $locale)}</time>
              <span class="block pt-1 text-moss">{post.category}</span>
            </p>
            <h2 class="t-h3 transition-[color,translate] duration-500 group-hover:text-moss md:group-hover:translate-x-3">{post.title}</h2>
            <span
              class="hidden size-12 items-center justify-center rounded-full border border-ink/15 transition-all duration-500 group-hover:-rotate-45 group-hover:border-forest group-hover:bg-forest group-hover:text-paper md:flex"
            >
              <i class="ph-bold ph-arrow-right"></i>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  </div>
</section>
