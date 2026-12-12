// Builds the portfolio PDF from the site's own content: one full board per page (1440×1080).
// French, as the site. Every surface is solid: no glass, no see-through panels.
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
const ICON = {
  id: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>',
  web: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18"/><circle cx="6.2" cy="6.8" r=".9" fill="currentColor" stroke="none"/><circle cx="9" cy="6.8" r=".9" fill="currentColor" stroke="none"/>',
  vid: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="m10.6 9.2 4 2.8-4 2.8z" fill="currentColor"/>',
  print: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 12.5h6M9 16h4"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor" stroke="none"/>',
  chat: '<path d="M4 18.5 5.3 15A7.5 7.5 0 1 1 8.5 18z" />',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
};
const ic = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24">${ICON[k]}</svg>`;
const phone = (k, cls = '', w = 220) => `<div class="ph ${cls}" style="--w:${w}px"><div class="ph-s"><img src="${im(k)}"></div><i class="isl"></i></div>`;
const browser = (k, url, cls = '') => `<div class="br ${cls}"><div class="br-bar"><i></i><i></i><i></i>${url ? `<span>${url}</span>` : ''}</div><img src="${im(k)}"></div>`;
// A slanted band of repeated words that crosses the board.
const band = (words, cls, style) => `<div class="band ${cls}" style="${style}"><p>${Array(4).fill(words.map((w) => `<span>${w}</span><i>✦</i>`).join('')).join('')}</p></div>`;
let sid = 0;
const stamp = (top, bottom, color, style) => { sid++; return `<svg class="stamp" viewBox="0 0 200 200" style="color:${color};${style}"><defs><path id="st${sid}" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0"/></defs><circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="100" cy="100" r="56" fill="none" stroke="currentColor" stroke-width="2.5"/><text font-family="Inter" font-weight="700" font-size="17" letter-spacing="3" fill="currentColor"><textPath href="#st${sid}">${top} • ${bottom} •</textPath></text><path transform="translate(100 100)" fill="currentColor" d="M0 -22 6.5 -7 22.5 -6.8 9.8 3.2 14.3 19.5 0 10 -14.3 19.5 -9.8 3.2 -22.5 -6.8 -6.5 -7z"/></svg>`; };
const GI = (cls = '') => `<svg class="gi-wm ${cls}" viewBox="0 0 330 110"><text x="0" y="82" font-family="Unb" font-weight="700" font-size="104" letter-spacing="-6">${[['g', '#DA401D'], ['i', '#D82A3D'], ['n', '#D7135E'], ['g', '#AA1F94'], ['a', '#7D2ACA']].map(([l, c]) => `<tspan fill="${c}">${l}</tspan>`).join('')}</text></svg>`;
const panel = ({ tag, title, cls = '', text, chips, url, place, top = '' }) => `
  <div class="pn ${cls}">
    <p class="pill">${tag}</p>
    ${top}
    <h2 class="pn-t">${title}</h2>
    ${text.map((t) => `<p class="pn-p">${t}</p>`).join('')}
    <ul class="chips">${chips.map((c) => `<li>${c}</li>`).join('')}</ul>
    <p class="pn-f">${url ? `<a href="https://${url}">${url} ↗</a>` : '<span></span>'}<span>${place}</span></p>
  </div>`;
const big = (n) => `<p class="big">${n}</p>`;
let n = 0;
const foot = (dark = true) => { n++; return `<div class="ft ${dark ? 'ftd' : ''}"><span>${MARK} Cleyton Silva · Portfolio 2026</span><span>${String(n).padStart(2, '0')} / 14</span></div>`; };

const pages = [];

