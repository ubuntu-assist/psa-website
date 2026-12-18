// Server-only email system (Resend). Never imported by browser code.
// Configuration lives in environment variables — see .env.example.
//
// Design rules (email-client reality, not web reality):
// - single 600px column, table layout, inline styles → Gmail / Outlook / Apple Mail
// - live text everywhere, web-safe fallbacks (Georgia for display, Helvetica/Arial for body)
// - one primary button per email, bulletproof (table cell + VML for Outlook desktop)
// - hidden preheader for the inbox preview line
// - explicit dark-mode palette (prefers-color-scheme + Outlook [data-ogsc]) and a logo
//   that sits on its own light disc so it survives any background
import { Resend } from 'resend';
import { env } from '$env/dynamic/private';
import { TEL_1, TEL_2, EMAIL as PSA_EMAIL, NIU, RC, LINKS } from '$lib/psa/data.js';

const DEFAULT_TO = 'contact@groupe-psa.tech';

/** Resolved configuration; `null` client when no API key is set. */
export function config() {
  return {
    client: env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null,
    // groupe-psa.tech must be verified in Resend (Domains) for this sender to work
    from: env.RESEND_FROM || "Pépinière Semences d'Avenir <contact@groupe-psa.tech>",
    to: (env.RESEND_TO || DEFAULT_TO)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    segmentId: env.RESEND_SEGMENT_ID || '',
    // public site URL, used for the logo and links inside emails
    site: (env.SITE_URL || '').replace(/\/$/, '')
  };
}

/* ───────────────────────── helpers ───────────────────────── */

/** @param {unknown} v */
export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] || c
  );
/** free text: escaped, line breaks kept */
const para = (/** @type {unknown} */ v) => esc(v).replace(/\n/g, '<br>');

/** @param {unknown} l */
export const lang = (l) => (l === 'en' ? 'en' : 'fr');

/** short human reference, e.g. CAND-7K2Q9 */
export const ref = (/** @type {string} */ prefix) =>
  `${prefix}-${Date.now().toString(36).slice(-5).toUpperCase()}`;

/** @param {'fr'|'en'} l */
const stamp = (l) =>
  new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : 'fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Africa/Douala'
  }).format(new Date());

/** wa.me link for a phone number in any format */
const waLink = (/** @type {string} */ phone, /** @type {string} */ text = '') =>
  `https://wa.me/${String(phone).replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

// palette (mirrors the site's Tara-inspired tokens)
const C = {
  frame: '#EDEAE4', // outside the sheet
  paper: '#FAF9F7',
  white: '#FFFFFF',
  ink: '#1A1A1A',
  muted: '#6B6B6B',
  line: '#EAEAEA',
  moss: '#1B8A3D',
  green: '#1B5E20',
  sage: '#EAF5EC',
  sun: '#FDC500',
  sunsoft: '#FFF3C4',
  claysoft: '#FBE7DE',
  clay: '#C4552D',
  blush: '#FCF1EC',
  blue: '#0D47A1',
  brown: '#4C1400'
};
// same type as the site: Figtree for text and titles, Georgia italic for accents
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Figtree, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const sp = (/** @type {number} */ h) => `<div style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</div>`;

/* ───────────────────────── building blocks ───────────────────────── */

/** section label: a small outlined pill, like the site's badges */
const label = (/** @type {string} */ t) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px;border-collapse:separate"><tr><td class="pill" style="border:1px solid ${C.line};background:${C.white};border-radius:999px;padding:5px 14px;font-family:${SANS};font-weight:600;font-size:13px;line-height:16px;color:${C.ink}">${esc(t)}</td></tr></table>`;

/**
 * Bulletproof button (VML for Outlook desktop, table cell elsewhere).
 * @param {{ href: string, text: string, variant?: 'primary'|'ghost'|'blue' }} b
 */
