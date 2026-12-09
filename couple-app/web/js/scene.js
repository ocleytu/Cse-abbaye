// Décor : Paris la nuit (en-tête) et mini-carte ronde Paris + Abbaye
let seed = 7;
const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

function stars() {
  seed = 11; let g = "";
  for (let i = 0; i < 46; i++) g += `<circle cx="${(rnd() * 400).toFixed(1)}" cy="${(rnd() * 150).toFixed(1)}" r="${(0.4 + rnd() * 0.9).toFixed(2)}" fill="#fff" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
  return g;
}

// immeubles haussmanniens : façade, toit mansardé en zinc, cheminées, fenêtres allumées
function city() {
  seed = 7; let g = "", x = -4;
  while (x < 404) {
    const w = 28 + rnd() * 24, h = 30 + rnd() * 20, y = 214 - h, roof = 9 + rnd() * 4;
    if (x > 246 && x < 296) { x += w; continue; }
    g += `<rect x="${x}" y="${y + roof}" width="${w}" height="${214 - y - roof}" fill="#0f1830"/>`;
    g += `<path d="M${x} ${y + roof} L${x + 5} ${y} H${x + w - 5} L${x + w} ${y + roof}Z" fill="#34425f"/>`;
    g += `<path d="M${x + 5} ${y} H${x + w - 5}" stroke="#6f80a3" stroke-width="1" opacity=".7"/>`;
    for (let c = 0; c < 2; c++) g += `<rect x="${x + 7 + c * (w - 18)}" y="${y - 7}" width="4" height="8" fill="#26324d"/>`;
    for (let wx = x + 9; wx < x + w - 8; wx += 9) if (rnd() < 0.45) g += `<rect x="${wx}" y="${y + 3}" width="3" height="4" fill="#f3d49a" opacity=".8"/>`;
    for (let wy = y + roof + 6; wy < 208; wy += 8) for (let wx = x + 5; wx < x + w - 6; wx += 7) if (rnd() < 0.26) g += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="#f3d49a" opacity="${(0.45 + rnd() * 0.5).toFixed(2)}"/>`;
    x += w;
  }
  return g;
}