// 1 — cover: who, what, and the work, at a glance
pages.push(`<section class="pg cine cover" style="background-image:url(${im('stage-cover')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Act I · Le générique</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  <div class="cv-t">
    <p class="cv-kick"><i></i>Designer & video maker · Paris</p><p class="cv-meta">Portfolio 2026 <i>•</i> FR · PT · EN</p>
    <h1>Cleyton<br><span>Silva.</span></h1>
    <p class="cv-claim">Logo, site, vidéo, imprimé. <em>Une seule personne.</em> <b>Une seule image.</b></p>
    <p class="cv-sub">Pour petites entreprises et marques. Vous testez tout avant de valider.</p>
    <div class="cv-cta"><a class="b1" href="mailto:cleytonpaim@gmail.com">cleytonpaim@gmail.com ${ic('arrow')}</a><a class="b2" href="https://instagram.com/ocleytu">@ocleytu</a></div>
  </div>
  <div class="mosaic">
    <div class="mc">
      <figure class="tl" style="height:230px"><img src="${im('cse-hero')}"><figcaption>01 · CSE de l’Abbaye</figcaption></figure>
      <figure class="tl" style="height:250px"><img src="${im('cc-site')}" style="object-position:top"><figcaption>04 · Concept Chassis</figcaption></figure>
      <figure class="tl" style="height:240px"><img src="${im('mm-conv')}"><figcaption>05 · Maison Mariage</figcaption></figure>
    </div>
    <div class="mc mc2">
      <figure class="tl" style="height:440px"><img src="${im('g-jour')}" style="object-position:top"><figcaption>02 · Ginga</figcaption></figure>
      <figure class="tl" style="height:440px"><img src="${im('n-acc')}" style="object-position:top"><figcaption>03 · Nous</figcaption></figure>
    </div>
  </div>
  <ul class="proof">
    <li><b>5</b><span>projets présentés,<br>du logo au site</span></li>
    <li><b>2</b><span>sites en ligne<br>à visiter</span></li>
    <li><b>3</b><span>langues de travail :<br>FR · PT · EN</span></li>
    <li><b>1</b><span>seul interlocuteur,<br>de A à Z</span></li>
  </ul>
  ${foot()}
</section>`);

// 2 — the offer, shot like a film: four scenes and a three-step timeline
const svc = [
  ['sc-id', 'Branding', 'Identité visuelle', 'On vous reconnaît au premier regard.', 'Logo, couleurs, typographies, charte.', ['Concept Chassis', 'Maison Mariage', 'Ginga']],
  ['sc-web', 'Website', 'Site web', 'Vos clients vous trouvent, comprennent et vous écrivent.', 'Mobile d’abord, multilingue, avec devis ou simulateur.', ['CSE', 'Concept Chassis', 'Maison Mariage']],
  ['sc-vid', 'Video', 'Vidéo et réseaux', 'Des vidéos montées pour être regardées jusqu’au bout.', 'Reels, modèles de posts, Meta et Google Ads.', ['Concept Chassis']],
  ['sc-print', 'Print', 'Imprimé', 'Des supports qu’on a envie de garder.', 'Catalogue, cartes, affiches, journal.', ['La Gazette', 'Catalogue', 'Papeterie']],
];
pages.push(`<section class="pg cine offer2" style="background-image:url(${im('stage')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Act II · L’offre</span><span>Portfolio 2026</span></div>
  <p class="c-kick">What I do · pour vous</p>
  <h2 class="o2-t">Tout ce qu’il faut<br>pour <em>être remarqué.</em></h2>
  <p class="o2-s">Quatre métiers, une seule personne. Votre image reste la même partout, du logo à la vidéo.</p>
  <ul class="frames">${svc.map(([k, tag, t, p, d, seen], i) => `<li>
    <div class="fr-img"><img src="${im(k)}"><span class="fr-sc">Scene 0${i + 1}</span><span class="fr-tag">${tag}</span></div>
    <div class="fr-b"><h3>${t}</h3><p class="fr-p">${p}</p><p class="fr-d">${d}</p><p class="fr-seen"><span>Seen in</span>${seen.join(' · ')}</p></div>
  </li>`).join('')}</ul>
  <div class="tline">
    <h3>Trois étapes.<br><em>Aucune surprise.</em></h3>
    <ol>
      <li><b>01</b><h4>On en parle</h4><p>Votre activité et ce qui vous manque.</p></li>
      <li><b>02</b><h4>Vous testez un prototype</h4><p>Sur votre téléphone, et on ajuste.</p></li>
      <li><b>03</b><h4>On met en ligne</h4><p>Le site publié et vos fichiers sources.</p></li>
    </ol>
  </div>
  <div class="lb lb-b"></div>
  ${foot()}
</section>`);


