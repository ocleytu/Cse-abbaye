// Builds the portfolio PDF from the site's own content: one full "board" per page (1440×1080),
// like a presentation board. French, as the site.
// Usage: python3 scripts/pdf/prep.py <img_dir> && node scripts/pdf/build.cjs <img_dir> <out.pdf>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const root = path.join(__dirname, '..', '..');
const IMG = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3] || 'portfolio.pdf');
const fv = (pkg, file) => 'file://' + path.join(root, 'node_modules/@fontsource-variable', pkg, 'files', file);
const fl = (file) => 'file://' + path.join(__dirname, 'fonts', file);
const im = (k, ext = 'jpg') => 'file://' + path.join(IMG, `${k}.${ext}`);
const ccLogo = fs.readFileSync(path.join(root, 'src/assets/concept-chassis/logo-blanc.svg'), 'utf8').replace(/<title>.*?<\/title>/, '');

const MARK = '<svg class="mk" viewBox="-50 -50 100 100"><g transform="translate(-6 -4)"><path d="M25 -21A32.5 32.5 0 1 0 25 21" fill="none" stroke="currentColor" stroke-width="15"/><circle cx="40" cy="31" r="9.5" fill="currentColor"/></g></svg>';
const GRAIN = `url(${im('grain', 'png')})`;
const ICON = {
  id: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>',
  web: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18"/><circle cx="6.2" cy="6.8" r=".9" fill="currentColor" stroke="none"/><circle cx="9" cy="6.8" r=".9" fill="currentColor" stroke="none"/>',
  vid: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="m10.6 9.2 4 2.8-4 2.8z" fill="currentColor"/>',
  print: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 12.5h6M9 16h4"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor" stroke="none"/>',
  chat: '<path d="M4 18.5 5.3 15A7.5 7.5 0 1 1 8.5 18z" />',
};
const ic = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24">${ICON[k]}</svg>`;
const phone = (k, cls = '', w = 220) => `<div class="ph ${cls}" style="--w:${w}px"><div class="ph-s"><img src="${im(k)}"></div><i class="isl"></i></div>`;
const browser = (k, url, cls = '') => `<div class="br ${cls}"><div class="br-bar"><i></i><i></i><i></i>${url ? `<span>${url}</span>` : ''}</div><img src="${im(k)}"></div>`;
const tape = (style) => `<i class="tape" style="${style}"></i>`;
// A round ink stamp, as on the site's passport visas.
let sid = 0;
const stamp = (top, bottom, color, style) => { sid++; return `<svg class="stamp" viewBox="0 0 200 200" style="color:${color};${style}"><defs><path id="st${sid}" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0"/></defs><circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="100" cy="100" r="56" fill="none" stroke="currentColor" stroke-width="2.5"/><text font-family="Inter" font-weight="700" font-size="17" letter-spacing="3" fill="currentColor"><textPath href="#st${sid}">${top} • ${bottom} •</textPath></text><path transform="translate(100 100)" fill="currentColor" d="M0 -22 6.5 -7 22.5 -6.8 9.8 3.2 14.3 19.5 0 10 -14.3 19.5 -9.8 3.2 -22.5 -6.8 -6.5 -7z"/></svg>`; };
const panel = ({ tag, title, cls = '', text, chips, url, place }) => `
  <div class="pn ${cls}">
    <p class="pill">${tag}</p>
    <h2 class="pn-t">${title}</h2>
    ${text.map((t) => `<p class="pn-p">${t}</p>`).join('')}
    <ul class="chips">${chips.map((c) => `<li>${c}</li>`).join('')}</ul>
    <p class="pn-f">${url ? `<a href="https://${url}">${url} ↗</a>` : ''}<span>${place}</span></p>
  </div>`;
let n = 0;
const foot = (dark = true) => { n++; return `<div class="ft ${dark ? 'ftd' : ''}"><span>${MARK} Cleyton Silva · Portfolio 2026</span><span>${String(n).padStart(2, '0')}</span></div>`; };

const pages = [];

