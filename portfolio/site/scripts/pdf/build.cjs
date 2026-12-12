// Builds the portfolio PDF (A4 landscape, French) from the site's own content.
// Usage: python3 scripts/pdf/prep.py <img_dir> && node scripts/pdf/build.cjs <img_dir> <out.pdf>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const root = path.join(__dirname, '..', '..');
const IMG = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3] || 'portfolio.pdf');
const fv = (pkg, file) => 'file://' + path.join(root, 'node_modules/@fontsource-variable', pkg, 'files', file);
const im = (k, ext = 'jpg') => 'file://' + path.join(IMG, `${k}.${ext}`);
const ccLogo = fs.readFileSync(path.join(root, 'src/assets/concept-chassis/logo-blanc.svg'), 'utf8').replace(/<title>.*?<\/title>/, '');

const MARK = '<svg class="mk" viewBox="-50 -50 100 100"><g transform="translate(-6 -4)"><path d="M25 -21A32.5 32.5 0 1 0 25 21" fill="none" stroke="currentColor" stroke-width="15"/><circle cx="40" cy="31" r="9.5" fill="currentColor"/></g></svg>';
const ICON = {
  id: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>',
  web: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18"/><circle cx="6.2" cy="6.8" r=".9" fill="currentColor" stroke="none"/><circle cx="9" cy="6.8" r=".9" fill="currentColor" stroke="none"/>',
  vid: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="m10.6 9.2 4 2.8-4 2.8z" fill="currentColor"/>',
  print: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 12.5h6M9 16h4"/>',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24">${ICON[k]}</svg>`;
const phone = (k, cls = '', w = 200) => `<div class="ph ${cls}" style="--w:${w}px"><div class="ph-s"><img src="${im(k)}"></div></div>`;
const browser = (k, url, cls = '') => `<div class="br ${cls}"><div class="br-bar"><i></i><i></i><i></i>${url ? `<span>${url}</span>` : ''}</div><img src="${im(k)}"></div>`;
let n = 0;
const foot = (dark) => { n++; return `<div class="ft ${dark ? 'ftd' : ''}"><span>${MARK} Cleyton Silva · Portfolio 2026</span><span>${String(n).padStart(2, '0')}</span></div>`; };
const facts = (ctx, role, liv, url) => `
  <dl class="facts">
    <div><dt>Contexte</dt><dd>${ctx}</dd></div>
    <div><dt>Mon rôle</dt><dd>${role}</dd></div>
    <div><dt>Livrables</dt><dd><ul>${liv.map((l) => `<li>${l}</li>`).join('')}</ul></dd></div>
  </dl>${url ? `<a class="url" href="https://${url}">${url} ↗</a>` : ''}`;

const pages = [];

// 1 — cover
pages.push(`<section class="pg cover">
  <div class="cv-t">
    <p class="brand">${MARK} Cleyton.</p>
    <div>
      <p class="cv-k">Portfolio 2026</p>
      <h1>Cleyton<span>.</span></h1>
      <p class="cv-s">Designer et vidéaste · Paris</p>
      <p class="cv-l">Logo, site, vidéo, imprimé. Une seule personne, du premier croquis à la mise en ligne.</p>
    </div>
  </div>
  <div class="cv-i" style="background-image:url(${im('me')})"></div>
  ${foot(true)}
</section>`);

// 2 — profile
const idf = [['Sobrenome', 'Nom', 'SILVA'], ['Nome', 'Prénom', 'CLEYTON'], ['Nacionalidade', 'Nationalité', 'BRASILEIRA'], ['Naturalidade', 'Lieu de naissance', 'GOIÂNIA · BRÉSIL'], ['Residência', 'Domicile', 'PRÈS DE PARIS'], ['Profissão', 'Métier', 'DESIGNER ET VIDÉASTE'], ['Idiomas', 'Langues', 'PT · FR · EN']];
pages.push(`<section class="pg prof">
  <div class="pass">
    <div class="pass-h"><span>República Federativa do Brasil</span><b>Passeport · Portfolio</b></div>
    <div class="pass-b">
      <div class="pass-ph" style="background-image:url(${im('me')})"></div>
      <dl>${idf.map(([pt, fr, v]) => `<div><dt>${pt} / ${fr}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div>
    <div class="pass-sig"><span>Assinatura / Signature</span><b>${MARK} Cleyton.</b></div>
    <p class="mrz">P&lt;BRASILVA&lt;&lt;CLEYTON&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
  </div>
  <div class="prof-t">
    <p class="k">Profil</p>
    <h2>Designer freelance <span class="hl">près de Paris.</span></h2>
    <p class="lede">Logo, site, vidéo et imprimé : une seule personne, du premier croquis à la mise en ligne.</p>
    <p class="body">Né à Goiânia. Design et vidéo au Brésil, production entre Paris et la Belgique, puis l’hôtellerie de luxe : le sens du détail.</p>
    <ol class="tl">
      <li><span>Depuis 2024</span><b>Hôtellerie de luxe</b><em>Abbaye des Vaux de Cernay. Élu et trésorier du CSE en 2026.</em></li>
      <li><span>2023 – 2024</span><b>Olha o Clic</b><em>Cogérant : marketing et vidéo.</em></li>
      <li><span>2022 – 2023</span><b>RMT Marketing Esportivo</b><em>Designer et vidéaste.</em></li>
    </ol>
    <p class="tools">Outils : Photoshop, montage vidéo, Meta Ads, Google Ads, et l’IA pour prototyper vite.</p>
  </div>
  ${foot()}
</section>`);

// 3 — services
const sv = [['id', 'Identité visuelle', 'On vous reconnaît au premier regard.', 'Logo, couleurs, typographies, charte.', '#141DBE'], ['web', 'Site web', 'Vos clients vous trouvent, comprennent et vous écrivent.', 'Mobile d’abord, multilingue, avec devis ou simulateur.', '#0A84FF'], ['vid', 'Vidéo et réseaux', 'Des vidéos montées pour être regardées jusqu’au bout.', 'Reels, modèles de posts, Meta et Google Ads.', '#F2628B'], ['print', 'Imprimé', 'Des supports qu’on a envie de garder.', 'Catalogue, cartes, affiches, journal.', '#8E44D8']];
pages.push(`<section class="pg svc">
  <h2 class="c">Tout ce qu’il faut pour <span class="hl">être remarqué.</span></h2>
  <ul class="sv">${sv.map(([k, a, b, c, col]) => `<li style="--c:${col}">${ic(k)}<p class="sv-k">${a}</p><h3>${b}</h3><p>${c}</p></li>`).join('')}</ul>
  <h3 class="st-t">Trois étapes. <span class="hl2">Aucune surprise.</span></h3>
  <ol class="st">
    <li><b>1</b><h4>On en parle</h4><p>Votre activité et ce qui vous manque.</p></li>
    <li><b>2</b><h4>Vous testez un prototype</h4><p>Sur votre téléphone, et on ajuste.</p></li>
    <li><b>3</b><h4>On met en ligne</h4><p>Le site publié et vos fichiers sources.</p></li>
  </ol>
  ${foot()}
</section>`);

// 4 — contents
const deck = [
  ['cse', 'CSE de l’Abbaye', 'Site web + journal', `<img src="${im('cse-q-green', 'png')}" class="m-cse"><b class="serif">CSE de l’Abbaye</b>`],
  ['gi', 'Ginga', 'App · prototype', '<span class="m-gi">ginga</span>'],
  ['nous', 'Nous', 'App · conçue et codée par moi', `<img src="${im('nous-icon', 'png')}" class="m-nous"><b>Nous.</b>`],
  ['cc', 'Concept Chassis', 'Identité + site', `<span class="m-cc">${ccLogo}</span>`],
  ['mm', 'Maison Mariage', 'Identité · ma marque', `<img src="${im('mm-ecu', 'png')}" class="m-mm"><b class="serif">Maison Mariage</b>`],
];
pages.push(`<section class="pg toc">
  <h2 class="c">Cinq projets. <span class="hl">Cinq univers.</span></h2>
  <div class="deck">${deck.map(([s, , k, m], i) => `<div class="dk dk-${s}"><span class="dk-m">${m}</span><span class="dk-k">${k}</span><span class="dk-n">${String(i + 1).padStart(2, '0')}</span></div>`).join('')}</div>
  <ol class="toc-l">${deck.map(([, name, k], i) => `<li><span>${String(i + 1).padStart(2, '0')}</span><b>${name}</b><em>${k}</em><i>p. ${String(5 + i * 2).padStart(2, '0')}</i></li>`).join('')}</ol>
  ${foot()}
</section>`);

// 5–6 — CSE
pages.push(`<section class="pg op cse">
  <div class="op-t">
    <p class="k">01 · Cernay-la-Ville · France</p>
    <h2 class="serif">CSE de l’Abbaye</h2>
    <p class="pitch serif">Tout le CSE, <em>dans la poche</em> de chaque salarié.</p>
    ${facts('Élu au CSE de l’Abbaye des Vaux de Cernay, j’ai créé son site et son journal pendant mon mandat.', 'Élu, maquettiste et développeur du site.', ['Site bilingue, pensé pour le téléphone', 'Demande de prise en charge par WhatsApp', 'Budget, avantages, infos pratiques et recherche', 'La Gazette : maquette et deux numéros'], 'hotelabbayecse.netlify.app')}
  </div>
  <div class="op-i" style="background-image:url(${im('cse-hero')})">
    <ul class="nums"><li><b>2</b>langues</li><li><b>4</b>étapes par demande</li><li><b>0</b>donnée stockée</li><li><b>10</b>rubriques</li></ul>
  </div>
  ${foot()}
</section>`);
pages.push(`<section class="pg gal cse-g">
  <div class="cse-ph">
    <figure>${phone('cse-home', '', 190)}<figcaption><b>Tout sur une page</b>Gazette, budget, agenda, avantages.</figcaption></figure>
    <figure>${phone('cse-dem', 'up', 190)}<figcaption><b>Une demande en 2 minutes</b>Le formulaire, depuis le téléphone.</figcaption></figure>
    <figure>${phone('cse-res', '', 190)}<figcaption><b>Le message part par WhatsApp</b>Rien n’est enregistré sur le site.</figcaption></figure>
  </div>
  <div class="cse-gz">
    <img src="${im('gz2')}" class="p2"><img src="${im('gz1')}" class="p1">
    <p class="gz-c"><b class="serif">La Gazette du CSE</b>Les réunions, mises en page comme un journal : affiché à l’abbaye, en PDF et sur le site.</p>
  </div>
  ${foot(true)}
</section>`);

// 7–8 — Ginga
pages.push(`<section class="pg op gi">
  <div class="op-t">
    <p class="k">02 · Europe · Brésil</p>
    <h2 class="m-gi big">ginga</h2>
    <p class="pitch">Trois profils par jour. <em>Une semaine</em> pour se voir en vrai.</p>
    ${facts('Une app de rencontre pour les Brésiliens d’Europe. Prototype, pas encore lancée.', 'Fondateur et designer produit.', ['Nom, logo et univers de couleurs', 'Règles : pas de swipe infini, profils vérifiés', 'Prototype cliquable complet'])}
  </div>
  <div class="op-ph fan">${phone('g-land', 'f1', 205)}${phone('g-jour', 'f2', 235)}${phone('g-chat', 'f3', 205)}</div>
  ${foot(true)}
</section>`);
pages.push(`<section class="pg gal gi-g">
  <h3 class="gal-t">De l’accueil au <em>rendez-vous.</em></h3>
  <div class="row">${['g-cartes', 'g-rdv', 'g-amis', 'g-criar'].map((k, i) => phone(k, i % 2 ? 'up' : '', 190)).join('')}</div>
  <p class="note">Prototype, compte de démonstration. Les profils sont fictifs et leurs photos ont été générées par IA.</p>
  ${foot(true)}
</section>`);

// 9–10 — Nous
pages.push(`<section class="pg op nous">
  <div class="op-t">
    <p class="k">03 · Paris · France</p>
    <h2 class="nous-h"><img src="${im('nous-icon', 'png')}"> Nous.</h2>
    <p class="pitch">Une app pour deux, <em>pensée, dessinée et codée</em> de A à Z.</p>
    ${facts('Une web app pour deux, conçue, dessinée et codée par moi. Elle s’installe sur le téléphone et envoie des notifications.', 'Concepteur, designer et développeur.', ['Nom, icône et mot-symbole', 'Interface sombre, comme une app native', 'Missions, budget partagé et agenda'])}
  </div>
  <div class="op-ph duo">${phone('n-acc', 'a', 230)}${phone('n-mis', 'b', 230)}</div>
  ${foot(true)}
</section>`);
pages.push(`<section class="pg gal nous-g">
  <div class="row">
    <figure>${phone('n-bud', '', 200)}<figcaption><b>Budget partagé</b>Qui a payé quoi, et où on en est.</figcaption></figure>
    <figure>${phone('n-age', 'up', 200)}<figcaption><b>Agenda</b>Les rendez-vous à deux.</figcaption></figure>
    <figure>${phone('n-log', '', 200)}<figcaption><b>Connexion</b>Elle s’installe comme une app.</figcaption></figure>
  </div>
  <p class="note">Captures faites en mode démo : prénoms et données d’exemple.</p>
  ${foot(true)}
</section>`);

// 11–12 — Concept Chassis
pages.push(`<section class="pg op cc">
  <div class="op-t">
    <p class="k">04 · Asse · Belgique</p>
    <span class="cc-logo">${ccLogo}</span>
    <p class="pitch">Une marque et un site faits pour <em>décrocher des devis.</em></p>
    ${facts('Fenêtres, portes et volets sur mesure à Asse, en Belgique. Objectif : des demandes de devis.', 'Identité, site, configurateur, catalogue et vidéo : tout, du logo à la mise en ligne.', ['Logo redessiné en vectoriel et charte graphique', 'Site en français et en néerlandais, 26 pages par ville et produit', 'Configurateur relié à la demande de devis', 'Catalogue de 6 pages, posts et Reel de 21 secondes'], 'concept-chassis.netlify.app')}
  </div>
  <div class="op-i" style="background-image:url(${im('cc-amb')})"></div>
  ${foot(true)}
</section>`);
pages.push(`<section class="pg gal cc-g">
  <div class="cc-site">${browser('cc-site', 'concept-chassis.netlify.app')}${phone('cc-m', 'cc-ph', 165)}</div>
  <div class="cc-side">
    <div class="ba"><figure><img src="${im('cc-av')}"><figcaption>Avant</figcaption></figure><figure><img src="${im('cc-ap')}"><figcaption>Après</figcaption></figure></div>
    <p class="note l">Ces deux images sont des illustrations générées pour le site, pas un vrai chantier.</p>
    <div class="cat"><img src="${im('cc-cat1')}"><img src="${im('cc-cat3')}"><p><b>Catalogue</b>6 pages, imprimé et en PDF.</p></div>
  </div>
  ${foot(true)}
</section>`);

// 13–14 — Maison Mariage
pages.push(`<section class="pg op mm">
  <div class="op-t">
    <p class="k">05 · Paris · France</p>
    <img src="${im('mm-ecu', 'png')}" class="mm-ecu">
    <h2 class="serif">Maison Mariage</h2>
    <p class="pitch serif">Les balcons de Paris et <em>les feuillages du Brésil</em>, dans un seul motif.</p>
    ${facts('Ma propre marque : des mariages à Paris pour couples brésiliens.', 'Fondateur et designer : du nom au site.', ['Nom, positionnement et ton de la marque', 'Monogramme, écusson, sceau et motif', 'Papeterie, coffret de bienvenue et signalétique', 'Site en portugais et en anglais, avec simulateur de budget'])}
  </div>
  <div class="op-i" style="background-image:url(${im('mm-motif')})"></div>
  ${foot(true)}
</section>`);
pages.push(`<section class="pg gal mm-g">
  <div class="mm-grid">
    <figure class="a"><img src="${im('mm-pap')}"><figcaption>Papeterie</figcaption></figure>
    <figure class="b"><img src="${im('mm-conv')}"><figcaption>Invitation</figcaption></figure>
    <figure class="c"><img src="${im('mm-caixa')}"><figcaption>Coffret de bienvenue</figcaption></figure>
    <figure class="d"><img src="${im('mm-placa')}"><figcaption>Signalétique</figcaption></figure>
  </div>
  <figure class="mm-ph">${phone('mm-simu', '', 200)}<figcaption><b class="serif">Simulateur de budget</b>Sur le site, en portugais et en anglais.</figcaption></figure>
  <p class="note">Certaines mises en situation ont été générées par IA.</p>
  ${foot(true)}
</section>`);

// 15 — contact
pages.push(`<section class="pg ct">
  <div class="ct-t">
    <p class="brand">${MARK} Cleyton.</p>
    <div>
      <p class="cv-k">Contact</p>
      <h2>On lance <span>le vôtre ?</span></h2>
      <p class="cv-l">Deux lignes suffisent. En français, portugais ou anglais.</p>
    </div>
    <div class="ct-l">
      <a href="mailto:cleytonpaim@gmail.com"><span>E-mail</span>cleytonpaim@gmail.com</a>
      <a href="https://instagram.com/ocleytu"><span>Instagram</span>@ocleytu</a>
      <p><span>Langues</span>FR · PT · EN</p>
    </div>
  </div>
  <div class="ct-card">
    <p class="bp-k">Carte d’embarquement</p>
    <div class="bp-r"><div><span>De</span><b>PARIS</b><em>Près de Paris</em></div><svg viewBox="0 0 40 16"><path d="M0 8h36M30 2l7 6-7 6" fill="none" stroke="currentColor" stroke-width="2"/></svg><div><span>À</span><b>VOUS</b><em>Votre projet</em></div></div>
    <div class="bp-g"><div><span>Passager</span><b>Cleyton Silva</b></div><div><span>Embarquement</span><b>Dès votre message</b></div><div><span>Services</span><b>Logo · Site · Vidéo · Imprimé</b></div></div>
  </div>
  <p class="ai">Certaines images d’ambiance et mises en situation de ce document ont été générées par IA.</p>
  ${foot(true)}
</section>`);

const css = `
@font-face{font-family:Inter;src:url(${fv('inter', 'inter-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:News;src:url(${fv('newsreader', 'newsreader-latin-wght-normal.woff2')});font-weight:200 800}
@font-face{font-family:News;src:url(${fv('newsreader', 'newsreader-latin-wght-italic.woff2')});font-weight:200 800;font-style:italic}
@font-face{font-family:Co;src:url(${fv('cormorant-garamond', 'cormorant-garamond-latin-wght-normal.woff2')});font-weight:300 700}
@font-face{font-family:Co;src:url(${fv('cormorant-garamond', 'cormorant-garamond-latin-wght-italic.woff2')});font-weight:300 700;font-style:italic}
@font-face{font-family:Unb;src:url(${fv('unbounded', 'unbounded-latin-wght-normal.woff2')});font-weight:200 900}
@page{size:297mm 210mm;margin:0}
*{margin:0;padding:0;box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Inter,sans-serif;color:#1D1D1F;-webkit-font-smoothing:antialiased}
.pg{width:297mm;height:210mm;position:relative;overflow:hidden;page-break-after:always;break-after:page;padding:40px 52px 56px;background:#F5F5F7}
.mk{width:1em;height:1em;vertical-align:-.12em}
.ft{position:absolute;left:52px;right:52px;bottom:20px;display:flex;justify-content:space-between;font:500 10px/1 Inter;letter-spacing:.02em;color:rgb(0 0 0/.45);z-index:5}
.ft.ftd{color:rgb(255 255 255/.55)}
.ft .mk{width:11px;height:11px;margin-right:4px}
.k{font:600 11px/1 Inter;letter-spacing:.14em;text-transform:uppercase;opacity:.7}
.hl{color:#3B26D4}
.hl2{color:#0A84FF}
h2{font-weight:700;letter-spacing:-.045em;line-height:.98}
h2.c{text-align:center;font-size:52px;margin-top:20px}
.serif{font-family:News;font-weight:500}
.note{font-size:11px;line-height:1.45;opacity:.72;text-align:center}
/* cover */
.cover{padding:0;display:grid;grid-template-columns:1fr 1fr;background:#141DBE;color:#EDEDEF}
.cv-t{padding:48px 52px 64px;display:flex;flex-direction:column;justify-content:space-between}
.brand{font:800 22px/1 Inter;letter-spacing:-.04em;display:flex;align-items:center;gap:10px}
.brand .mk{width:30px;height:30px}
.cv-k{font:600 12px/1 Inter;letter-spacing:.16em;text-transform:uppercase;opacity:.7;margin-bottom:18px}
.cover h1{font-size:128px;font-weight:800;letter-spacing:-.06em;line-height:.9}
.cover h1 span{color:#F2628B}
.cv-s{font-size:22px;font-weight:500;margin-top:18px;opacity:.92}
.cv-l{font-size:15px;line-height:1.5;margin-top:14px;max-width:34ch;opacity:.75}
.cv-i{background:center 30%/cover}
/* profile */
.prof{display:grid;grid-template-columns:400px 1fr;gap:56px;align-items:center;background:#fff}
.pass{background:#F4F1E8;border-radius:16px;padding:22px 24px;box-shadow:0 30px 60px -30px rgb(0 0 0/.35),0 0 0 1px rgb(0 0 0/.06);font-family:Inter;position:relative;overflow:hidden}
.pass::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgb(20 29 190/.035) 0 2px,transparent 2px 9px);pointer-events:none}
.pass-h{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid rgb(0 0 0/.12);padding-bottom:10px;margin-bottom:14px;font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:#4B5A4E}
.pass-h b{color:#141DBE;font-size:10px}
.pass-b{display:grid;grid-template-columns:118px 1fr;gap:16px}
.pass-ph{aspect-ratio:3/4;border-radius:6px;background:center 25%/cover;filter:grayscale(.15)}
.pass dl{display:grid;gap:6px}
.pass dt{font-size:7px;letter-spacing:.08em;text-transform:uppercase;color:#7A7F74}
.pass dd{font:600 11.5px/1.2 Inter;letter-spacing:.02em}
.pass-sig{display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:10px;border-top:1px solid rgb(0 0 0/.12);font-size:8px;letter-spacing:.08em;text-transform:uppercase;color:#7A7F74}
.pass-sig b{font:800 17px/1 Inter;letter-spacing:-.04em;text-transform:none;color:#141DBE}
.mrz{margin-top:12px;font:500 10.5px/1 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.08em;color:#3B3F37;white-space:nowrap;overflow:hidden}
.prof-t h2{font-size:48px;margin:14px 0 18px}
.lede{font-size:21px;line-height:1.35;font-weight:500;letter-spacing:-.015em;max-width:30ch}
.body{font-size:14px;line-height:1.55;color:#55555B;margin-top:12px;max-width:52ch}
.tl{list-style:none;margin-top:22px;border-top:1px solid rgb(0 0 0/.1)}
.tl li{display:grid;grid-template-columns:110px 1fr;gap:2px 16px;padding:10px 0;border-bottom:1px solid rgb(0 0 0/.1)}
.tl span{font-size:12px;color:#86868B;grid-row:span 2}
.tl b{font-size:15px;letter-spacing:-.01em}
.tl em{font-style:normal;font-size:12.5px;color:#55555B}
.tools{margin-top:16px;font-size:12px;color:#86868B}
/* services */
.svc{display:flex;flex-direction:column;justify-content:center;gap:26px}
.sv{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.sv li{background:#fff;border-radius:22px;padding:22px 20px 24px;box-shadow:0 18px 40px -28px rgb(0 0 0/.3);border-top:4px solid var(--c);min-height:250px}
.ic{width:30px;height:30px;fill:none;stroke:var(--c,#141DBE);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;color:var(--c)}
.sv-k{margin:28px 0 8px;font:700 10px/1 Inter;letter-spacing:.12em;text-transform:uppercase;color:var(--c)}
.sv h3{font-size:20px;line-height:1.12;letter-spacing:-.025em}
.sv p:last-child{margin-top:18px;font-size:12.5px;line-height:1.45;color:#6E6E73}
.st-t{text-align:center;font-size:28px;letter-spacing:-.03em}
.st{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.st li{border-top:1px solid rgb(0 0 0/.12);padding-top:12px}
.st b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#141DBE;color:#fff;font-size:11px}
.st li:nth-child(2) b{background:#0A84FF}.st li:nth-child(3) b{background:#8E44D8}
.st h4{font-size:15px;margin:8px 0 4px;letter-spacing:-.01em}
.st p{font-size:12px;color:#6E6E73}
/* contents */
.toc{background:#fff;display:flex;flex-direction:column;justify-content:center;gap:26px}
.deck{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;padding:0 8px}
.dk{position:relative;aspect-ratio:3/4;border-radius:16px;display:grid;grid-template-rows:1fr auto;padding:18px 14px 14px;box-shadow:0 26px 40px -24px rgb(0 0 0/.45);overflow:hidden}
.dk:nth-child(odd){transform:rotate(-2.5deg)}.dk:nth-child(even){transform:rotate(2deg) translateY(-8px)}
.dk-m{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center}
.dk-k{font:700 8.5px/1.3 Inter;letter-spacing:.14em;text-transform:uppercase;text-align:center;opacity:.8}
.dk-n{position:absolute;top:10px;left:12px;font:600 10px/1 Inter;opacity:.5}
.dk-cse{background:radial-gradient(120% 80% at 50% 30%,#FFFDF7,#F1E9D6);color:#143625}
.m-cse{width:84px;height:84px}
.dk-cse b{font-size:20px;line-height:1.05;font-weight:500}
.dk-gi{background:radial-gradient(120% 80% at 50% 30%,#3C3A9A,#1C1F5E);color:#F7F1EA}
.m-gi{font-family:Unb;font-weight:700;letter-spacing:-.06em;font-size:40px;line-height:1;background:linear-gradient(90deg,#DA401D,#D7135E 50%,#7D2ACA);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 12px rgb(215 19 94/.35))}
.dk-nous{background:radial-gradient(120% 80% at 50% 30%,#2A2A2E,#000);color:#F5F5F7}
.m-nous{width:84px;border-radius:22%;box-shadow:0 14px 30px -10px rgb(191 90 242/.6)}
.dk-nous b{font-size:22px;letter-spacing:-.03em}
.dk-cc{background:radial-gradient(120% 80% at 50% 30%,#3B4B8C,#253262);color:#F4F2EC}
.m-cc svg{width:150px;height:auto}
.dk-mm{background:radial-gradient(120% 80% at 50% 30%,#35522D,#1C2F18);color:#F3EBD8}
.m-mm{width:88px}
.dk-mm b{font-size:20px;line-height:1.05;font-weight:500}
.toc-l{list-style:none;border-top:1px solid rgb(0 0 0/.12);margin:0 8px}
.toc-l li{display:grid;grid-template-columns:40px 1fr auto 60px;align-items:baseline;gap:12px;padding:10px 0;border-bottom:1px solid rgb(0 0 0/.12)}
.toc-l span{font-size:12px;color:#86868B}
.toc-l b{font-size:21px;letter-spacing:-.025em}
.toc-l em{font-style:normal;font:700 9.5px/1 Inter;letter-spacing:.1em;text-transform:uppercase;color:#141DBE}
.toc-l i{font-style:normal;font-size:12px;color:#86868B;text-align:right}
/* project openers */
.op{padding:0;display:grid;grid-template-columns:470px 1fr}
.op-t{padding:44px 40px 60px 52px;display:flex;flex-direction:column;gap:14px;position:relative;z-index:2}
.op-t h2{font-size:54px;margin-top:6px}
.pitch{font-size:23px;line-height:1.2;letter-spacing:-.02em;font-weight:600;max-width:20ch}
.pitch em{font-style:normal}
.facts{display:grid;gap:10px;margin-top:6px;font-size:12px;line-height:1.45}
.facts dt{font:700 9px/1 Inter;letter-spacing:.14em;text-transform:uppercase;opacity:.6;margin-bottom:4px}
.facts ul{list-style:none}.facts li{padding-left:12px;position:relative}.facts li::before{content:'';position:absolute;left:0;top:.6em;width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.5}
.url{font:600 12px/1 Inter;color:inherit;text-decoration:none;border:1px solid currentColor;border-radius:99px;padding:8px 14px;align-self:flex-start;opacity:.9}
.op-i{background:center/cover;position:relative}
.gal{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px}
.gal-t{font-size:34px;letter-spacing:-.035em;text-align:center}
.gal-t em{font-style:normal}
.row{display:flex;justify-content:center;align-items:flex-end;gap:26px}
.row figure,.cse-ph figure{display:grid;justify-items:center;gap:12px}
figcaption{font-size:11.5px;line-height:1.4;text-align:center;opacity:.8;max-width:200px}
figcaption b{display:block;font-size:14px;opacity:1;letter-spacing:-.01em;margin-bottom:2px}
.up{transform:translateY(-22px)}
/* phones & browsers */
.ph{width:var(--w);padding:6px;border-radius:calc(var(--w)*.15);background:linear-gradient(145deg,#3A3D3B,#111 45%,#2A2C2B);box-shadow:0 28px 46px -22px rgb(0 0 0/.65),inset 0 0 0 1px rgb(255 255 255/.15)}
.ph-s{aspect-ratio:390/844;border-radius:calc(var(--w)*.125);overflow:hidden;background:#fff}
.ph-s img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.br{border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 30px 60px -30px rgb(0 0 0/.6),0 0 0 1px rgb(0 0 0/.08)}
.br-bar{height:22px;display:flex;align-items:center;gap:5px;padding:0 10px;background:#ECECEE}
.br-bar i{width:7px;height:7px;border-radius:50%;background:rgb(0 0 0/.15)}
.br-bar span{margin-left:8px;font:500 9px/1.7 Inter;color:#55555B;background:#fff;border-radius:99px;padding:0 10px}
.br img{display:block;width:100%}
/* CSE */
.cse{background:#F7F2E8;color:#143625}
.cse .op-t h2{font-size:60px;letter-spacing:-.035em}
.cse .pitch{font-family:News;font-weight:500;font-size:27px}
.cse .pitch em{font-style:italic;color:#8A6D2E}
.cse .op-i::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgb(15 42 26/.85))}
.nums{position:absolute;left:28px;right:28px;bottom:48px;z-index:2;list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;color:#F7F2E8;font-size:11px;line-height:1.3}
.nums b{display:block;font:500 44px/1 News;letter-spacing:-.03em}
.cse-g{background:radial-gradient(70% 70% at 50% 45%,#24502F,#0F2A1A);color:#F7F2E8;flex-direction:row;gap:44px;padding-bottom:64px}
.cse-ph{display:flex;gap:22px;align-items:flex-end}
.cse-g figcaption b{color:#E3CF95;font-family:News;font-weight:500;font-size:16px}
.cse-gz{position:relative;width:300px;height:470px}
.cse-gz img{position:absolute;width:250px;box-shadow:0 30px 50px -24px rgb(0 0 0/.7)}
.cse-gz .p2{left:46px;top:6px;transform:rotate(5deg)}
.cse-gz .p1{left:0;top:24px;transform:rotate(-3deg)}
.gz-c{position:absolute;left:0;right:0;bottom:-6px;font-size:11.5px;line-height:1.45;opacity:.85}
.gz-c b{display:block;font-size:19px;color:#E3CF95;margin-bottom:3px}
/* Ginga */
.gi{background:radial-gradient(90% 90% at 75% 50%,#33308A,#1C1F5E 60%,#14164A);color:#F7F1EA}
.m-gi.big{font-size:86px;filter:drop-shadow(0 8px 24px rgb(215 19 94/.4));padding-bottom:6px}
.gi .pitch em{color:#F2628B}
.op-ph{position:relative;display:flex;align-items:center;justify-content:center}
.fan .ph{position:absolute}
.fan .f1{transform:translateX(-150px) rotate(-9deg) translateY(16px)}
.fan .f3{transform:translateX(150px) rotate(9deg) translateY(16px)}
.fan .f2{z-index:2}
.gi-g{background:radial-gradient(80% 80% at 50% 40%,#33308A,#14164A);color:#F7F1EA}
.gi-g .gal-t em{color:#F2628B}
/* Nous */
.nous{background:#000;color:#F5F5F7}
.nous-h{display:flex;align-items:center;gap:16px;font-size:64px!important}
.nous-h img{width:72px;border-radius:22%;box-shadow:0 16px 36px -12px rgb(191 90 242/.7)}
.nous .pitch em{color:#D07BFF}
.duo{gap:26px}.duo .b{transform:translateY(-30px)}
.nous .op-ph{background:radial-gradient(50% 55% at 50% 50%,rgb(191 90 242/.28),transparent 70%)}
.nous-g{background:radial-gradient(60% 60% at 50% 45%,#1C1426,#000);color:#F5F5F7}
/* Concept Chassis */
.cc{background:#253262;color:#F4F2EC}
.cc-logo svg{width:230px;height:auto}
.cc .pitch em{color:#F3E255}
.cc-g{background:radial-gradient(80% 80% at 40% 40%,#33468A,#1A244B);color:#F4F2EC;flex-direction:row;gap:70px;align-items:center}
.cc-site{position:relative;width:560px}
.cc-ph{position:absolute;right:-34px;bottom:-40px}
.cc-side{width:320px;display:grid;gap:10px}
.ba{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ba figure{position:relative}.ba img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:10px;display:block}
.ba figcaption{position:absolute;left:8px;top:8px;background:rgb(0 0 0/.55);color:#fff;font-size:10px;font-weight:600;padding:4px 8px;border-radius:99px;opacity:1}
.note.l{text-align:left}
.cat{display:grid;grid-template-columns:80px 80px 1fr;gap:10px;align-items:center;margin-top:6px}
.cat img{width:100%;border-radius:4px;box-shadow:0 12px 20px -10px rgb(0 0 0/.6)}
.cat img:nth-child(2){transform:rotate(4deg)}
.cat p{font-size:11.5px;line-height:1.4;opacity:.8}.cat b{display:block;font-size:14px;color:#F3E255}
/* Maison Mariage */
.mm{background:#243B1F;color:#F3EBD8}
.mm .op-t h2{font-family:Co;font-weight:500;font-size:60px;letter-spacing:-.01em}
.mm .pitch{font-family:Co;font-weight:500;font-size:28px;line-height:1.1}
.mm .pitch em{color:#D9BC7A}
.mm-ecu{width:92px}
.mm-g{background:#1C2F18;color:#F3EBD8;flex-direction:row;gap:34px;padding-bottom:70px}
.mm-grid{display:grid;grid-template-columns:260px 200px;grid-template-rows:170px 170px;gap:12px}
.mm-grid figure{position:relative;border-radius:10px;overflow:hidden}
.mm-grid img{width:100%;height:100%;object-fit:cover;display:block}
.mm-grid figcaption{position:absolute;left:10px;bottom:8px;color:#fff;font:500 15px/1 Co;opacity:1;text-shadow:0 1px 6px rgb(0 0 0/.6);text-align:left}
.mm-grid .d{grid-row:1/span 2;grid-column:2}.mm-grid .a{grid-column:1;grid-row:1}.mm-grid .b{grid-column:1;grid-row:2}
.mm-grid .c{display:none}
.mm-ph{display:grid;justify-items:center;gap:12px}
.mm-ph figcaption b{font-family:Co;font-size:19px;color:#D9BC7A}
.mm-g .note{position:absolute;bottom:40px;left:0;right:0}
/* contact */
.ct{padding:0;display:grid;grid-template-columns:1fr 1fr;align-items:center;background:#141DBE;color:#EDEDEF}
.ct-t{padding:48px 52px 64px;height:100%;display:flex;flex-direction:column;justify-content:space-between}
.ct h2{font-size:72px;letter-spacing:-.055em}
.ct h2 span{color:#F2A6C0}
.ct-l{display:grid;gap:10px}
.ct-l a,.ct-l p{display:grid;gap:2px;color:#fff;text-decoration:none;font-size:20px;font-weight:600;letter-spacing:-.02em}
.ct-l span{font:600 10px/1 Inter;letter-spacing:.14em;text-transform:uppercase;opacity:.6}
.ct-card{margin-right:52px;background:#fff;color:#1D1D1F;border-radius:22px;padding:26px 28px;box-shadow:0 40px 80px -30px rgb(0 0 0/.55);transform:rotate(-3deg)}
.bp-k{font:700 10px/1 Inter;letter-spacing:.16em;text-transform:uppercase;color:#141DBE}
.bp-r{display:grid;grid-template-columns:1fr 50px 1fr;align-items:center;gap:10px;margin:18px 0;padding-bottom:18px;border-bottom:1.5px dashed rgb(0 0 0/.18)}
.bp-r svg{width:40px;color:#141DBE}
.bp-r span,.bp-g span{display:block;font:600 9px/1 Inter;letter-spacing:.12em;text-transform:uppercase;color:#86868B;margin-bottom:6px}
.bp-r b{display:block;font-size:40px;letter-spacing:-.04em;line-height:1}
.bp-r em{font-style:normal;font-size:12px;color:#6E6E73}
.bp-r div:last-child{text-align:right}
.bp-g{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.bp-g div:last-child{grid-column:span 2}
.bp-g b{font-size:15px;letter-spacing:-.01em}
.ai{position:absolute;left:52px;right:52px;bottom:40px;font-size:10.5px;opacity:.6}
`;

(async () => {
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Cleyton Silva — Portfolio 2026</title><style>${css}</style></head><body>${pages.join('\n')}</body></html>`;
  const tmp = path.join(IMG, '..', 'portfolio.html');
  fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + tmp, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.pdf({ path: OUT, width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
  await b.close();
  console.log('pages', pages.length, OUT, (fs.statSync(OUT).size / 1e6).toFixed(1) + ' MB');
})();