// 3 — about and contents
pages.push(`<section class="pg cine about2" style="background-image:url(${im('stage-ink')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Act III · Behind the camera</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  <div class="a2-ph"><img src="${im('me-bw')}"><p class="a2-cap"><b>Cleyton Silva</b>Né à Goiânia · vit près de Paris</p></div>
  <div class="hello"><p>Olá, eu sou</p><b>Cleyton</b></div>
  <div class="a2-t">
    <p class="kick">About me</p>
    <h2>Une seule personne, du premier croquis <em>à la mise en ligne.</em></h2>
    <p class="a2-b">Design et vidéo au Brésil, production entre Paris et la Belgique, puis l’hôtellerie de luxe : le sens du détail.</p>
    <ol class="a2-tl">
      <li><span>Depuis 2024</span><b>Hôtellerie de luxe</b><em>Abbaye des Vaux de Cernay. Élu et trésorier du CSE en 2026.</em></li>
      <li><span>2023 – 2024</span><b>Olha o Clic</b><em>Cogérant : marketing et vidéo.</em></li>
      <li><span>2022 – 2023</span><b>RMT Marketing Esportivo</b><em>Designer et vidéaste.</em></li>
    </ol>
    <p class="a2-tools"><span>Toolkit</span>Photoshop · montage vidéo · Meta Ads · Google Ads · IA pour prototyper vite</p>
    <p class="a2-k">The line-up · au sommaire</p>
    <div class="toc2">
      <div class="tc tc-cse"><p>01</p><img src="${im('cse-q-flat', 'png')}"><b>CSE</b><span>p. 04</span></div>
      <div class="tc tc-gi"><p>02</p>${GI()}<b>Ginga</b><span>p. 06</span></div>
      <div class="tc tc-nous"><p>03</p><img src="${im('nous-icon', 'png')}" class="ni"><b>Nous</b><span>p. 08</span></div>
      <div class="tc tc-cc"><p>04</p><span class="cc-l">${ccLogo}</span><b>Concept Chassis</b><span>p. 10</span></div>
      <div class="tc tc-mm"><p>05</p><img src="${im('mm-ecu-dk', 'png')}"><b>Maison Mariage</b><span>p. 12</span></div>
    </div>
  </div>
  ${foot()}
</section>`);


// 4–5 — CSE
pages.push(`<section class="pg cine pa cse-a" style="background-image:url(${im('stage-cse')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 01 · CSE de l’Abbaye</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  ${big('01')}
  <div class="disc"></div>
  ${band(['Site bilingue', 'Demande par WhatsApp', 'La Gazette', 'Budget'], 'bd-cse', 'top:790px;transform:rotate(-6deg)')}
  <div class="paper p1"><img src="${im('gz1')}"></div>
  ${phone('cse-dem', 'pa1', 250)}${phone('cse-res', 'pa2', 250)}
  <div class="badge b-cse">${ic('chat')}<span>Le message part<br>par WhatsApp</span></div>
  ${panel({ tag: 'Site web + journal · FR', cls: 'pn-cse', top: `<div class="pn-img"><img src="${im('cse-hero')}"></div>`, title: 'CSE de <em>l’Abbaye</em>', text: ['Élu au CSE de l’Abbaye des Vaux de Cernay, j’ai créé son site et son journal pendant mon mandat.', 'Tout le CSE dans la poche de chaque salarié : demandes, Gazette, budget, boîte à idées.'], chips: ['Site bilingue', 'Demande par WhatsApp', 'Budget · avantages', 'La Gazette'], url: 'hotelabbayecse.netlify.app', place: 'Cernay-la-Ville' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg cine cse-b" style="background-image:url(${im('stage-cse')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 01 · Le site</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  <h3 class="bt">Le site, <em>dans votre main.</em></h3>
  <div class="blk">
    ${browser('cse-site', 'hotelabbayecse.netlify.app', 'cse-br')}
  </div>
  ${phone('cse-home', 'c1', 210)}${phone('cse-gzm', 'c2', 230)}
  <div class="paper p2"><img src="${im('gz2')}"></div>
  <div class="nums"><div><b>2</b>langues</div><div><b>4</b>étapes par demande</div><div><b>0</b>donnée stockée</div><div><b>10</b>rubriques</div></div>
  ${foot()}
</section>`);