// 1 — cover: a passport, a boarding pass and the five visas
pages.push(`<section class="pg cover">
  <p class="brand">${MARK} Cleyton.</p>
  <div class="cv-desk">
    <div class="pass-cv"><img src="${im('pass')}"></div>
    <div class="bp">
      <p class="bp-k">Carte d’embarquement · Portfolio 2026</p>
      <div class="bp-r"><div><span>De</span><b>GYN</b><em>Goiânia</em></div><svg viewBox="0 0 40 16"><path d="M0 8h36M30 2l7 6-7 6" fill="none" stroke="currentColor" stroke-width="2"/></svg><div><span>À</span><b>PAR</b><em>Près de Paris</em></div></div>
      <div class="bp-g"><div><span>Passager</span><b>Cleyton Silva</b></div><div><span>Classe</span><b>Design · Vidéo</b></div><div><span>Escales</span><b>5 projets</b></div></div>
    </div>
    ${stamp('CSE', 'CERNAY', '#7FD1A8', 'width:170px;left:600px;top:40px;transform:rotate(-14deg)')}
    ${stamp('GINGA', 'EUROPE', '#F7A8C4', 'width:140px;left:20px;top:560px;transform:rotate(12deg)')}
    ${stamp('NOUS', 'PARIS', '#D9A8FF', 'width:130px;left:150px;top:690px;transform:rotate(-8deg)')}
    ${stamp('CONCEPT CHASSIS', 'ASSE', '#F3E255', 'width:160px;left:440px;top:-40px;transform:rotate(18deg)')}
    ${stamp('MAISON MARIAGE', 'PARIS', '#E7CF97', 'width:150px;left:-30px;top:40px;transform:rotate(-20deg)')}
  </div>
  <div class="cv-t">
    <p class="script pink">portfolio 2026</p>
    <h1>Cleyton<span>.</span></h1>
    <p class="cv-s">Designer et vidéaste · Paris</p>
    <p class="cv-l">Logo, site, vidéo, imprimé. Une seule personne, du premier croquis à la mise en ligne.</p>
  </div>
  ${foot()}
</section>`);

// 2 — about
pages.push(`<section class="pg about">
  <div class="spray s1"></div><div class="spray s2"></div>
  <div class="ab-photo"><img src="${im('me')}"></div>
  <div class="hello"><p>Olá, eu sou</p><b>Cleyton</b></div>
  <div class="ab-col">
    <div class="box">
      <h2 class="script">À propos.</h2>
      <p class="ab-h">Salut, moi c’est Cleyton Silva.</p>
      <p>Designer freelance près de Paris. Logo, site, vidéo et imprimé : une seule personne, du premier croquis à la mise en ligne.</p>
      <p>Né à Goiânia. Design et vidéo au Brésil, production entre Paris et la Belgique, puis l’hôtellerie de luxe : le sens du détail.</p>
    </div>
    <div class="box two">
      <div><h2 class="script">Services.</h2>
        <ul class="svl">
          <li>${ic('id')}<b>Identité visuelle</b><span>Logo, couleurs, typographies, charte.</span></li>
          <li>${ic('web')}<b>Site web</b><span>Mobile d’abord, multilingue, avec devis ou simulateur.</span></li>
          <li>${ic('vid')}<b>Vidéo et réseaux</b><span>Reels, modèles de posts, Meta et Google Ads.</span></li>
          <li>${ic('print')}<b>Imprimé</b><span>Catalogue, cartes, affiches, journal.</span></li>
        </ul></div>
      <div><h2 class="script">Contact.</h2>
        <p class="ct-l">cleytonpaim@gmail.com<br>@ocleytu<br>FR · PT · EN</p>
        <h2 class="script sm">Outils.</h2>
        <p class="tools"><b>Ps</b><b>Vidéo</b><b>Meta Ads</b><b>Google Ads</b><b>IA</b></p></div>
    </div>
    <div class="box">
      <h2 class="script">Parcours.</h2>
      <ol class="tl">
        <li><span>Depuis 2024</span><b>Hôtellerie de luxe</b><em>Abbaye des Vaux de Cernay. Élu et trésorier du CSE en 2026.</em></li>
        <li><span>2023 – 2024</span><b>Olha o Clic</b><em>Cogérant : marketing et vidéo.</em></li>
        <li><span>2022 – 2023</span><b>RMT Marketing Esportivo</b><em>Designer et vidéaste.</em></li>
      </ol>
    </div>
  </div>
  ${foot(false)}
</section>`);

