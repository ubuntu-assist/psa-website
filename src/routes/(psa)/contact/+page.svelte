<script>
  import { _ } from 'svelte-i18n';
  import PageHeader from '$lib/psa/PageHeader.svelte';
  import ContactSection from '$lib/psa/ContactSection.svelte';
  import ScanSection from '$lib/psa/ScanSection.svelte';
  import QuickQuote from '$lib/psa/QuickQuote.svelte';
  import Faq from '$lib/psa/Faq.svelte';
  import Seo from '$lib/psa/Seo.svelte';
</script>

<Seo title={$_('contactPage.title')} description={$_('seo.contact')} image="/og/contact.jpg" />

<PageHeader
  kicker={$_('contact.formTitle')}
  title={$_('contactPage.title')}
  subtitle={$_('contactPage.subtitle')}
  image="/assets/images/psa/photos/hero-farmer-1200.jpg"
/>

<!-- devis express (phrase à compléter) -->
<section class="pt-20 md:pt-28">
  <div class="container"><QuickQuote /></div>
</section>

<ContactSection />

<ScanSection />

<!-- FAQ -->
<section class="s-pad">
  <Faq />
</section>