// 6–7 — Ginga
pages.push(`<section class="pg cine pa gi-a" style="background-image:url(${im('stage-gi')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 02 · Ginga</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  ${big('02')}
  <div class="disc"></div>
  ${band(['3 profils par jour', '1 semaine pour se voir', 'Profils vérifiés'], 'b-gi', 'top:820px;transform:rotate(5deg)')}
  ${phone('g-land', 'g1', 230)}${phone('g-jour', 'g2', 260)}${phone('g-chat', 'g3', 230)}
  <span class="fl h1">${ic('heart')}</span><span class="fl h3">${ic('chat')}</span>
  ${panel({ tag: 'App · prototype · EU · BR', cls: 'pn-gi', title: GI(), text: ['Mon app de rencontre pour les Brésiliens d’Europe. Prototype, pas encore lancée.', 'Trois profils par jour. Une semaine pour se voir en vrai.'], chips: ['Nom et logo', 'Univers de couleurs', 'Règles du produit', 'Prototype cliquable'], place: 'Europe · Brésil' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg cine gi-b" style="background-image:url(${im('stage-gi')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 02 · Le parcours</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  <h3 class="bt c">De l’accueil <em>au rendez-vous.</em></h3>
  <div class="rail"></div>
  ${phone('g-cartes', 'r1', 225)}${phone('g-rdv', 'r2', 225)}${phone('g-amis', 'r3', 225)}${phone('g-criar', 'r4', 225)}
  <div class="sticker s-a">3 profils<br>par jour</div>
  <div class="sticker s-b">1 semaine<br>pour se voir</div>
  <div class="sticker s-c">Profils<br>vérifiés</div>
  <div class="sticker s-d">Pas de swipe<br>infini</div>
  <p class="note">Prototype, compte de démonstration. Les profils sont fictifs et leurs photos ont été générées par IA.</p>
  ${foot()}
</section>`);

// 8–9 — Nous
pages.push(`<section class="pg cine pa nous-a" style="background-image:url(${im('stage-nous')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 03 · Nous</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  ${big('03')}
  <div class="disc"></div>
  ${band(['Missions', 'Budget partagé', 'Agenda', 'Notifications'], 'b-nous', 'top:840px;transform:rotate(-4deg)')}
  <div class="nous-icon"><img src="${im('nous-icon', 'png')}"></div>
  ${phone('n-acc', 'na', 255)}${phone('n-mis', 'nb', 235)}
  ${panel({ tag: 'App · conçue et codée par moi · FR', cls: 'pn-nous', title: 'Nous<span>.</span>', text: ['Une web app pour deux, conçue, dessinée et codée par moi. Elle s’installe sur le téléphone et envoie des notifications.', 'Pensée, dessinée et codée de A à Z.'], chips: ['Nom et icône', 'Interface sombre', 'Missions', 'Budget partagé', 'Agenda'], place: 'Paris' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg cine nous-b" style="background-image:url(${im('stage-nous')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 03 · Au quotidien</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  <h3 class="bt">Pour deux, <em>tous les jours.</em></h3>
  <div class="ring"></div>
  ${phone('n-bud', 'f1', 235)}${phone('n-age', 'f2', 255)}${phone('n-log', 'f3', 235)}
  <p class="fp p1">Budget partagé</p><p class="fp p2">Agenda à deux</p><p class="fp p3">S’installe comme une app</p><p class="fp p4">Notifications</p>
  <p class="note">Captures faites en mode démo : prénoms et données d’exemple.</p>
  ${foot()}
</section>`);