// 3 — the wall of projects
pages.push(`<section class="pg wall">
  <h2 class="script wall-t">Mes projets.</h2>
  <p class="wall-s">Cinq projets. Cinq univers.</p>
  <div class="stk st-cse">${tape('left:38%;top:-14px;transform:rotate(-4deg)')}<img src="${im('cse-q-green', 'png')}"><b class="serif">CSE de l’Abbaye</b><span>Site web + journal</span></div>
  <div class="stk st-gi">${tape('left:-20px;top:14px;transform:rotate(-40deg)')}${tape('right:-20px;bottom:14px;transform:rotate(-40deg)')}<b class="gi-wm">ginga</b><span>App · prototype</span></div>
  <div class="stk st-nous">${tape('left:36%;top:-14px;transform:rotate(3deg)')}<img src="${im('nous-icon', 'png')}"><b>Nous.</b><span>App · conçue et codée par moi</span></div>
  <div class="stk st-cc">${tape('left:-18px;top:18px;transform:rotate(-36deg)')}${tape('right:-18px;top:18px;transform:rotate(36deg)')}<span class="cc-l">${ccLogo}</span><span>Identité + site</span></div>
  <div class="stk st-mm">${tape('left:38%;top:-14px;transform:rotate(-2deg)')}<img src="${im('mm-ecu', 'png')}"><b class="co">Maison Mariage</b><span>Identité · ma marque</span></div>
  <div class="stk st-x1">${tape('left:30%;top:-12px;transform:rotate(5deg)')}FR · PT · EN</div>
  <div class="stk st-x2">${MARK}<span>fait près de Paris</span></div>
  ${foot(false)}
</section>`);

// 4–5 — CSE
pages.push(`<section class="pg cse-a">
  <div class="bgimg" style="background-image:url(${im('cse-hero')})"></div><div class="shade"></div>
  <div class="cse-col">
    <div class="paper p1"><img src="${im('gz1')}"></div>
    ${stamp('CSE', 'ÉLU 2026', '#B03A2E', 'width:120px;left:300px;top:600px;transform:rotate(-12deg)')}
    ${phone('cse-dem', 'pa', 230)}${phone('cse-res', 'pb', 230)}
    <div class="badge b-cse">${ic('chat')}<span>Le message part par WhatsApp</span></div>
  </div>
  ${panel({ tag: 'Site web + journal | FR', cls: 'pn-cse', title: 'CSE de<br><em>l’Abbaye</em>', text: ['Élu au CSE de l’Abbaye des Vaux de Cernay, j’ai créé son site et son journal pendant mon mandat.', 'Tout le CSE, dans la poche de chaque salarié : les demandes, la Gazette, le budget et la boîte à idées.'], chips: ['Site bilingue', 'Demande par WhatsApp', 'Budget · avantages', 'La Gazette'], url: 'hotelabbayecse.netlify.app', place: 'Cernay-la-Ville · France' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg cse-b">
  <div class="toile" style="background-image:url(${im('toile')})"></div>
  <h3 class="script cse-h">Le site, <em>dans votre main.</em></h3>
  <div class="glass">
    ${browser('cse-site', 'hotelabbayecse.netlify.app', 'cse-br')}
    ${phone('cse-home', 'c1', 200)}${phone('cse-gzm', 'c2', 220)}
  </div>
  <div class="paper p2"><img src="${im('gz2')}"></div>
  <div class="num n1"><b>2</b>langues</div><div class="num n2"><b>4</b>étapes par demande</div><div class="num n3"><b>0</b>donnée stockée</div><div class="num n4"><b>10</b>rubriques</div>
  ${foot(false)}
</section>`);

// 6–7 — Ginga
pages.push(`<section class="pg gi-a">
  <p class="wm">ginga</p>
  <div class="gi-glass">${phone('g-land', 'g1', 220)}${phone('g-jour', 'g2', 250)}${phone('g-chat', 'g3', 220)}</div>
  <span class="fl h1">${ic('heart')}</span><span class="fl h2">${ic('heart')}</span><span class="fl h3">${ic('chat')}</span>
  ${panel({ tag: 'App · prototype | EU · BR', cls: 'pn-gi', title: '<span class="gi-wm">ginga</span>', text: ['Mon app de rencontre pour les Brésiliens d’Europe. Prototype, pas encore lancée.', 'Trois profils par jour. Une semaine pour se voir en vrai.'], chips: ['Nom et logo', 'Univers de couleurs', 'Règles du produit', 'Prototype cliquable'], place: 'Europe · Brésil' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg gi-b">
  <h3 class="script gi-h">De l’accueil <em>au rendez-vous.</em></h3>
  ${phone('g-cartes', 'r1', 215)}${phone('g-rdv', 'r2', 215)}${phone('g-amis', 'r3', 215)}${phone('g-criar', 'r4', 215)}
  <div class="sticker s-a">3 profils<br>par jour</div>
  <div class="sticker s-b">1 semaine<br>pour se voir</div>
  <div class="sticker s-c">Profils<br>vérifiés</div>
  <div class="sticker s-d">Pas de swipe<br>infini</div>
  <p class="note">Prototype, compte de démonstration. Les profils sont fictifs et leurs photos ont été générées par IA.</p>
  ${foot()}
</section>`);

