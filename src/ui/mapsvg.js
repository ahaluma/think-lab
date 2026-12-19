// The map: the bay drawn as an island with a winding path from the harbour (bottom) up the hill.
// Each stop is a machine; solved ones turn, the next one glows, locked ones wait.
const INK = '#1B2140';
const PTS = [
  [70, 560], [170, 520], [270, 480], [230, 405], [120, 380], [80, 300], [180, 260], [280, 220], [210, 140], [110, 95],
];

function gearPath(cx, cy, r, teeth = 8) {
  let d = '';
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth;
    const rr = i % 2 ? r * 0.72 : r;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)} `;
  }
  return d + 'Z';
}

/** stops: [{ state: 'solved'|'open'|'locked', stars, title }] */
export function mapSVG(stops, theme = { sea: '#8FD3F4', sand: '#F6DFA4', land: '#9BD17A' }) {
  const pts = PTS.slice(0, stops.length);
  const trail = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const nodes = stops
    .map((s, i) => {
      const [x, y] = PTS[i];
      const stars = s.state === 'solved' ? [0, 1, 2].map((j) => `<text x="${x - 14 + j * 14}" y="${y + 36}" class="mstar ${j < s.stars ? 'on' : ''}">★</text>`).join('') : '';
      const inner =
        s.state === 'solved'
          ? `<g class="mgear" style="transform-origin:${x}px ${y}px"><path d="${gearPath(x, y, 15)}" fill="#12A564" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="#fff"/></g>`
          : s.state === 'open'
            ? `<text x="${x}" y="${y + 7}" class="mnum">${s.kind === 'riddle' ? '❓' : i + 1}</text>`
            : `<text x="${x}" y="${y + 6}" class="mlock">🔒</text>`;
      return `<g class="mnode ${s.state}" data-act="openPuzzle" data-i="${i}" role="button" aria-label="${i + 1}: ${s.title}">
        ${s.state === 'open' ? `<circle cx="${x}" cy="${y}" r="30" class="mglow"/>` : ''}
        <circle cx="${x}" cy="${y}" r="24" class="mdisc"/>${inner}${stars}
        <rect x="${x - 34}" y="${y - 30}" width="68" height="60" fill="transparent"/></g>`;
    })
    .join('');
  return `<svg class="map" viewBox="0 0 360 620" role="group" aria-label="Karte">
    <rect width="360" height="620" fill="${theme.sea}"/>
    <g class="waves" stroke="#fff" stroke-width="2" fill="none" opacity=".6">
      <path d="M20 40 q8 -6 16 0 t16 0"/><path d="M300 330 q8 -6 16 0 t16 0"/><path d="M14 470 q8 -6 16 0 t16 0"/><path d="M310 590 q8 -6 16 0 t16 0"/></g>
    <path d="M40 600 C0 470 30 330 40 250 C50 150 90 50 190 40 C300 30 350 120 335 230 C320 350 345 470 320 600 Z" fill="${theme.sand}" stroke="${INK}" stroke-width="3"/>
    <path d="M70 560 C50 460 60 340 70 260 C80 170 120 80 195 72 C285 64 315 140 305 230 C295 340 315 450 295 540 C230 580 130 590 70 560 Z" fill="${theme.land}"/>
    <path d="M150 70 l20 -34 l20 34 Z M175 70 l14 -24 l14 24 Z" fill="#7C8AA6" stroke="${INK}" stroke-width="2"/>
    <circle cx="300" cy="120" r="14" fill="#5FAE5A"/><circle cx="60" cy="420" r="12" fill="#5FAE5A"/><circle cx="300" cy="380" r="11" fill="#5FAE5A"/>
    <path d="${trail}" fill="none" stroke="#C49A5A" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${trail}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 10" stroke-linecap="round"/>
    <g class="boat"><path d="M8 596 h44 l-8 12 h-28 Z" fill="#E5483B" stroke="${INK}" stroke-width="2"/><path d="M30 596 v-26 l14 20 Z" fill="#fff" stroke="${INK}" stroke-width="2"/></g>
    ${nodes}
  </svg>`;
}