// 10–11 — Concept Chassis
pages.push(`<section class="pg cine pa cc-a" style="background-image:url(${im('stage-cc')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 04 · Concept Chassis</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  ${big('04')}
  <div class="disc"></div>
  ${band(['Site FR · NL', 'Configurateur', 'Catalogue', 'Reel 21 s'], 'b-cc', 'top:850px;transform:rotate(4deg)')}
  ${browser('cc-site', 'concept-chassis.netlify.app', 'cc-br')}${phone('cc-m', 'cc-ph', 210)}
  ${panel({ tag: 'Identité + site · BE', cls: 'pn-cc', title: `<span class="cc-l">${ccLogo}</span>`, text: ['Fenêtres, portes et volets sur mesure à Asse, en Belgique. Objectif : des demandes de devis.', 'Identité, site, configurateur, catalogue et vidéo : du logo à la mise en ligne.'], chips: ['Logo vectoriel', 'Site FR · NL', '26 pages ville et produit', 'Configurateur', 'Catalogue', 'Reel 21 s'], url: 'concept-chassis.netlify.app', place: 'Asse · Belgique' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg cine cc-b">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 04 · Le devis</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  <h3 class="bt">Choisir, voir, <em>demander un devis.</em></h3>
  <div class="win w1"><img src="${im('cc-7016')}"><p>Anthracite · RAL 7016</p></div>
  <div class="win w2"><img src="${im('cc-9016')}"><p>Blanc · RAL 9016</p></div>
  <div class="win w3"><img src="${im('cc-oak')}"><p>Chêne</p></div>
  <div class="pol a"><img src="${im('cc-av')}"><p>Avant</p></div><div class="pol b"><img src="${im('cc-ap')}"><p>Après</p></div>
  <p class="note ba-n">Ces deux images sont des illustrations générées pour le site, pas un vrai chantier.</p>
  <div class="cat"><img src="${im('cc-cat1')}" class="k1"><img src="${im('cc-cat3')}" class="k2"></div>
  <p class="cap c-cat"><b>Catalogue</b>6 pages, imprimé et en PDF.</p>
  ${phone('cc-reel', 'reel', 200)}
  <p class="cap c-reel"><b>Reel</b>21 secondes.</p>
  ${foot()}
</section>`);

// 12–13 — Maison Mariage
pages.push(`<section class="pg cine pa mm-a" style="background-image:url(${im('stage-mm')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 05 · Maison Mariage</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  ${big('05')}
  <div class="disc" style="background-image:url(${im('mm-motif')})"></div>
  ${band(['Monogramme', 'Écusson', 'Motif', 'Papeterie', 'Site PT · EN'], 'b-mm', 'top:880px;transform:rotate(-3deg)')}
  <div class="mm-card c1"><img src="${im('mm-conv')}"></div>
  <div class="mm-card c2"><img src="${im('mm-pap')}"></div>
  <img src="${im('mm-sceau-dk', 'png')}" class="mm-seal">
  ${panel({ tag: 'Identité · ma marque · FR', cls: 'pn-mm', top: `<img src="${im('mm-ecu-lt', 'png')}" class="pn-crest">`, title: 'Maison <em>Mariage</em>', text: ['Ma propre marque : des mariages à Paris pour couples brésiliens.', 'Les balcons de Paris et les feuillages du Brésil, dans un seul motif.'], chips: ['Nom et ton', 'Monogramme', 'Écusson · sceau', 'Motif', 'Papeterie', 'Site PT · EN'], place: 'Paris' })}
  ${foot()}
</section>`);
pages.push(`<section class="pg cine mm-b" style="background-image:url(${im('stage-mm')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Scene 05 · Du papier au site</span><span>Portfolio 2026</span></div><div class="lb lb-b"></div>
  <div class="mm-side" style="background-image:url(${im('mm-ivoire')})"></div>
  <h3 class="bt mm">Du papier <em>au site.</em></h3>
  <div class="pol q1"><img src="${im('mm-caixa')}"><p>Coffret de bienvenue</p></div>
  <div class="pol q2"><img src="${im('mm-placa')}"><p>Signalétique</p></div>
  <div class="pol q3"><img src="${im('mm-selo')}"><p>Sceau</p></div>
  ${browser('mm-colec', '', 'mm-br')}${phone('mm-simu', 'mm-ph', 235)}
  <div class="mm-cap"><p><b>Simulateur de budget</b>Sur le site, en portugais et en anglais.</p><p class="mm-n">Certaines mises en situation ont été générées par IA.</p></div>
  ${foot()}
</section>`);