// 8–9 — Nous
pages.push(`<section class="pg nous-a">
  <i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i>
  <div class="nous-icon"><img src="${im('nous-icon', 'png')}"></div>
  ${phone('n-acc', 'na', 250)}${phone('n-mis', 'nb', 230)}
  ${panel({ tag: 'App · conçue et codée par moi | FR', cls: 'pn-nous', title: 'Nous<span>.</span>', text: ['Une web app pour deux, conçue, dessinée et codée par moi. Elle s’installe sur le téléphone et envoie des notifications.', 'Pensée, dessinée et codée de A à Z.'], chips: ['Nom et icône', 'Interface sombre', 'Missions', 'Budget partagé', 'Agenda'], place: 'Paris · France' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg nous-b">
  <i class="orb o4"></i><i class="orb o5"></i>
  <h3 class="script nous-h">Pour deux, <em>tous les jours.</em></h3>
  ${phone('n-bud', 'f1', 230)}${phone('n-age', 'f2', 250)}${phone('n-log', 'f3', 230)}
  <p class="fp p1">Budget partagé</p><p class="fp p2">Agenda à deux</p><p class="fp p3">S’installe comme une app</p><p class="fp p4">Notifications</p>
  <p class="note">Captures faites en mode démo : prénoms et données d’exemple.</p>
  ${foot()}
</section>`);

// 10–11 — Concept Chassis
pages.push(`<section class="pg cc-a">
  <div class="cc-photo" style="background-image:url(${im('cc-amb')})"></div>
  ${browser('cc-site', 'concept-chassis.netlify.app', 'cc-br')}${phone('cc-m', 'cc-ph', 200)}
  ${panel({ tag: 'Identité + site | BE', cls: 'pn-cc', title: `<span class="cc-l">${ccLogo}</span>`, text: ['Fenêtres, portes et volets sur mesure à Asse, en Belgique. Objectif : des demandes de devis.', 'Identité, site, configurateur, catalogue et vidéo : tout, du logo à la mise en ligne.'], chips: ['Logo vectoriel', 'Site FR · NL', '26 pages ville et produit', 'Configurateur', 'Catalogue', 'Reel 21 s'], url: 'concept-chassis.netlify.app', place: 'Asse · Belgique' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg cc-b">
  <h3 class="script cc-h">Choisir, voir, <em>demander un devis.</em></h3>
  <div class="win w1"><img src="${im('cc-7016')}"><p>Anthracite · RAL 7016</p></div>
  <div class="win w2"><img src="${im('cc-9016')}"><p>Blanc · RAL 9016</p></div>
  <div class="win w3"><img src="${im('cc-oak')}"><p>Chêne</p></div>
  <div class="ba"><div class="pol a">${tape('left:36%;top:-12px;transform:rotate(-3deg)')}<img src="${im('cc-av')}"><p>Avant</p></div><div class="pol b">${tape('left:36%;top:-12px;transform:rotate(4deg)')}<img src="${im('cc-ap')}"><p>Après</p></div></div>
  <p class="note ba-n">Ces deux images sont des illustrations générées pour le site, pas un vrai chantier.</p>
  <div class="cat"><img src="${im('cc-cat1')}" class="k1"><img src="${im('cc-cat3')}" class="k2"><p><b>Catalogue</b>6 pages, imprimé et en PDF.</p></div>
  <div class="reel">${phone('cc-reel', '', 190)}<p><b>Reel</b>21 secondes.</p></div>
  ${foot()}
</section>`);