export function button({ href, text, variant = 'primary' }) {
  const bg = variant === 'primary' ? C.green : variant === 'blue' ? C.blue : C.white;
  const fg = variant === 'ghost' ? C.ink : C.white;
  const border = variant === 'ghost' ? `border:1.5px solid ${C.line};` : '';
  const w = Math.max(150, Math.round(text.length * 8.2 + 56));
  return `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${esc(href)}" style="height:48px;v-text-anchor:middle;width:${w}px" arcsize="50%" ${variant === 'ghost' ? `strokecolor="${C.line}"` : 'stroke="f"'} fillcolor="${bg}"><w:anchorlock/><center style="color:${fg};font-family:Arial,sans-serif;font-size:15px;font-weight:bold">${esc(text)}</center></v:roundrect><![endif]--><!--[if !mso]><!-- --><table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table;margin:4px 6px 4px 0"><tr><td class="btn-${variant}" style="border-radius:999px;background:${bg}"><a href="${esc(href)}" style="display:inline-block;padding:${variant === 'ghost' ? '12.5px 22.5px' : '14px 24px'};${border}font-family:${SANS};font-size:15px;font-weight:700;line-height:20px;color:${fg};text-decoration:none;border-radius:999px">${esc(text)}&nbsp;&nbsp;→</a></td></tr></table><!--<![endif]-->`;
}

/** buttons grouped in a white pill, like the site's CTA cluster @param {string[]} btns */
export const buttons = (btns) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td class="card" style="background:${C.white};border:1px solid ${C.line};border-radius:32px;padding:6px 2px 6px 8px">${btns.join('')}</td></tr></table>`;

/** key/value details card. @param {[string, unknown][]} rows */
export function details(rows) {
  const tr = rows
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(
      ([k, v], i) =>
        `<tr><td class="t-muted" style="padding:13px 0;${i ? `border-top:1px solid ${C.line};` : ''}width:38%;vertical-align:top;font-family:${SANS};font-size:14px;line-height:20px;color:${C.muted}">${esc(k)}</td><td class="t-ink" style="padding:13px 0;${i ? `border-top:1px solid ${C.line};` : ''}vertical-align:top;font-family:${SANS};font-weight:600;font-size:15px;line-height:22px;color:${C.ink};word-break:break-word">${para(v)}</td></tr>`
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="card" style="border-collapse:separate;background:${C.white};border:1px solid ${C.line};border-radius:22px"><tr><td style="padding:6px 22px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${tr}</table></td></tr></table>`;
}

/** quoted free text (message, motivation…) — a pastel tile with Georgia italic */
export function quote(/** @type {string} */ title, /** @type {unknown} */ text) {
  if (!text || !String(text).trim()) return '';
  return `${sp(28)}${label(title)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td class="quote" style="background:${C.sunsoft};border-radius:22px;padding:20px 24px;font-family:${SERIF};font-style:italic;font-size:17px;line-height:27px;color:${C.ink}">${para(text)}</td></tr></table>`;
}

/**
 * « next steps » — black panel with white cards and green number tabs
 * (after the « As easy as sending a text » block). Items may contain trusted HTML.
 * @param {string} title @param {string[]} list
 */
export function steps(title, list) {
  const rows = list
    .map(
      (s, i) =>
        `<tr><td style="padding:${i ? 22 : 18}px 0 0">
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-left:18px"><tr><td style="background:${C.moss};border-radius:10px 10px 0 0;padding:4px 12px 3px;font-family:${SANS};font-weight:700;font-size:14px;line-height:18px;color:${C.white}">${String(i + 1).padStart(2, '0')}</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td class="card t-ink" style="background:${C.white};border-radius:18px;padding:16px 20px;font-family:${SANS};font-size:15px;line-height:23px;color:${C.ink}">${s}</td></tr></table>
</td></tr>`
    )
    .join('');
  return `${sp(30)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td class="dark" style="background:${C.ink};border-radius:26px;padding:24px 20px 24px">
<p style="margin:0;font-family:${SANS};font-weight:700;font-size:19px;line-height:24px;color:${C.white}">${esc(title)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
</td></tr></table>`;
}

/* ───────────────────────── layout ───────────────────────── */

const t = {
  fr: {
    tagline: "Pensons et semons l'avenir.",
    address: 'Carrefour des semences, Dschang — Ouest-Cameroun',
    follow: 'Suivez-nous',
    phone: 'Téléphone',
    where: 'Nous situer',
    proof: ['Certifié MINADER', 'Agriculture biologique', 'Depuis 2014'],
    cards: ['WhatsApp', 'Boutique en ligne', 'Facebook']
  },
  en: {
    tagline: "Let's think and sow the future.",
    address: 'Carrefour des semences, Dschang — West Cameroon',
    follow: 'Follow us',
    phone: 'Phone',
    where: 'Find us',
    proof: ['MINADER certified', 'Organic farming', 'Since 2014'],
    cards: ['WhatsApp', 'Online shop', 'Facebook']
  }
};

