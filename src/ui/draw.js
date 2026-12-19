// Pictures drawn in code (SVG strings). No image files.
import { COLORS, SHAPES } from '../core/items.js';
import { CW } from '../rules/gears.js';

const INK = '#1B2140';

function shapePath(s, fill) {
  const st = `fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
  if (s === 0) return `<circle cx="50" cy="50" r="36" ${st}/>`;
  if (s === 1) return `<rect x="16" y="16" width="68" height="68" rx="6" ${st}/>`;
  if (s === 2) return `<polygon points="50,12 88,84 12,84" ${st}/>`;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 17 : 40;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" ${st}/>`;
}

/** An item: colour, shape, size. */
export function itemSVG(x, size = 48) {
  const scale = x.z ? 1 : 0.62;
  const t = ((1 - scale) * 50).toFixed(1);
  return `<svg class="item" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${COLORS[x.c].name} ${SHAPES[x.s].name}">
    <g transform="translate(${t} ${t}) scale(${scale})">${shapePath(x.s, COLORS[x.c].hex)}</g></svg>`;
}

export const dirGlyph = (d) => (d === CW ? '↻' : '↺');

/**
 * A row of wheels joined by meshing teeth, belts or crossed belts.
 * dirs: direction per wheel (or null), slots: parts may be null (an empty gap in the puzzle).
 */
export function gearRowSVG(rig, { dirs = null, marks = {}, wrong = [], spin = false, onSlot = false } = {}) {
  const r = 28;
  const xs = [50];
  for (const c of rig) xs.push(xs.at(-1) + (c === 'mesh' ? 66 : c ? 112 : 90));
  const w = xs.at(-1) + 50;
  const h = 150;
  const cy = 62;
  let links = '';
  rig.forEach((c, i) => {
    const a = xs[i];
    const b = xs[i + 1];
    if (c === 'belt')
      links += `<path d="M${a} ${cy - r + 4} L${b} ${cy - r + 4} M${a} ${cy + r - 4} L${b} ${cy + r - 4}" stroke="#6B4F2A" stroke-width="6"/>`;
    if (c === 'cross')
      links += `<path d="M${a} ${cy - r + 4} L${b} ${cy + r - 4} M${a} ${cy + r - 4} L${b} ${cy - r + 4}" stroke="#6B4F2A" stroke-width="6"/>`;
    if (!c)
      links += `<rect x="${a + r + 2}" y="${cy - 22}" width="${b - a - 2 * r - 4}" height="44" rx="10" fill="#fff8" stroke="${INK}" stroke-width="3" stroke-dasharray="6 5"/>`;
    if (onSlot)
      links += `<rect class="slot-hit" data-act="slot" data-i="${i}" x="${a + 8}" y="${cy - 34}" width="${b - a - 16}" height="68" fill="transparent"/>`;
  });
  let wheels = '';
  xs.forEach((x, i) => {
    const d = dirs ? dirs[i] : null;
    const bad = wrong.includes(i);
    const cls = spin && d ? (d === CW ? 'spin-cw' : 'spin-ccw') : '';
    wheels += `<g class="${cls}" style="transform-origin:${x}px ${cy}px">
      <circle cx="${x}" cy="${cy}" r="${r}" fill="${i === 0 ? '#FFC83A' : '#C9D3E6'}" stroke="${bad ? '#E5483B' : INK}" stroke-width="${bad ? 6 : 4}"/>
      <circle cx="${x}" cy="${cy}" r="${r + 4}" fill="none" stroke="${INK}" stroke-width="7" stroke-dasharray="5 6"/>
      <circle cx="${x}" cy="${cy}" r="6" fill="${INK}"/>
      <path d="M${x} ${cy - r + 6} L${x} ${cy - 8}" stroke="${INK}" stroke-width="4"/></g>`;
    if (d) wheels += `<text x="${x}" y="${cy + r + 30}" text-anchor="middle" class="glyph ${bad ? 'bad' : ''}">${dirGlyph(d)}</text>`;
    else if (dirs) wheels += `<text x="${x}" y="${cy + r + 30}" text-anchor="middle" class="glyph muted">?</text>`;
    if (marks[i]) wheels += `<text x="${x}" y="18" text-anchor="middle" class="mark">${marks[i]}</text>`;
  });
  return `<svg class="gears" viewBox="0 0 ${w} ${h}" width="${Math.min(w, 640)}" preserveAspectRatio="xMidYMid meet">${links}${wheels}</svg>`;
}

/** Rix, the inventor's little robot. */
export function robotSVG(mood = 'normal') {
  const mouth = mood === 'happy' ? 'M38 66 Q50 76 62 66' : mood === 'unsure' ? 'M38 70 Q50 64 62 70' : 'M38 68 L62 68';
  return `<svg class="robot" viewBox="0 0 100 100" width="56" height="56" aria-hidden="true">
    <line x1="50" y1="6" x2="50" y2="20" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="6" r="5" fill="#FF5A36" stroke="${INK}" stroke-width="3"/>
    <rect x="16" y="20" width="68" height="62" rx="16" fill="#9FD8F5" stroke="${INK}" stroke-width="5"/>
    <circle cx="36" cy="46" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="64" cy="46" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="37" cy="47" r="3.5" fill="${INK}"/><circle cx="65" cy="47" r="3.5" fill="${INK}"/>
    <path d="${mouth}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}

/** A machine body; the frog for the gate. */
export function machineSVG(kind, label = '') {
  if (kind === 'gate')
    return `<svg class="machine" viewBox="0 0 120 100" width="110" aria-hidden="true">
      <rect x="6" y="40" width="108" height="56" rx="10" fill="#7BC47F" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="60" cy="44" rx="40" ry="28" fill="#4CAF50" stroke="${INK}" stroke-width="4"/>
      <circle cx="40" cy="22" r="13" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="80" cy="22" r="13" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <circle cx="42" cy="24" r="5" fill="${INK}"/><circle cx="78" cy="24" r="5" fill="${INK}"/>
      <path d="M40 54 Q60 66 80 54" stroke="${INK}" stroke-width="4" fill="none"/></svg>`;
  return `<svg class="machine" viewBox="0 0 120 100" width="110" aria-hidden="true">
    <rect x="8" y="14" width="104" height="78" rx="14" fill="#FF8A5B" stroke="${INK}" stroke-width="4"/>
    <circle cx="40" cy="44" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="80" cy="44" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="42" cy="46" r="5" fill="${INK}"/><circle cx="78" cy="46" r="5" fill="${INK}"/>
    <rect x="34" y="66" width="52" height="10" rx="5" fill="${INK}" opacity=".55"/>
    ${label ? `<text x="60" y="11" text-anchor="middle" class="mlabel">${label}</text>` : ''}</svg>`;
}
