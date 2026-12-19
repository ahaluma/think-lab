// The harbour stage above the board. Static SVG plus an update function the board animation calls.
const W = 336;
const H = 132;
const WATER = 104; // water line
const UNIT = 26; // one turn lifts a load by this much
const INK = '#1B2140';
const EMOJI = { pip: '🦜', net: '🐟', chest: '💰', goat: '🐐', crate: '📦', raft: '🛶' };

const loadY = (h) => WATER - 4 - h * UNIT; // bottom of the load at height h (h = -1: sunk)

function crane(i, n, item, label) {
  const cw = W / n;
  const x0 = i * cw;
  const ax = x0 + cw * 0.62; // rope x
  const base = x0 + cw * 0.22;
  const y = loadY(0);
  const flagY = loadY(item.want);
  return `<g class="st-crane" data-i="${i}">
    <rect x="${base - 5}" y="18" width="10" height="${WATER - 18}" fill="#FF8A3D" stroke="${INK}" stroke-width="2"/>
    <path d="M${base - 5} 30 L${base + 5} 44 M${base + 5} 30 L${base - 5} 44 M${base - 5} 58 L${base + 5} 72 M${base + 5} 58 L${base - 5} 72" stroke="${INK}" stroke-width="1.5"/>
    <rect x="${base - 8}" y="12" width="${ax - base + 22}" height="8" rx="3" fill="#FF8A3D" stroke="${INK}" stroke-width="2"/>
    <line x1="${x0 + 4}" y1="${flagY}" x2="${x0 + cw - 4}" y2="${flagY}" stroke="#12A564" stroke-width="2" stroke-dasharray="5 4"/>
    <path d="M${x0 + cw - 8} ${flagY} v-16 l-12 5 l12 5" fill="#12A564" stroke="${INK}" stroke-width="1.5"/>
    <text x="${x0 + cw - 22}" y="${flagY - 3}" class="st-want">${label}</text>
    <line class="rope" x1="${ax}" y1="20" x2="${ax}" y2="${y - 26}" stroke="${INK}" stroke-width="2"/>
    <g class="load" data-ax="${ax}"><g class="bob">
      <path d="M${ax - 4} ${y - 30} a4 4 0 1 0 4 4" fill="none" stroke="${INK}" stroke-width="2"/>
      <rect x="${ax - 15}" y="${y - 26}" width="30" height="26" rx="5" fill="#E8B96A" stroke="${INK}" stroke-width="2"/>
      <text x="${ax}" y="${y - 6}" class="st-emoji">${EMOJI[item.payload] || '📦'}</text></g></g>
  </g>`;
}

function tower(i, n, item) {
  const cw = W / n;
  const cx = i * cw + cw / 2;
  const bells = item.want
    ? Array.from({ length: item.want }, (_, j) => `<path d="M${cx + 36 + j * 16} 92 q0 -12 6 -12 q6 0 6 12 Z" class="st-dot" data-j="${j}"/>`).join('')
    : '';
  return `<g class="st-tower" data-i="${i}">
    <rect x="${cx - 26}" y="34" width="52" height="${WATER - 34}" fill="#F4E3C1" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${cx - 32} 36 L${cx} 8 L${cx + 32} 36 Z" fill="#E5483B" stroke="${INK}" stroke-width="2.5"/>
    <g class="bellg" style="transform-origin:${cx}px 18px"><path d="M${cx - 8} 30 Q${cx - 8} 16 ${cx} 16 Q${cx + 8} 16 ${cx + 8} 30 Z" fill="#FFC83A" stroke="${INK}" stroke-width="2"/></g>
    <circle cx="${cx}" cy="62" r="19" fill="#fff" stroke="#3D8BFF" stroke-width="4"/>
    <line class="hand" x1="${cx}" y1="62" x2="${cx}" y2="47" stroke="${INK}" stroke-width="3" stroke-linecap="round" data-cx="${cx}"/>
    <circle cx="${cx}" cy="62" r="3" fill="${INK}"/>
    <text x="${cx + 36}" y="70" class="st-count">0×</text>
    ${bells}
  </g>`;
}

/** items: from stageOutcome(puzzle, null) (layout only). wantLabel(item) gives the flag text. */
export function stageSVG(items, wantLabel) {
  if (!items.length) return '';
  const n = items.length;
  const parts = items.map((it, i) => (it.kind === 'bell' ? tower(i, n, it) : crane(i, n, it, wantLabel(it)))).join('');
  return `<svg class="stage" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <rect width="${W}" height="${H}" fill="#BFE6FA"/>
    <circle cx="${W - 30}" cy="22" r="12" fill="#FFC83A"/>
    ${parts}
    <path class="water" d="M0 ${WATER} q 14 -6 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 V${H} H0 Z" fill="#3D8BFF" opacity="0.8"/>
    <g class="splash" opacity="0"></g>
  </svg>`;
}

/**
 * Move the stage to progress e (0..1) of one crank turn. outcome from stageOutcome with the real run.
 * onRing(i) is called once for each new bell ring.
 */
export function stageFrame(svg, outcome, e, onRing) {
  if (!svg) return;
  outcome.forEach((it, i) => {
    if (it.kind === 'bell') {
      const g = svg.querySelector(`.st-tower[data-i="${i}"]`);
      const hand = g.querySelector('.hand');
      const cx = +hand.dataset.cx;
      hand.setAttribute('transform', `rotate(${(360 * it.rate * e).toFixed(1)} ${cx} 62)`);
      const rings = Math.floor(Math.abs(it.rate) * e + 1e-6);
      const was = +(g.dataset.rings || 0);
      if (rings > was) {
        g.dataset.rings = rings;
        g.querySelector('.st-count').textContent = `${rings}×`;
        const bell = g.querySelector('.bellg');
        bell.classList.remove('ring');
        void bell.getBBox();
        bell.classList.add('ring');
        g.querySelectorAll('.st-dot').forEach((d) => d.classList.toggle('on', +d.dataset.j < rings));
        g.querySelectorAll('.st-dot').forEach((d) => d.classList.toggle('over', rings > (it.want || 99)));
        onRing?.(i, rings);
      }
      return;
    }
    const g = svg.querySelector(`.st-crane[data-i="${i}"]`);
    const shown = Math.max(-1.2, Math.min(it.got, 3.3));
    const dy = (loadY(shown) - loadY(0)) * e;
    g.querySelector('.load').setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
    g.querySelector('.rope').setAttribute('y2', (loadY(0) - 26 + dy).toFixed(1));
  });
}

/** After the run: wiggle loads that sank, celebrate the ones that arrived. */
export function stageEnd(svg, outcome, marks = {}) {
  if (!svg) return;
  outcome.forEach((it, i) => {
    const g = svg.querySelector(`.st-${it.kind === 'bell' ? 'tower' : 'crane'}[data-i="${i}"]`);
    if (!g || !marks[it.k]) return;
    g.classList.add(marks[it.k] === 'ok' ? 'arrived' : 'missed');
  });
}
