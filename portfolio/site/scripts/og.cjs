// Generates the 1200x630 share images in public/og/ (run: node scripts/og.cjs).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');
const root = path.resolve(__dirname, '..');
const a = (p) => 'file://' + path.join(root, 'src/assets', p);
const font = 'file://' + path.join(root, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
const star = '<svg viewBox="-24 -24 48 48" width="56" height="56"><g fill="currentColor"><rect x="-3" y="-22" width="6" height="44"/><rect x="-3" y="-22" width="6" height="44" transform="rotate(45)"/><rect x="-3" y="-22" width="6" height="44" transform="rotate(90)"/><rect x="-3" y="-22" width="6" height="44" transform="rotate(135)"/></g></svg>';
const cards = [
  { f: 'home', bg: '#141DBE', ink: '#EDEDEF', title: 'Cleyton.', sub: 'Designer et vidéaste · Paris', img: a('profil/cleyton.webp') },
  { f: 'concept-chassis', bg: '#253262', ink: '#F4F2EC', title: 'Concept Chassis', sub: 'Identité, site et vidéo · Belgique', img: a('concept-chassis/amb-salle.webp') },
  { f: 'maison-mariage', bg: '#243B1F', ink: '#F3EBD8', title: 'Maison Mariage', sub: 'Marque de mariage · Paris', img: a('maison-mariage/motif-vert.jpg') },
  { f: 'ginga', bg: '#1C1F5E', ink: '#F7F1EA', title: 'Ginga', sub: 'App de rencontre · prototype', img: a('ginga/ginga-carte.webp'), contain: true },
  { f: 'cleuber-carlos', bg: '#0B1B3F', ink: '#EEF3FA', title: 'Cleuber Carlos', sub: 'Portail d’actualités · Goiás', img: a('cleuber-carlos/site-hero.webp') },
  { f: 'cse-abbaye', bg: '#F7F2E8', ink: '#143625', title: 'CSE de l’Abbaye', sub: 'Gazette et site · Cernay-la-Ville', img: a('cse/cse-hero.webp') },
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const c of cards) {
    const html = `<!doctype html><style>@font-face{font-family:I;src:url(${font})}
      *{margin:0}body{width:1200px;height:630px;display:grid;grid-template-columns:600px 600px;background:${c.bg};color:${c.ink};font-family:I}
      .t{padding:56px;display:flex;flex-direction:column;justify-content:space-between}
      h1{font-weight:800;font-size:${c.title.length > 10 ? 84 : 120}px;line-height:.92;letter-spacing:-.05em}
      p{font-size:26px;font-weight:500;opacity:.9}.m{display:flex;align-items:center;gap:14px;font-weight:800;font-size:28px;letter-spacing:-.04em}
      .i{background:url("${c.img}") center/${c.contain ? 'contain no-repeat' : 'cover'}}</style>
      <div class="t"><div class="m">${star}Cleyton.</div><div><h1>${c.title}</h1><p style="margin-top:20px">${c.sub}</p></div></div><div class="i"></div>`;
    const tmp = path.join(os.tmpdir(), 'og-' + c.f + '.html');
    fs.writeFileSync(tmp, html);
    await p.goto('file://' + tmp, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(root, 'public/og', c.f + '.jpg'), type: 'jpeg', quality: 82 });
  }
  await b.close();
})();
