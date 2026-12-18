// Generates the 1200×630 link-preview images (WhatsApp, Facebook, LinkedIn, X) into static/og/.
// Renders an HTML card per page with headless Chrome and saves it as JPEG.
//   npm run og                      (uses `google-chrome`; override with CHROME=/path/to/chrome)
// Blog posts don't need a card: they use their cover image (see src/lib/psa/Seo.svelte).
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const img = (p) => 'file://' + root + 'static/assets/images/' + p;
const OUT = root + 'static/og/';

const CARDS = [
  { key: 'default', kicker: 'Agriculture · Santé · Formation — depuis 2014', title: "Pépinière Semences d'Avenir", em: '(PSA)', sub: "L'assurance d'une réussite agricole et rurale, du semis à la récolte.", photo: 'psa/photos/hero-farmer-1200.jpg' },
  { key: 'home', kicker: 'Agriculture · Santé · Formation — depuis 2014', title: "Pépinière Semences d'Avenir", em: '(PSA)', sub: "L'assurance d'une réussite agricole et rurale, du semis à la récolte.", photo: 'psa/photos/hero-farmer-1200.jpg' },
  { key: 'produits', kicker: '7 catégories', title: 'Produits &', em: 'Services', sub: 'Plants, semences, intrants écologiques, santé au naturel, formations et prestations.', photo: 'psa/stock/secteur-agriculture.jpg' },
  { key: 'calendrier', kicker: 'Ouest-Cameroun', title: 'Calendrier', em: 'des semis', sub: 'Que semer, planter et récolter chaque mois.', photo: 'psa/stock/catalogue-agri.jpg' },
  { key: 'alimentation-sante', kicker: 'Plan Santé Assurée', title: 'Alimentation &', em: 'santé naturelle', sub: 'Tisanes, miel, CHARVAS, naturopathie et équipements.', photo: 'home_one_contact_img.jpg' },
  { key: 'a-propos', kicker: 'Depuis 2014', title: 'Une entreprise ancrée en', em: 'Afrique centrale', sub: 'Vision, mission, valeurs, certifications et équipe.', photo: 'psa/photos/equipe-psa.jpg' },
  { key: 'stage', kicker: 'Encadrement des stagiaires', title: 'Stages &', em: 'formation', sub: 'Apprenez le métier sur le terrain, aux côtés de nos équipes.', photo: 'fixed_price_service_img.jpg' },
  { key: 'contact', kicker: 'WhatsApp · Téléphone · Email', title: 'Parlons de', em: 'votre projet', sub: '+237 690 81 08 73 · contact@groupe-psa.tech', photo: 'psa/photos/hero-farmer-1200.jpg' },
  { key: 'partenaires', kicker: 'Institutionnels & techniques', title: 'Nos', em: 'partenaires', sub: 'Institutions, universités, ONG et entreprises qui avancent avec nous.', photo: 'psa/stock/secteur-formation.jpg' },
  { key: 'actions-sociales', kicker: 'Engagement communautaire', title: 'Nos actions', em: 'sociales', sub: '1,2 t de semences données · 350 stagiaires encadrés gratuitement.', photo: 'psa/stock/action-dons.jpg' },
  { key: 'mediatheque', kicker: 'Documents · Photos · Vidéos', title: 'Bibliothèque &', em: 'médiathèque', sub: 'Certificats, photos et vidéos de la pépinière.', photo: 'psa/stock/secteur-rural.jpg' },
  { key: 'blog', kicker: 'Journal', title: 'Le blog de', em: 'la pépinière', sub: 'Conseils pratiques, fiches techniques et actualités.', photo: 'psa/stock/action-insertion.jpg' }
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Card design follows the site's hero (after taramoney.com): inset paper frame, PSA pill,
// bold headline with a Georgia-italic accent, proof chips, CTA pill, and a deep-green panel
// holding the photo with a dark location pill and a floating « Agriculture biologique » chip.
const html = (c) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;600;700;800&display=block" rel="stylesheet">
<script src="https://unpkg.com/@phosphor-icons/web"></script>
<style>
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;background:#EDEAE4;font-family:Figtree,sans-serif;color:#1A1A1A;overflow:hidden;position:relative}
  .frame{position:absolute;inset:14px;border-radius:34px;background:#FAF9F7;border:1px solid #E4E1DB;overflow:hidden}
  .glow{position:absolute;border-radius:50%;filter:blur(70px)}
  .text{position:absolute;left:54px;top:44px;bottom:46px;width:610px;display:flex;flex-direction:column}
  .brand{display:flex;align-items:center;gap:12px;font-weight:700;font-size:21px}
  .brand img{width:46px;height:46px}
  .badge{margin-top:auto;align-self:flex-start;display:flex;align-items:center;gap:10px;border:1px solid #EAEAEA;background:#fff;border-radius:999px;padding:5px 16px 5px 5px;font-weight:600;font-size:18px}
  .badge b{background:#1B8A3D;color:#fff;border-radius:999px;padding:4px 11px;font-size:15px}
  h1{margin-top:20px;font-weight:800;font-size:${'$'}{SIZE}px;line-height:1.02;letter-spacing:-0.035em}
  h1 em{font-family:Georgia,serif;font-weight:400;font-style:italic;color:#1B8A3D;letter-spacing:-0.02em}
  p{margin-top:16px;font-size:23px;line-height:1.38;color:rgba(26,26,26,.62);max-width:560px}
  .chips{margin-top:20px;padding-top:16px;border-top:1px solid #EAEAEA;display:flex;gap:22px}
  .chip{display:flex;align-items:center;gap:9px;font-family:Georgia,serif;font-style:italic;font-size:18px;color:rgba(26,26,26,.72)}
  .chip i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:15px;font-style:normal}
  .cta{margin-top:22px;align-self:flex-start;display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #EAEAEA;border-radius:999px;padding:6px;box-shadow:0 14px 30px -16px rgba(0,0,0,.25)}
  .cta span{display:flex;align-items:center;gap:8px;background:#1B5E20;color:#fff;border-radius:999px;padding:11px 18px 11px 14px;font-weight:600;font-size:17px}
  .cta .r{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:19px}
  .panel{position:absolute;right:14px;top:14px;bottom:14px;width:470px;border-radius:28px;background:#1B5E20;overflow:hidden}
  .card{position:absolute;left:30px;right:30px;top:64px;bottom:30px;border-radius:26px;overflow:hidden;background:#fff}
  .card img{width:100%;height:100%;object-fit:cover}
  .pill{position:absolute;left:44px;top:36px;z-index:2;display:flex;align-items:center;gap:10px;background:#1A1A1A;color:#fff;border-radius:999px;padding:6px 20px 6px 6px;font-weight:700;font-size:18px;box-shadow:0 12px 26px -10px rgba(0,0,0,.6)}
  .pill i{width:36px;height:36px;border-radius:50%;background:#fff;color:#1B5E20;display:grid;place-items:center;font-size:18px}
  .float{position:absolute;left:54px;bottom:54px;z-index:2;display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.95);border-radius:18px;padding:9px 18px 9px 9px;box-shadow:0 18px 40px -16px rgba(0,0,0,.45)}
  .float i{width:42px;height:42px;border-radius:12px;background:#EAF5EC;color:#1B8A3D;display:grid;place-items:center;font-size:23px}
  .float b{display:block;font-size:16px}.float small{font-size:13px;color:#6B6B6B}
</style></head><body>
<div class="frame">
  <div class="glow" style="width:420px;height:420px;left:-160px;top:120px;background:#EAF5EC"></div>
  <div class="glow" style="width:360px;height:360px;left:260px;top:-200px;background:#FFF3C4"></div>
  <div class="text">
    <div class="brand"><img src="${img('logo.png')}">Pépinière Semences d'Avenir</div>
    <div class="badge"><b>PSA</b>${esc(c.kicker)}</div>
    <h1>${esc(c.title)} <em>${esc(c.em)}</em></h1>
    <p>${esc(c.sub)}</p>
    <div class="chips">
      <div class="chip"><i class="ph-fill ph-seal-check" style="background:#EAF5EC;color:#1B8A3D"></i>Certifié MINADER</div>
      <div class="chip"><i class="ph-fill ph-users-three" style="background:#FFF3C4;color:#4C1400"></i>≈ 10 000 clients</div>
    </div>
    <div class="cta">
      <span><i class="ph-fill ph-whatsapp-logo" style="font-size:20px"></i>Commander sur WhatsApp</span>
      <i class="r ph-fill ph-phone" style="background:#0D47A1"></i>
      <i class="r ph-fill ph-storefront" style="background:#1A1A1A"></i>
    </div>
  </div>
</div>
<div class="panel">
  <div class="glow" style="width:380px;height:380px;right:-140px;top:-160px;background:rgba(27,138,61,.55)"></div>
  <div class="glow" style="width:360px;height:360px;left:-120px;bottom:-180px;background:#0F3D14"></div>
  <div class="pill"><i class="ph-fill ph-map-pin"></i>Dschang · Ouest-Cameroun</div>
  <div class="card"><img src="${img(c.photo)}"></div>
  <div class="float"><i class="ph-fill ph-plant"></i><span><b>Agriculture biologique</b><small>Plants · semences · intrants</small></span></div>
</div>
</body></html>`;

// title size: shrink long titles so they fit two lines
const sizeFor = (c) => ((c.title + c.em).length > 28 ? 56 : (c.title + c.em).length > 20 ? 66 : 76);

const chrome = spawn(process.env.CHROME || 'google-chrome', [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files',
  '--remote-debugging-port=9555', '--user-data-dir=' + root + 'node_modules/.cache/og-chrome', 'about:blank'
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch('http://127.0.0.1:9555/json/list')).json()).find((t) => t.type === 'page'); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
await new Promise((r) => (ws.onopen = r));
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

mkdirSync(OUT, { recursive: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
for (const c of CARDS) {
  const file = root + 'node_modules/.cache/og-' + c.key + '.html';
  writeFileSync(file, html(c).replace('${SIZE}', String(sizeFor(c))));
  await send('Page.navigate', { url: 'file://' + file });
  await sleep(2200); // fonts, icons + images
  await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
  writeFileSync(OUT + c.key + '.jpg', Buffer.from(shot.result.data, 'base64'));
  console.log('og/' + c.key + '.jpg');
}
ws.close();
chrome.kill();
