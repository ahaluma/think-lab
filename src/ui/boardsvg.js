// The board as SVG: grid, belts, gears, devices, covers and markers. One cell is 56 units.
import { PARTS, key, parseKey, teethOf } from '../sim/machine.js';
import { fracText } from '../sim/fraction.js';

export const C = 56;
const INK = '#1B2140';
const GEAR_FILL = { 8: '#7FD3C4', 16: '#9DB7F5', 24: '#F7A9C4' };
const radius = (teeth) => ({ 8: 14, 16: 19, 24: 24 })[teeth] || 19;

const center = (k) => {
  const [x, y] = parseKey(k);
  return [x * C + C / 2, y * C + C / 2];
};

/** A gear with as many teeth (dashes) as it really has, and a spoke to show it turning. */
function gearShape(cx, cy, teeth, fill) {
  const r = radius(teeth);
  const circ = 2 * Math.PI * (r + 3);
  const dash = (circ / (teeth * 2)).toFixed(2);
  return `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="none" stroke="${INK}" stroke-width="6" stroke-dasharray="${dash} ${dash}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 3}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="${INK}"/>`;
}

function deviceFrame(kind, cx, cy) {
  const x = cx - C / 2 + 3;
  const y = cy - C / 2 + 3;
  const color = kind === 'crane' ? '#FF8A3D' : kind === 'clock' ? '#3D8BFF' : '#8E7BEF';
  let icon = '';
  if (kind === 'crane')
    icon = `<path d="M${x + 6} ${y + 6} h12 M${x + 12} ${y + 6} v8 a4 4 0 1 1 -4 4" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
  if (kind === 'clock')
    icon = `<circle cx="${x + 12}" cy="${y + 12}" r="7" fill="#fff" stroke="${color}" stroke-width="2.5"/><path d="M${x + 12} ${y + 12} v-4 M${x + 12} ${y + 12} h3" stroke="${color}" stroke-width="2"/>`;
  return `<rect x="${x}" y="${y}" width="${C - 6}" height="${C - 6}" rx="10" fill="#fff" stroke="${color}" stroke-width="3"/>${icon}`;
}

/**
 * opts: tool (selected part), beltFrom (cell key), marks { key: 'ok'|'bad' }, path (cells to outline),
 * labels { key: text }, hidden (cells to cover), showTargets
 */
export function boardSVG(m, puzzle, opts = {}) {
  const W = m.w * C;
  const H = m.h * C;
  const hidden = new Set((opts.hidden || []).map(([x, y]) => key(x, y)));
  let out = '';
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      out += `<rect x="${x * C + 1}" y="${y * C + 1}" width="${C - 2}" height="${C - 2}" rx="8" class="cell ${(x + y) % 2 ? 'odd' : ''}"/>`;

  // belts under the parts
  for (const b of m.belts) {
    if (hidden.has(b.a) || hidden.has(b.b)) continue;
    const [x1, y1] = center(b.a);
    const [x2, y2] = center(b.b);
    const horiz = y1 === y2;
    const o = 9;
    const [dx, dy] = horiz ? [0, o] : [o, 0];
    if (b.crossed)
      out += `<path d="M${x1 - dx} ${y1 - dy} L${x2 + dx} ${y2 + dy} M${x1 + dx} ${y1 + dy} L${x2 - dx} ${y2 - dy}" class="belt"/>`;
    else out += `<path d="M${x1 - dx} ${y1 - dy} L${x2 - dx} ${y2 - dy} M${x1 + dx} ${y1 + dy} L${x2 + dx} ${y2 + dy}" class="belt"/>`;
  }

  for (const [k, c] of Object.entries(m.cells)) {
    if (hidden.has(k)) continue;
    const [cx, cy] = center(k);
    const kind = c.kind;
    if (kind === 'rock') {
      out += `<path d="M${cx - 20} ${cy + 16} Q${cx - 24} ${cy - 6} ${cx - 6} ${cy - 18} Q${cx + 14} ${cy - 22} ${cx + 20} ${cy - 2} Q${cx + 24} ${cy + 16} ${cx - 20} ${cy + 16} Z" class="rock"/>`;
      continue;
    }
    if (PARTS[kind].device) {
      out += deviceFrame(kind, cx, cy);
      if (c.gear) out += `<g data-k="${k}" class="spin">${gearShape(cx, cy, teethOf(c), GEAR_FILL[teethOf(c)])}</g>`;
      else out += `<circle cx="${cx}" cy="${cy}" r="12" fill="none" stroke="#9AA3BF" stroke-width="2.5" stroke-dasharray="4 4"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="#9AA3BF"/>`;
      if (c.gearLocked && c.gear) out += lockDot(cx, cy);
      continue;
    }
    if (kind === 'crank') {
      const t = teethOf(c);
      out += `<g data-k="${k}" class="spin">${gearShape(cx, cy, t, '#FFC83A')}
        <line x1="${cx}" y1="${cy}" x2="${cx + radius(t) - 2}" y2="${cy}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${cx + radius(t) - 2}" cy="${cy}" r="5" fill="#FF5A36" stroke="${INK}" stroke-width="2"/></g>`;
      out += `<text x="${cx - C / 2 + 4}" y="${cy - C / 2 + 16}" class="dirtag">${c.dir === -1 ? '↺' : '↻'}</text>`;
      if (c.dirFree) out += `<circle cx="${cx + C / 2 - 10}" cy="${cy - C / 2 + 10}" r="8" class="flip"/><text x="${cx + C / 2 - 10}" y="${cy - C / 2 + 14}" class="fliptxt">⇄</text>`;
      continue;
    }
    const t = teethOf(c);
    out += `<g data-k="${k}" class="spin">${gearShape(cx, cy, t, GEAR_FILL[t])}</g>`;
    if (c.fixed) out += lockDot(cx, cy);
  }

  // hidden area: one grey box over all hidden cells
  if (hidden.size) {
    const xs = [...hidden].map((k) => parseKey(k)[0]);
    const ys = [...hidden].map((k) => parseKey(k)[1]);
    const x0 = Math.min(...xs) * C + 2;
    const y0 = Math.min(...ys) * C + 2;
    const w = (Math.max(...xs) - Math.min(...xs) + 1) * C - 4;
    const h = (Math.max(...ys) - Math.min(...ys) + 1) * C - 4;
    out += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="10" class="cover"/><text x="${x0 + w / 2}" y="${y0 + h / 2 + 10}" class="covertxt">?</text>`;
  }

  // targets
  if (opts.showTargets !== false)
    for (const tg of puzzle.targets || []) {
      const k = key(tg.x, tg.y);
      const [cx, cy] = center(k);
      const txt = `${tg.dir ? (tg.dir === 1 ? '↻' : '↺') : '⟳'}${tg.turns ? ` ${fracText(tg.turns)}×` : ''}`;
      const state = opts.marks?.[k] || '';
      out += `<g class="target ${state}"><rect x="${cx - 24}" y="${cy - C / 2 - 9}" width="48" height="20" rx="10"/><text x="${cx}" y="${cy - C / 2 + 6}">${txt}</text></g>`;
    }

  for (const k of opts.path || []) {
    const [x, y] = parseKey(k);
    out += `<rect x="${x * C + 3}" y="${y * C + 3}" width="${C - 6}" height="${C - 6}" rx="10" class="pathmark"/>`;
  }
  for (const [k, text] of Object.entries(opts.labels || {})) {
    if (hidden.has(k)) continue;
    const [cx, cy] = center(k);
    out += `<g class="ratelabel"><rect x="${cx - 22}" y="${cy + C / 2 - 17}" width="44" height="16" rx="8"/><text x="${cx}" y="${cy + C / 2 - 5}">${text}</text></g>`;
  }
  if (opts.beltFrom) {
    const [cx, cy] = center(opts.beltFrom);
    out += `<circle cx="${cx}" cy="${cy}" r="${C / 2 - 3}" class="beltfrom"/>`;
  }
  // tap targets on top
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      out += `<rect x="${x * C}" y="${y * C}" width="${C}" height="${C}" fill="transparent" data-act="cell" data-x="${x}" data-y="${y}"/>`;
  return `<svg class="board" viewBox="0 0 ${W} ${H}" role="img" aria-label="Spielfeld">${out}</svg>`;
}

const lockDot = (cx, cy) => `<circle cx="${cx + C / 2 - 9}" cy="${cy + C / 2 - 9}" r="4" class="lock"/>`;

/** A small gear for buttons (the crate). */
export function partIcon(part, size = 34) {
  if (part === 'belt' || part === 'cross')
    return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true"><circle cx="9" cy="20" r="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="31" cy="20" r="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      ${part === 'cross' ? `<path d="M9 13 L31 27 M9 27 L31 13" stroke="#6B4F2A" stroke-width="3"/>` : `<path d="M9 13 H31 M9 27 H31" stroke="#6B4F2A" stroke-width="3"/>`}</svg>`;
  const t = PARTS[part].teeth;
  return `<svg viewBox="0 0 56 56" width="${size}" height="${size}" aria-hidden="true">${gearShape(28, 28, t, GEAR_FILL[t])}</svg>`;
}