// 12–13 — Maison Mariage
pages.push(`<section class="pg mm-a">
  <div class="motif" style="background-image:url(${im('mm-motif')})"></div>
  <div class="mm-stack">
    <div class="mm-card c1"><img src="${im('mm-conv')}"></div>
    <div class="mm-card c2"><img src="${im('mm-pap')}"></div>
    <img src="${im('mm-sceau', 'png')}" class="mm-seal">
    <img src="${im('mm-ecu', 'png')}" class="mm-crest">
  </div>
  ${panel({ tag: 'Identité · ma marque | FR', cls: 'pn-mm', title: 'Maison<br><em>Mariage</em>', text: ['Ma propre marque : des mariages à Paris pour couples brésiliens.', 'Les balcons de Paris et les feuillages du Brésil, dans un seul motif.'], chips: ['Nom et ton', 'Monogramme', 'Écusson · sceau', 'Motif', 'Papeterie', 'Site PT · EN'], place: 'Paris · France' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg mm-b">
  <div class="motif iv" style="background-image:url(${im('mm-ivoire')})"></div>
  <h3 class="mm-h">Du papier <em>au site.</em></h3>
  <div class="pol q1">${tape('left:38%;top:-12px;transform:rotate(-4deg)')}<img src="${im('mm-caixa')}"><p>Coffret de bienvenue</p></div>
  <div class="pol q2">${tape('left:38%;top:-12px;transform:rotate(3deg)')}<img src="${im('mm-placa')}"><p>Signalétique</p></div>
  <div class="pol q3">${tape('left:38%;top:-12px;transform:rotate(-2deg)')}<img src="${im('mm-selo')}"><p>Sceau</p></div>
  ${browser('mm-colec', '', 'mm-br')}${phone('mm-simu', 'mm-ph', 230)}
  <div class="mm-cap"><p><b>Simulateur de budget</b>Sur le site, en portugais et en anglais.</p><p class="mm-n">Certaines mises en situation ont été générées par IA.</p></div>
  ${foot(false)}
</section>`);

// 14 — thank you: letters cut from each project
pages.push(`<section class="pg merci">
  <div class="letters">
    <span class="l l1">M</span><span class="l l2">e</span><span class="l l3">r</span><span class="l l4">c</span><span class="l l5">i</span><span class="l l6">!</span>
  </div>
  <div class="plate">
    <i class="cord c1"></i><i class="cord c2"></i>
    <p class="script">On lance le vôtre ?</p>
    <ul>
      <li><span>E-mail</span><a href="mailto:cleytonpaim@gmail.com">cleytonpaim@gmail.com</a></li>
      <li><span>Instagram</span><a href="https://instagram.com/ocleytu">@ocleytu</a></li>
      <li><span>Langues</span>FR · PT · EN</li>
    </ul>
    <p class="pl-s">Deux lignes suffisent.</p>
  </div>
  <p class="ai">Certaines images d’ambiance et mises en situation de ce document ont été générées par IA.</p>
  ${foot(false)}
</section>`);

const css = fs.readFileSync(path.join(__dirname, 'boards.css'), 'utf8')
  .replace(/\$INTER/g, fv('inter', 'inter-latin-wght-normal.woff2'))
  .replace(/\$NEWS_I/g, fv('newsreader', 'newsreader-latin-wght-italic.woff2'))
  .replace(/\$NEWS/g, fv('newsreader', 'newsreader-latin-wght-normal.woff2'))
  .replace(/\$CO_I/g, fv('cormorant-garamond', 'cormorant-garamond-latin-wght-italic.woff2'))
  .replace(/\$CO/g, fv('cormorant-garamond', 'cormorant-garamond-latin-wght-normal.woff2'))
  .replace(/\$UNB/g, fv('unbounded', 'unbounded-latin-wght-normal.woff2'))
  .replace(/\$HAND/g, fl('caveat-latin-700-normal.woff2'))
  .replace(/\$MARKER/g, fl('permanent-marker-latin-400-normal.woff2'))
  .replace(/\$GRAIN/g, GRAIN);

(async () => {
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Cleyton Silva — Portfolio 2026</title><style>${css}</style></head><body>${pages.join('\n')}</body></html>`;
  const tmp = path.join(IMG, '..', 'portfolio.html');
  fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1080 } });
  await p.goto('file://' + tmp, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.pdf({ path: OUT, width: '1440px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  await b.close();
  console.log('pages', pages.length, OUT, (fs.statSync(OUT).size / 1e6).toFixed(1) + ' MB');
})();
