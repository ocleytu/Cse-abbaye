// Décor : Paris au crépuscule (en-tête) et mini-carte ronde
function city() {
  let g = "", x = -4, r = 7;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  while (x < 404) {
    const w = 26 + rnd() * 24, h = 26 + rnd() * 22, y = 214 - h;
    if (x > 250 && x < 294) { x += w; continue; }
    g += `<path d="M${x} 214 V${y + 8} L${x + 4} ${y} H${x + w - 4} L${x + w} ${y + 8} V214Z" fill="#1c1530"/>`;
    for (let c = 0; c < 2; c++) g += `<rect x="${x + 6 + c * (w - 16)}" y="${y - 6}" width="4" height="7" fill="#1c1530"/>`;
    for (let wy = y + 12; wy < 208; wy += 8) for (let wx = x + 5; wx < x + w - 6; wx += 7) if (rnd() < 0.2) g += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="#f6d39a" opacity="${(0.35 + rnd() * 0.45).toFixed(2)}"/>`;
    x += w;
  }
  return g;
}
let cached = null;
export const sky = () => (cached ??= `<svg class="sky" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141028"/><stop offset=".4" stop-color="#3b2552"/><stop offset=".66" stop-color="#8e4468"/><stop offset=".86" stop-color="#ff9a5a"/><stop offset="1" stop-color="#ecac7e"/></linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6bf"/><stop offset="1" stop-color="#ee8c7c"/></linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1f45"/><stop offset="1" stop-color="#0f0c18"/></linearGradient>
        <radialGradient id="glow"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".55"/><stop offset=".35" stop-color="#d9786f" stop-opacity=".18"/><stop offset="1" stop-color="#d9786f" stop-opacity="0"/></radialGradient>
        <g id="lamp" fill="#0f0c18"><rect x="-2.5" y="-150" width="5" height="150"/><rect x="-7" y="-10" width="14" height="10"/><rect x="-5" y="-60" width="10" height="4"/><path d="M-11 -166 h22 l-4 16 h-14z"/><path d="M-13 -168 h26 l-13 -9z"/><rect x="-1.5" y="-184" width="3" height="8"/></g>
      </defs>
      <rect width="400" height="300" fill="url(#sk)"/>
      <circle cx="272" cy="196" r="58" fill="url(#sun)" opacity=".8"/>
      <path d="M0 214 V176 Q40 150 70 152 Q100 150 130 176 V214Z" fill="#2e2148" opacity=".8"/>
      <g fill="#2e2148" opacity=".8"><rect x="62" y="132" width="16" height="22"/><path d="M60 134 Q70 112 80 134Z"/><rect x="69" y="104" width="2" height="10"/><path d="M44 152 Q50 140 56 152Z"/><path d="M84 152 Q90 140 96 152Z"/></g>
      <g transform="translate(-60 0)"><path d="M316 214 Q326 176 330 132 L331 86 L332.5 60 L334 86 L335 132 Q339 176 349 214 H343 Q332.5 194 322 214Z M325 166 h15 v3 h-15z M328 128 h9 v3 h-9z" fill="#1a1430" fill-rule="evenodd"/></g>
      ${city()}
      <rect y="226" width="400" height="74" fill="url(#sea)"/>
      <g stroke="#f0b88a" stroke-linecap="round" opacity=".45"><path d="M168 248h84M180 258h60M192 270h36M200 284h20" stroke-width="3"/></g>
      <path d="M0 214 H400 V236 H0Z M20 236 a26 18 0 0 1 52 0Z M100 236 a26 18 0 0 1 52 0Z M180 236 a26 18 0 0 1 52 0Z M260 236 a26 18 0 0 1 52 0Z M340 236 a26 18 0 0 1 52 0Z" fill="#15102a" fill-rule="evenodd"/>
      <path d="M0 214 H400" stroke="#d9786f" stroke-width="1" opacity=".3"/>
      <circle cx="40" cy="132" r="40" fill="url(#glow)"/><circle cx="372" cy="196" r="26" fill="url(#glow)"/>
      <use href="#lamp" transform="translate(40 300)"/><use href="#lamp" transform="translate(372 300) scale(.6)"/>
    </svg>`);

export function minimap(blips = []) {
  let g = '<rect width="100" height="100" fill="#221e38"/>';
  for (let i = -30; i < 130; i += 12) g += `<path d="M${i} -5 L${i + 14} 105" stroke="#3a3458" stroke-width="1"/><path d="M-5 ${i} L105 ${i - 10}" stroke="#3a3458" stroke-width="1"/>`;
  for (let k = 0; k < 12; k++) { const t = (k * Math.PI) / 6; g += `<path d="M22 24 L${(22 + Math.cos(t) * 70).toFixed(1)} ${(24 + Math.sin(t) * 70).toFixed(1)}" stroke="#5a5280" stroke-width="2"/>`; }
  g += '<circle cx="22" cy="24" r="5" fill="#221e38" stroke="#5a5280" stroke-width="2"/>';
  g += '<path d="M-5 52 C20 46 34 70 54 64 S84 40 105 50" stroke="#7cc4b2" stroke-opacity=".45" stroke-width="7" fill="none"/>';
  g += '<ellipse cx="58" cy="62" rx="7" ry="3" fill="#221e38" transform="rotate(-18 58 62)"/>';
  const pos = [[30, 78], [76, 28], [70, 82], [40, 38], [84, 62]];
  blips.slice(0, 5).forEach((c, i) => (g += `<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="5" fill="${c}" stroke="#fff" stroke-width="1.2"/>`));
  g += '<path d="M50 74 l6 14 -6 -3 -6 3z" fill="#fff" stroke="#0f0c18" stroke-width="1"/>';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${g}</svg>`;
}