/**
 * Full email document.
 * @param {{
 *   lang: 'fr'|'en', site: string, preheader: string, kicker: string,
 *   title: string, titleEm?: string, intro?: string, body: string,
 *   reason: string, proof?: boolean
 * }} p
 */
export function layout(p) {
  const L = t[p.lang];
  const logo = p.site ? `${p.site}/assets/images/psa/email/logo.png` : '';
  const home = p.site || LINKS.boutique;
  const socials = [
    ['Facebook', LINKS.facebook],
    ['YouTube', LINKS.youtube],
    ['TikTok', LINKS.tiktok],
    ['LinkedIn', LINKS.linkedin]
  ]
    .map(([n, u]) => `<a href="${esc(u)}" class="t-ink" style="color:${C.ink};text-decoration:underline">${n}</a>`)
    .join('&nbsp;&nbsp;·&nbsp;&nbsp;');
  const tints = [
    [C.sage, C.moss],
    [C.sunsoft, C.brown],
    [C.claysoft, C.clay]
  ];
  const proof = (p.proof ?? true)
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0;border-top:1px solid ${C.line}" class="line"><tr><td style="padding-top:16px">${L.proof
        .map(
          (x, i) =>
            `<span style="display:inline-block;margin:0 16px 8px 0;white-space:nowrap;font-family:${SERIF};font-style:italic;font-size:15px;line-height:22px;color:${C.muted}" class="t-muted"><span style="display:inline-block;width:22px;height:22px;line-height:22px;border-radius:11px;background:${tints[i][0]};color:${tints[i][1]};text-align:center;font-family:${SANS};font-style:normal;font-weight:700;font-size:12px;vertical-align:middle;margin-right:6px">✓</span>${esc(x)}</span>`
        )
        .join('')}</td></tr></table>`
    : '';
  const card = (/** @type {string} */ bg, /** @type {string} */ fg, /** @type {string} */ href, /** @type {string} */ text, /** @type {string} */ cls) =>
    `<td class="stack" width="33%" style="padding:0 4px 8px;vertical-align:top"><a href="${esc(href)}" class="chan ${cls}" style="display:block;height:72px;background:${bg};border-radius:18px;padding:16px 16px 14px;font-family:${SANS};font-weight:700;font-size:15px;line-height:20px;color:${fg};text-decoration:none">${esc(text)}<br><span style="font-size:20px;line-height:28px">→</span></a></td>`;

  return `<!doctype html>
