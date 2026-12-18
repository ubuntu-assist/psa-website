<script>
  import { _, json, locale } from 'svelte-i18n';
  import { superForm, defaults } from 'sveltekit-superforms';
  import { zod4 } from 'sveltekit-superforms/adapters';
  import { EMAIL, TEL_1, TEL_2, TEL_1_HREF, TEL_2_HREF, wa, LINKS } from './data.js';
  import { contactSchema as schema } from './schemas.js';
  import PhoneInput from './PhoneInput.svelte';
  import { burst } from './motion.js';
  import { toast } from './toast.svelte.js';

  /** @type {HTMLFormElement | undefined} */
  let formEl = $state();

  // idle → sending → sent | error  (emails go out through /api/contact → Resend)
  let status = $state(/** @type {'idle' | 'sending' | 'sent' | 'error'} */ ('idle'));
  let honeypot = $state('');

  const { form, errors, enhance, submitting } = superForm(defaults(zod4(schema)), {
    SPA: true,
    validators: zod4(schema),
    validationMethod: 'auto',
    resetForm: false,
    async onUpdate({ form }) {
      if (!form.valid) return;
      status = 'sending';
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ...form.data, lang: ($locale || 'fr').slice(0, 2), website: honeypot })
        });
        if (!res.ok) throw new Error(String(res.status));
        status = 'sent';
        toast($_('toast.sent'));
        burst(formEl?.querySelector('[type=submit]'));
        form.data = { ...form.data, message: '' };
      } catch {
        status = 'error';
        toast($_('toast.error'), 'error');
      }
    }
  });

  /** fallback when sending fails: same content, opened in the visitor's mail client */
  const mailto = $derived(
    `mailto:${EMAIL}?subject=${encodeURIComponent($_('contact.mailtoSubject', { values: { name: $form.nom || 'visitor' } }))}&body=` +
      encodeURIComponent(body($form))
  );

  /** @param {string} k */
  const list = (k) => /** @type {string[]} */ ($json(k) || []);

  /** @param {any} d */
  function body(d) {
    const rows = [
      [$_('contact.fSujet'), d.sujet],
      [$_('contact.fProfil'), d.profil],
      [$_('contact.fNom'), d.nom],
      [$_('contact.fEmail'), d.email],
      [$_('contact.fTel'), d.tel],
      [$_('contact.fVille'), d.ville],
      [$_('contact.fPref'), d.pref]
    ].filter(([, v]) => v);
    return rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${d.message}`;
  }

  function whatsappSend() {
    window.open(wa(body($form)), '_blank');
  }
</script>

<section class="s-pad">
  <div class="container grid grid-cols-12 gap-y-10 lg:gap-x-10 lg:gap-16">
    <!-- coordonnées -->
    <div class="col-span-12 lg:col-span-5">
      <ul class="flex flex-col gap-3 lg:sticky lg:top-28">
        <li class="rounded-[32px] bg-sage p-7">
          <span class="flex size-12 items-center justify-center rounded-[16px] bg-white text-2xl text-cgreen"><i class="ph-fill ph-map-pin"></i></span>
          <p class="pt-6 text-[15px] font-semibold text-cgreen">{$_('contact.locate')}</p>
          <p class="pt-1 font-display text-[24px] font-bold leading-tight">{$_('contact.locateText')}</p>
          <div class="flex flex-wrap gap-2 pt-5">
            <a href={LINKS.graines} target="_blank" rel="noopener" class="rounded-full bg-white px-4 py-2 text-[15px] font-semibold transition-colors hover:bg-cgreen hover:text-white">{$_('contact.seeGraines')} ↗</a>
            <a href={LINKS.plantes} target="_blank" rel="noopener" class="rounded-full bg-white px-4 py-2 text-[15px] font-semibold transition-colors hover:bg-cgreen hover:text-white">{$_('contact.seePlantes')} ↗</a>
          </div>
        </li>
        <li class="rounded-[32px] bg-sunsoft p-7">
          <span class="flex size-12 items-center justify-center rounded-[16px] bg-white text-2xl text-cbrown"><i class="ph-fill ph-phone"></i></span>
          <p class="pt-6 text-[15px] font-semibold text-cbrown">{$_('contact.phone')}</p>
          <a href={TEL_1_HREF} class="block pt-1 font-display text-[24px] font-bold leading-tight hover:underline">{TEL_1}</a>
          <a href={TEL_2_HREF} class="block font-display text-[24px] font-bold leading-tight hover:underline">{TEL_2}</a>
          <p class="pt-2 font-serif text-[17px] italic text-ink/70">{$_('contact.phoneText')}</p>
        </li>
        <li class="rounded-[32px] bg-claysoft p-7">
          <span class="flex size-12 items-center justify-center rounded-[16px] bg-white text-2xl text-clay"><i class="ph-fill ph-envelope-simple"></i></span>
          <p class="pt-6 text-[15px] font-semibold text-clay">{$_('contact.email')}</p>
          <a href="mailto:{EMAIL}" class="block break-all pt-1 font-display text-[24px] font-bold leading-tight hover:underline">{EMAIL}</a>
          <p class="pt-2 font-serif text-[17px] italic text-ink/70">{$_('contact.emailText')}</p>
        </li>
      </ul>
    </div>

    <!-- formulaire -->
    <div class="col-span-12 rounded-[32px] bg-cream p-6 sm:p-10 lg:col-span-7 lg:p-12 border border-line">
      <h2 class="t-h3 pb-8">{$_('contact.formTitle')}</h2>

      {#if status === 'sent'}
        <p class="mb-6 flex items-start gap-2 rounded-2xl bg-sage px-4 py-3 font-semibold text-forest" role="status">
          <i class="ph-fill ph-check-circle mt-0.5 text-lg"></i>{$_('contact.sent')}
        </p>
      {:else if status === 'error'}
        <p class="mb-6 rounded-2xl bg-claysoft px-4 py-3 font-semibold text-ink" role="alert">
          {$_('contact.error')}
          <a href={mailto} class="underline">{$_('contact.errorEmail')}</a> ·
          <button type="button" class="underline" onclick={whatsappSend}>WhatsApp</button>
        </p>
      {/if}

        <form bind:this={formEl} class="grid grid-cols-12 gap-4 font-medium sm:gap-6" method="POST" use:enhance>
          <!-- honeypot: invisible to people, filled by bots -->
          <div class="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
            <label>Website <input bind:value={honeypot} name="website" tabindex="-1" autocomplete="off" /></label>
          </div>
          <fieldset class="col-span-12">
            <legend class="pb-3 text-[15px] font-semibold">{$_('contact.fSujet')}</legend>
            <div class="flex flex-wrap gap-2">
              {#each list('contact.sujets') as o}
                <label class="cursor-pointer">
                  <input type="radio" name="sujet" value={o} bind:group={$form.sujet} class="peer sr-only" />
                  <span class="block rounded-full border border-line bg-white px-4 py-2 text-[15px] transition-colors hover:border-ink/30 peer-checked:border-cgreen peer-checked:bg-cgreen peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-moss/40">{o}</span>
                </label>
              {/each}
            </div>
          </fieldset>

          <div class="col-span-12 lg:col-span-6">
            <div class="fl" class:is-invalid={$errors.nom}>
              <input bind:value={$form.nom} id="c-nom" name="nom" type="text" autocomplete="name" placeholder=" " aria-invalid={!!$errors.nom} />
              <label for="c-nom">{$_('contact.fNom')}</label>
              <span class="fl-line"></span>
            </div>
            {#if $errors.nom}
              <p class="pt-1 text-sm text-clay">{$_($errors.nom[0])}</p>
            {/if}
          </div>

          <div class="col-span-12 lg:col-span-6">
            <div class="fl" class:is-invalid={$errors.email}>
              <input bind:value={$form.email} id="c-email" name="email" type="email" autocomplete="email" placeholder=" " aria-invalid={!!$errors.email} />
              <label for="c-email">{$_('contact.fEmail')}</label>
              <span class="fl-line"></span>
            </div>
            {#if $errors.email}
              <p class="pt-1 text-sm text-clay">{$_($errors.email[0])}</p>
            {/if}
          </div>

          <div class="col-span-12">
            <PhoneInput
              bind:value={$form.tel}
              name="tel"
              invalid={!!$errors.tel}
              placeholder={$_('contact.fTel')}
            />
            {#if $errors.tel}
              <p class="pt-1 text-sm text-clay">{$_($errors.tel[0])}</p>
            {/if}
          </div>

          <div class="col-span-12 lg:col-span-6">
            <label class="sr-only" for="c-profil">{$_('contact.fProfil')}</label>
            <div class="relative">
              <select id="c-profil" name="profil" bind:value={$form.profil}
                class="w-full appearance-none rounded-2xl border border-line bg-white px-4 py-4 pr-10 outline-none transition-colors focus:border-moss {$form.profil ? 'text-ink' : 'text-ink/50'}">
                <option value="">{$_('contact.fProfil')}</option>
                {#each list('contact.profils') as o}<option value={o} class="text-ink">{o}</option>{/each}
              </select>
              <i class="ph-bold ph-caret-down pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink/50"></i>
            </div>
          </div>

          <div class="col-span-12 lg:col-span-6">
            <div class="fl">
              <input bind:value={$form.ville} id="c-ville" name="ville" type="text" autocomplete="address-level2" placeholder=" " />
              <label for="c-ville">{$_('contact.fVille')}</label>
              <span class="fl-line"></span>
            </div>
          </div>

          <fieldset class="col-span-12">
            <legend class="pb-3 text-[15px] font-semibold">{$_('contact.fPref')}</legend>
            <div class="flex flex-wrap gap-2">
            {#each list('contact.prefs') as o, i}
              <label class="cursor-pointer">
                <input type="radio" name="pref" value={o} bind:group={$form.pref} class="peer sr-only" />
                <span class="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[15px] transition-colors hover:border-ink/30 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-moss/40">
                  <i class="ph-fill {['ph-whatsapp-logo', 'ph-phone', 'ph-envelope-simple'][i]}"></i>{o}
                </span>
              </label>
            {/each}
            </div>
          </fieldset>

          <div class="col-span-12">
            <div class="fl" class:is-invalid={$errors.message}>
              <textarea bind:value={$form.message} id="c-message" name="message"  placeholder=" " aria-invalid={!!$errors.message}></textarea>
              <label for="c-message">{$_('contact.fMessage')}</label>
              <span class="fl-line"></span>
            </div>
            {#if $errors.message}
              <p class="pt-1 text-sm text-clay">{$_($errors.message[0])}</p>
            {/if}
          </div>

          <div class="col-span-12 flex flex-wrap gap-3">
            <button type="submit" disabled={$submitting || status === 'sending'} class="btn-primary disabled:opacity-60">
              {status === 'sending' ? $_('contact.sending') : $_('contact.sendEmail')}<i class="ph-bold ph-paper-plane-tilt"></i>
            </button>
            <button type="button" onclick={whatsappSend} class="btn-ghost">
              <i class="ph-fill ph-whatsapp-logo text-lg text-[#25D366]"></i>
              {$_('contact.sendWhatsapp')}
            </button>
          </div>
        </form>
    </div>
  </div>
</section>