let cached = null;
export const sky = () => (cached ??= `<svg class="sky" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040916"/><stop offset=".5" stop-color="#0b1630"/><stop offset=".78" stop-color="#1a2a4c"/><stop offset="1" stop-color="#2e3f63"/></linearGradient>
    <linearGradient id="tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dea0"/><stop offset="1" stop-color="#b98d45"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16233f"/><stop offset="1" stop-color="#0a1020"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".55"/><stop offset=".35" stop-color="#e8b878" stop-opacity=".16"/><stop offset="1" stop-color="#e8b878" stop-opacity="0"/></radialGradient>
    <radialGradient id="mg"><stop offset="0" stop-color="#f4eed8" stop-opacity=".35"/><stop offset="1" stop-color="#f4eed8" stop-opacity="0"/></radialGradient>
    <g id="lamp" fill="#060b16"><rect x="-2.5" y="-150" width="5" height="150"/><rect x="-7" y="-10" width="14" height="10"/><rect x="-5" y="-60" width="10" height="4"/><path d="M-11 -166 h22 l-4 16 h-14z"/><path d="M-13 -168 h26 l-13 -9z"/><rect x="-1.5" y="-184" width="3" height="8"/><rect x="-6" y="-163" width="12" height="11" fill="#f6d79c" opacity=".85"/></g>
  </defs>
  <rect width="400" height="300" fill="url(#sk)"/>
  ${stars()}
  <circle cx="338" cy="58" r="44" fill="url(#mg)"/><circle cx="338" cy="58" r="13" fill="#f1ead2"/><circle cx="343" cy="54" r="12" fill="#0b1630" opacity=".25"/>
  <path d="M0 214 V178 Q40 152 70 154 Q100 152 130 178 V214Z" fill="#14203b"/>
  <g fill="#14203b"><rect x="62" y="134" width="16" height="22"/><path d="M60 136 Q70 114 80 136Z"/><rect x="69" y="106" width="2" height="10"/><path d="M44 154 Q50 142 56 154Z"/><path d="M84 154 Q90 142 96 154Z"/></g>
  <g fill="#e9d29a" opacity=".55"><rect x="65" y="140" width="2" height="3"/><rect x="73" y="140" width="2" height="3"/></g>
  <circle cx="272" cy="150" r="70" fill="url(#glow)" opacity=".6"/>
  <g transform="translate(-60 0)"><path d="M316 214 Q326 176 330 132 L331 86 L332.5 60 L334 86 L335 132 Q339 176 349 214 H343 Q332.5 194 322 214Z M325 166 h15 v3 h-15z M328 128 h9 v3 h-9z" fill="url(#tw)" fill-rule="evenodd" opacity=".92"/>
    <circle cx="332.5" cy="58" r="2.2" fill="#fff6dc"/><path d="M332.5 58 L250 40 L252 46Z" fill="#fff3d0" opacity=".12"/></g>
  ${city()}
  <rect y="226" width="400" height="74" fill="url(#sea)"/>
  <g stroke="#f0c987" stroke-linecap="round" opacity=".5" stroke-width="2.5"><path d="M246 246h52M256 256h32M262 268h20M266 280h12"/></g>
  <g stroke="#f3d49a" stroke-linecap="round" opacity=".25" stroke-width="1.5"><path d="M40 250h16M120 262h12M170 248h10M330 254h18M360 270h10"/></g>
  <path d="M0 214 H400 V236 H0Z M20 236 a26 18 0 0 1 52 0Z M100 236 a26 18 0 0 1 52 0Z M180 236 a26 18 0 0 1 52 0Z M260 236 a26 18 0 0 1 52 0Z M340 236 a26 18 0 0 1 52 0Z" fill="#0b1324" fill-rule="evenodd"/>
  <g fill="#f3d49a">${[30, 110, 190, 270, 350].map((x) => `<circle cx="${x + 16}" cy="212" r="1.6"/>`).join("")}</g>
  <circle cx="40" cy="132" r="42" fill="url(#glow)"/><circle cx="372" cy="196" r="28" fill="url(#glow)"/>
  <use href="#lamp" transform="translate(40 300)"/><use href="#lamp" transform="translate(372 300) scale(.6)"/>
</svg>`);

// Mini-carte : Paris (avenues en étoile, Seine) relié par la route à l'Abbaye, au sud-ouest
export function minimap(blips = []) {
  let g = '<rect width="100" height="100" fill="#121c31"/>';
  for (let i = -30; i < 130; i += 12) g += `<path d="M${i} -5 L${i + 14} 105" stroke="#1f2d4b" stroke-width="1"/><path d="M-5 ${i} L105 ${i - 10}" stroke="#1f2d4b" stroke-width="1"/>`;
  for (let k = 0; k < 12; k++) { const t = (k * Math.PI) / 6; g += `<path d="M58 34 L${(58 + Math.cos(t) * 46).toFixed(1)} ${(34 + Math.sin(t) * 46).toFixed(1)}" stroke="#34466c" stroke-width="1.6"/>`; }
  g += '<circle cx="58" cy="34" r="4" fill="#121c31" stroke="#4a5e88" stroke-width="1.6"/>';
  g += '<path d="M20 44 C40 38 52 60 70 54 S96 34 110 40" stroke="#8fa6c8" stroke-opacity=".55" stroke-width="5" fill="none"/>';
  g += '<path d="M60 64 C46 72 34 72 26 80" stroke="#dcc38e" stroke-width="1.4" stroke-dasharray="2 3" fill="none"/>';
  g += '<circle cx="22" cy="83" r="9" fill="#121c31" stroke="#dcc38e" stroke-width="1.6"/><path d="M17 87 V82 l5 -5 5 5 V87 M22 77 v-3 M20.5 75 h3 M20.5 87 v-3 h3 v3" stroke="#dcc38e" stroke-width="1.2" fill="none"/>';
  const pos = [[74, 24], [46, 50], [84, 60], [66, 14], [38, 28]];
  blips.slice(0, 5).forEach((c, i) => (g += `<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="3.8" fill="${c}" stroke="#fff" stroke-width="1"/>`));
  g += '<path d="M60 60 l5 12 -5 -2.6 -5 2.6z" fill="#fff" stroke="#0a1020" stroke-width="1"/>';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${g}</svg>`;
}