<html lang="${p.lang}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(p.title)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
  body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
  table{border-collapse:collapse}
  img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic}
  a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}
  @media (max-width:620px){
    .px{padding-left:22px!important;padding-right:22px!important}
    .h1{font-size:34px!important;line-height:38px!important}
    .stack{display:block!important;width:100%!important;box-sizing:border-box}
    .hide-sm{display:none!important}
    .chan{height:auto!important;padding:14px 16px!important}
  }
  @media (prefers-color-scheme:dark){
    .bg{background:#111!important}
    .sheet{background:#1A1A1A!important;border-color:#2A2A2A!important}
    .card,.pill{background:#232323!important;border-color:#333!important}
    .t-ink,.h1,.pill{color:#F4F2EE!important}
    .t-muted{color:#A9A9A9!important}
    .quote{background:#3A3315!important;color:#F4F2EE!important}
    .dark{background:#000!important}
    .foot{background:#241C19!important}
    .line{border-color:#333!important}
    .chan-ink{background:#333!important}
    .btn-ghost{background:transparent!important}
    .btn-ghost a{color:#F4F2EE!important;border-color:#444!important}
  }
  [data-ogsc] .t-ink,[data-ogsc] .h1{color:#F4F2EE!important}
  [data-ogsc] .t-muted{color:#A9A9A9!important}
</style>
</head>
<body class="bg" style="margin:0;padding:0;background:${C.frame}">
<!-- preheader (inbox preview line) -->
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.frame};opacity:0">${esc(p.preheader)}${'&#847;&zwnj;&nbsp;'.repeat(60)}</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="bg" style="background:${C.frame}">
<tr><td align="center" style="padding:24px 10px 36px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-collapse:separate">

  <!-- sheet: the inset paper frame -->
  <tr><td class="sheet" style="background:${C.paper};border:1px solid #E4E1DB;border-radius:32px">

    <!-- brand bar -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="px" style="padding:26px 40px 0">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="vertical-align:middle">
          <a href="${esc(home)}" style="text-decoration:none">
            ${logo ? `<img src="${logo}" width="40" height="40" alt="PSA" style="display:inline-block;vertical-align:middle;width:40px;height:40px;border-radius:20px;background:${C.white}">` : ''}
            <span class="t-ink" style="display:inline-block;vertical-align:middle;white-space:nowrap;padding-left:${logo ? 10 : 0}px;font-family:${SANS};font-weight:700;font-size:16px;line-height:20px;color:${C.ink}">Pépinière Semences d'Avenir</span>
          </a>
        </td>
        <td align="right" class="hide-sm" style="vertical-align:middle">
          <span class="pill" style="display:inline-block;border:1px solid ${C.line};background:${C.white};border-radius:999px;padding:5px 12px;font-family:${SANS};font-weight:600;font-size:12px;color:${C.ink}">Dschang · CM</span>
        </td>
      </tr></table>
    </td></tr></table>

    <!-- head: PSA pill, headline, intro, proof marks -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td class="px" style="padding:34px 40px 6px">
        <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td class="pill" style="border:1px solid ${C.line};background:${C.white};border-radius:999px;padding:4px 14px 4px 4px;font-family:${SANS};font-weight:600;font-size:13px;line-height:18px;color:${C.ink}"><span style="display:inline-block;background:${C.moss};color:${C.white};border-radius:999px;padding:3px 10px;margin-right:8px;font-weight:700;font-size:12px">PSA</span>${esc(p.kicker)}</td></tr></table>
        <h1 class="h1" style="margin:20px 0 0;font-family:${SANS};font-weight:800;font-size:42px;line-height:46px;letter-spacing:-1.2px;color:${C.ink}">${esc(p.title)}${p.titleEm ? ` <em style="font-family:${SERIF};font-weight:400;font-style:italic;letter-spacing:-0.5px;color:${C.moss}">${esc(p.titleEm)}</em>` : ''}</h1>
        ${p.intro ? `<p class="t-muted" style="margin:16px 0 0;font-family:${SANS};font-size:17px;line-height:27px;color:${C.muted}">${p.intro}</p>` : ''}
        ${proof}
      </td></tr>
      <tr><td class="px" style="padding:4px 40px 40px">${p.body}</td></tr>
    </table>

    <!-- footer (after taramoney.com: blush, contacts, channel cards) -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td class="foot px" style="background:${C.blush};border-radius:0 0 31px 31px;padding:30px 36px 28px">
      <p class="t-ink" style="margin:0;font-family:${SERIF};font-style:italic;font-size:22px;line-height:28px;color:${C.green}">${esc(L.tagline)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px"><tr>
        <td class="stack" style="vertical-align:top;padding:0 12px 12px 0;font-family:${SANS};font-size:13px;line-height:19px;color:${C.muted}"><span class="t-muted">Email</span><br><a href="mailto:${PSA_EMAIL}" class="t-ink" style="font-weight:700;font-size:14px;color:${C.ink};text-decoration:none;white-space:nowrap">${PSA_EMAIL}</a></td>
        <td class="stack" style="vertical-align:top;padding:0 0 12px;font-family:${SANS};font-size:13px;line-height:19px;color:${C.muted}"><span class="t-muted">${esc(L.phone)}</span><br><a href="tel:${TEL_1.replace(/\s/g, '')}" class="t-ink" style="font-weight:700;font-size:14px;color:${C.ink};text-decoration:none;white-space:nowrap">${TEL_1}</a> · <a href="tel:${TEL_2.replace(/\s/g, '')}" class="t-ink" style="font-weight:700;font-size:14px;color:${C.ink};text-decoration:none;white-space:nowrap">${TEL_2}</a></td>
      </tr><tr>
        <td colspan="2" style="vertical-align:top;padding:0 0 12px;font-family:${SANS};font-size:13px;line-height:19px;color:${C.muted}"><span class="t-muted">${esc(L.where)}</span><br><a href="${esc(LINKS.graines)}" class="t-ink" style="font-weight:700;font-size:14px;color:${C.ink};text-decoration:none">${esc(L.address)}</a></td>
      </tr></table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:10px -4px 0;border-collapse:separate"><tr>
        ${card(C.green, C.white, LINKS.whatsapp, L.cards[0], '')}
        ${card(C.ink, C.white, LINKS.boutique, L.cards[1], 'chan-ink')}
        ${card('#1877F2', C.white, LINKS.facebook, L.cards[2], '')}
      </tr></table>
      <p class="t-muted" style="margin:14px 0 0;font-family:${SANS};font-size:13px;line-height:20px;color:${C.muted}">${esc(L.follow)} — ${socials}</p>
    </td></tr></table>

  </td></tr>

  <tr><td>
    <p class="t-muted" style="margin:16px 10px 0;font-family:${SANS};font-size:12px;line-height:18px;color:${C.muted};text-align:center">
      ${esc(p.reason)}<br>NIU ${NIU} · ${RC}
    </p>
  </td></tr>

</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}

/* ───────────────────────── emails ───────────────────────── */

const copy = {
  fr: {
    contact: {
      subject: 'Bien reçu — merci pour votre message',
      preheader: 'Notre équipe vous répond sous 48 h. Pour aller plus vite, écrivez-nous sur WhatsApp.',
      kicker: 'Message reçu',
      title: 'Merci,',
      intro: 'Votre message est bien arrivé à la pépinière. Voici ce qui se passe maintenant :',
      steps: [
        "Un membre de l'équipe lit votre message aujourd'hui ou demain.",
        'Nous vous répondons par email ou téléphone <b>sous 48&nbsp;h</b> (du lundi au samedi).',
        'Besoin urgent ? Écrivez-nous directement sur WhatsApp.'
      ],
      stepsTitle: 'Et maintenant ?',
      yours: 'Votre message',
      cta: 'Écrire sur WhatsApp',
      cta2: 'Voir le catalogue',
      reason: "Vous recevez cet email car vous nous avez écrit via le formulaire de contact du site."
    },
    stage: {
      subject: (/** @type {string} */ r) => `Candidature reçue · ${r}`,
      preheader: 'Votre candidature de stage est entre de bonnes mains. Voici les prochaines étapes.',
      kicker: 'Candidature reçue',
      title: 'Bienvenue,',
      intro: "Merci de vouloir apprendre le métier à nos côtés. Votre candidature de stage est bien enregistrée.",
      stepsTitle: 'Les prochaines étapes',
      steps: [
        'Notre responsable formations étudie votre dossier.',
        'Nous vous contactons pour un court échange (téléphone ou WhatsApp).',
        "Si tout concorde, nous fixons ensemble les dates de votre stage au Carrefour des semences."
      ],
      summary: 'Récapitulatif',
      ref: 'Référence',
      domaine: 'Domaine souhaité',
      periode: 'Période',
      cv: 'CV',
      cta: 'Une question ? WhatsApp',
      reason: "Vous recevez cet email car vous avez candidaté à un stage via notre site."
    },
    news: {
      subject: "Bienvenue dans la communauté Semences d'Avenir",
      preheader: 'Conseils de saison, nouveautés de la pépinière et offres de formation — directement dans votre boîte.',
      kicker: 'Newsletter',
      title: 'Bienvenue dans',
      titleEm: 'la communauté.',
      intro:
        "Merci de nous rejoindre ! Quelques fois par saison, vous recevrez ce que nous avons de plus utile :",
      stepsTitle: 'Ce que vous recevrez',
      steps: [
        '<b>Conseils de saison</b> — semis, repiquage, fertilisation : les bons gestes au bon moment.',
        '<b>Nouveautés de la pépinière</b> — nouvelles variétés, plants disponibles, arrivages.',
        '<b>Formations & stages</b> — les prochaines sessions, en avant-première.'
      ],
      cta: 'Découvrir nos produits',
      reason:
        "Vous recevez cet email car vous vous êtes inscrit(e) à la newsletter. Pour vous désinscrire, répondez simplement « STOP »."
    }
  },
  en: {
    contact: {
      subject: 'Received — thank you for your message',
      preheader: 'Our team will reply within 48 hours. For a faster answer, message us on WhatsApp.',
      kicker: 'Message received',
      title: 'Thank you,',
      intro: 'Your message has reached the nursery. Here is what happens next:',
      steps: [
        'A member of the team reads your message today or tomorrow.',
        'We reply by email or phone <b>within 48&nbsp;hours</b> (Monday to Saturday).',
        'Something urgent? Message us directly on WhatsApp.'
      ],
      stepsTitle: 'What happens next',
      yours: 'Your message',
      cta: 'Message us on WhatsApp',
      cta2: 'Browse the catalogue',
      reason: 'You are receiving this email because you wrote to us through the contact form on our website.'
    },
    stage: {
      subject: (/** @type {string} */ r) => `Application received · ${r}`,
      preheader: 'Your internship application is in good hands. Here are the next steps.',
      kicker: 'Application received',
      title: 'Welcome,',
      intro: 'Thank you for wanting to learn the trade alongside us. Your internship application has been registered.',
      stepsTitle: 'Next steps',
      steps: [
        'Our training manager reviews your application.',
        'We contact you for a short conversation (phone or WhatsApp).',
        'If everything fits, we agree together on the dates of your internship at the Carrefour des semences.'
      ],
      summary: 'Summary',
      ref: 'Reference',
      domaine: 'Preferred field',
      periode: 'Period',
      cv: 'CV',
      cta: 'A question? WhatsApp',
      reason: 'You are receiving this email because you applied for an internship through our website.'
    },
    news: {
      subject: "Welcome to the Semences d'Avenir community",
      preheader: 'Seasonal advice, nursery news and training offers — straight to your inbox.',
      kicker: 'Newsletter',
      title: 'Welcome to',
      titleEm: 'the community.',
      intro: 'Thank you for joining us! A few times per season, you will receive our most useful content:',
      stepsTitle: 'What you will receive',
      steps: [
        '<b>Seasonal advice</b> — sowing, transplanting, fertilising: the right moves at the right time.',
        '<b>Nursery news</b> — new varieties, available seedlings, new arrivals.',
        '<b>Training & internships</b> — upcoming sessions, first.'
      ],
      cta: 'Explore our products',
      reason:
        'You are receiving this email because you subscribed to the newsletter. To unsubscribe, simply reply “STOP”.'
    }
  }
};

const firstName = (/** @type {string} */ n) => n.trim().split(/\s+/)[0];

/**
 * Contact form → internal notification + visitor acknowledgement.
 * @param {{ nom: string, email: string, tel?: string, sujet?: string, profil?: string, ville?: string, pref?: string, message: string }} d
 * @param {'fr'|'en'} l @param {string} site
 */
export function contactEmails(d, l, site) {
  const c = copy[l].contact;
  const internal = {
    subject: `✉️ Nouveau message — ${d.nom}${d.sujet ? ' · ' + d.sujet : ''}`,
    html: layout({
      lang: 'fr',
      site,
      preheader: d.message.slice(0, 120),
      kicker: 'Formulaire de contact · ' + stamp('fr'),
      title: d.nom,
      intro: `vous a écrit depuis le site${l === 'en' ? ' <b>(en anglais)</b>' : ''}. Répondez directement à cet email.`,
      body:
        details([
          ['Objet', d.sujet],
          ['Profil', d.profil],
          ['Email', d.email],
          ['Téléphone', d.tel],
          ['Ville', d.ville],
          ['Recontacter par', d.pref],
          ['Langue', l === 'en' ? 'Anglais' : 'Français']
        ]) +
        quote('Message', d.message) +
        sp(28) +
        buttons([
          button({ href: `mailto:${d.email}?subject=${encodeURIComponent('Re: votre message')}`, text: `Répondre à ${firstName(d.nom)}` }),
          d.tel ? button({ href: waLink(d.tel), text: 'WhatsApp', variant: 'blue' }) : ''
        ]),
      reason: 'Notification interne — formulaire de contact du site.',
      proof: false
    })
  };
  const ack = {
    subject: c.subject,
    html: layout({
      lang: l,
      site,
      preheader: c.preheader,
      kicker: c.kicker,
      title: c.title,
      titleEm: firstName(d.nom) + '.',
      intro: c.intro,
      body:
        steps(c.stepsTitle, c.steps) +
        quote(c.yours, d.message) +
        sp(32) +
        buttons([button({ href: LINKS.whatsapp, text: c.cta }), button({ href: LINKS.boutique, text: c.cta2, variant: 'ghost' })]),
      reason: c.reason
    })
  };
  return { internal, ack };
}

/**
 * Internship application → internal notification (+ CV attached by caller) + acknowledgement.
 * @param {Record<string, string>} d @param {'fr'|'en'} l @param {string} site
 * @param {{ reference: string, cvName?: string }} meta
 */
export function internshipEmails(d, l, site, { reference, cvName }) {
  const c = copy[l].stage;
  const internal = {
    subject: `🌱 Candidature stage — ${d.nom} · ${reference}`,
    html: layout({
      lang: 'fr',
      site,
      preheader: `${d.niveau} · ${d.domaine}${d.periode ? ' · ' + d.periode : ''}`,
      kicker: `Candidature de stage · ${reference}`,
      title: d.nom,
      intro: `souhaite un stage en <b>${esc(d.domaine || '—')}</b>.${cvName ? ' Le CV est joint à cet email.' : ''}`,
      body:
        details([
          ['Email', d.email],
          ['Téléphone', d.tel],
          ['Ville', d.ville],
          ['Niveau', d.niveau],
          ['Établissement', d.etablissement],
          ['Domaine', d.domaine],
          ['Langues', d.langues],
          ['Période', d.periode],
          ['Nous a connus', d.source],
          ['CV joint', cvName],
          ['Lien CV', d.cv],
          ['Reçue le', stamp('fr')]
        ]) +
        quote('Motivation', d.motivation) +
        quote('Compétences', d.competences) +
        quote('Expériences', d.experience) +
        quote('Question / remarque', d.question) +
        sp(28) +
        buttons([
          button({ href: `mailto:${d.email}?subject=${encodeURIComponent('Votre candidature de stage — ' + reference)}`, text: `Répondre à ${firstName(d.nom)}` }),
          button({ href: waLink(d.tel), text: 'WhatsApp', variant: 'blue' })
        ]),
      reason: 'Notification interne — formulaire de candidature du site.',
      proof: false
    })
  };
  const ack = {
    subject: c.subject(reference),
    html: layout({
      lang: l,
      site,
      preheader: c.preheader,
      kicker: c.kicker + ' · ' + reference,
      title: c.title,
      titleEm: firstName(d.nom) + '.',
      intro: c.intro,
      body:
        steps(c.stepsTitle, c.steps) +
        sp(28) +
        label(c.summary) +
        details([
          [c.ref, reference],
          [c.domaine, d.domaine],
          [c.periode, d.periode],
          [c.cv, cvName || d.cv]
        ]) +
        sp(32) +
        buttons([button({ href: waLink(TEL_1, reference), text: c.cta })]),
      reason: c.reason
    })
  };
  return { internal, ack };
}

/** Newsletter welcome. @param {'fr'|'en'} l @param {string} site */
export function welcomeEmail(l, site) {
  const c = copy[l].news;
  return {
    subject: c.subject,
    html: layout({
      lang: l,
      site,
      preheader: c.preheader,
      kicker: c.kicker,
      title: c.title,
      titleEm: c.titleEm,
      intro: c.intro,
      body:
        steps(c.stepsTitle, c.steps) +
        sp(32) +
        buttons([button({ href: site ? `${site}/produits` : LINKS.boutique, text: c.cta })]),
      reason: c.reason
    })
  };
}

/* ───────────────────────── responses ───────────────────────── */

/** JSON error helper */
export const fail = (/** @type {number} */ status, /** @type {string} */ error) =>
  new Response(JSON.stringify({ ok: false, error }), {
    status,
    headers: { 'content-type': 'application/json' }
  });
export const ok = () =>
  new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json' } });