// 14 — the closing poster
pages.push(`<section class="pg cine poster" style="background-image:url(${im('poster')})">
  <div class="lb lb-t"><span>Cleyton Silva présente</span><span>Final act</span><span>Portfolio 2026</span></div>
  <p class="c-kick">Coming soon · votre projet</p>
  <h2 class="ps-t">On lance<br><em>le vôtre ?</em></h2>
  <div class="nx"><span>Scene 06</span><b>Votre projet</b><em>ici, bientôt.</em></div>
  <p class="ps-s">Deux lignes suffisent. En français, portugais ou anglais.</p>
  <div class="ps-cta">
    <a class="m" href="mailto:cleytonpaim@gmail.com"><span>Let’s talk</span><em class="ml">cleytonpaim@gmail.com ${ic('arrow')}</em></a>
    <a class="i" href="https://instagram.com/ocleytu"><span>Instagram</span>@ocleytu</a>
  </div>
  <ol class="ps-prog">
    <li><b>01</b>Un échange sur votre activité</li>
    <li><b>02</b>Un prototype à tester sur votre téléphone</li>
    <li><b>03</b>Le site publié et vos fichiers sources</li>
  </ol>
  <div class="billing">
    <p>A <b>Cleyton&nbsp;Silva</b> production · Starring <b>votre&nbsp;marque</b></p>
    <p>Identité visuelle <b>Cleyton&nbsp;Silva</b> · Site web <b>Cleyton&nbsp;Silva</b> · Vidéo et réseaux <b>Cleyton&nbsp;Silva</b> · Imprimé <b>Cleyton&nbsp;Silva</b></p>
    <p class="b2">Tourné près de Paris · En français, portugais et anglais · Thanks for watching</p>
  </div>
  <div class="lb lb-b"><span class="ai2">Certaines images d’ambiance et mises en situation de ce document ont été générées par IA.</span></div>
  ${foot()}
</section>`);


const css = fs.readFileSync(path.join(__dirname, 'boards.css'), 'utf8')
  .replace(/\$INTER/g, fv('inter', 'inter-latin-wght-normal.woff2'))
  .replace(/\$NEWS_I/g, fv('newsreader', 'newsreader-latin-wght-italic.woff2'))
  .replace(/\$NEWS/g, fv('newsreader', 'newsreader-latin-wght-normal.woff2'))
  .replace(/\$CO_I/g, fv('cormorant-garamond', 'cormorant-garamond-latin-wght-italic.woff2'))
  .replace(/\$CO/g, fv('cormorant-garamond', 'cormorant-garamond-latin-wght-normal.woff2'))
  .replace(/\$UNB/g, fv('unbounded', 'unbounded-latin-wght-normal.woff2'))
  .replace(/\$HAND/g, fl('caveat-latin-700-normal.woff2'))
  .replace(/\$MARKER/g, fl('permanent-marker-latin-400-normal.woff2'));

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
