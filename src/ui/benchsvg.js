// The workbench scene: a wall with axles, gears and pulleys, a belt, the crank, the drum, a rope
// over a pulley block at the top and the load on the floor. One unit = U px.
import { GEAR_R, PULLEY_R } from '../sim/bench.js';

export const U = 14;
export const W = 20 * U;
export const H = 26 * U;
export const FLOOR = 24.6 * U;
export const LIFT = 8 * U; // how high the load must go
export const PER_TURN = LIFT / 3; // rope wound by one drum turn
const INK = '#1B2140';

/**
 * Where things go for one puzzle, and the part of the wall that is shown. The view is cropped
 * tightly around the axles and the load so the parts are as big as possible on a phone.
 */
export function benchLayout(p, bench) {
  const xs = bench.axles.map((a) => a.x);
  const drum = bench.axles.find((a) => a.kind === 'drum');
  const [lh, lw] = LOAD_SIZE[p.load];
  const loadX = (Math.max(...xs) + 3.6 + lw / 2) * U;
  const top = FLOOR / U - LIFT / U - lh - (p.needRate ? 3.4 : 1.6);
  const roll = { x: loadX - 0.8 * U, y: Math.min(drum.y - 3.4, top) * U, r: 0.8 * U };
  const x0 = Math.max(0, Math.min(...xs) - 3.8) * U;
  const y0 = roll.y - 1.8 * U;
  const x1 = loadX + (lw / 2 + 1.4) * U;
  return { roll, loadX, x0, y0, w: x1 - x0, h: H - y0 };
}
const GEAR_FILL = { gs: '#7FD3C4', gm: '#9DB7F5', gl: '#F7A9C4' };
// Loads in real proportion to the gears (1 unit ≈ 5 cm): a 30 kg anchor is about 60 cm tall, so
// it is drawn much bigger than the small gear (10 cm across). Height and width in units.
export const LOAD_SIZE = { anchor: [5.2, 4.2], mail: [2.4, 3], boat: [3, 6], piano: [6, 5] };
const METAL = '#5D6B82';
function loadShape(kind, cx, bottom) {
  const [h, w] = LOAD_SIZE[kind].map((v) => v * U);
  const top = bottom - h;
  if (kind === 'anchor') {
    const sw = 0.55 * U;
    return `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round">
      <circle cx="${cx}" cy="${top + 0.45 * U}" r="${0.4 * U}" fill="none" stroke="${METAL}" stroke-width="${0.22 * U}"/>
      <rect x="${cx - w * 0.36}" y="${top + 1.1 * U}" width="${w * 0.72}" height="${0.42 * U}" rx="3" fill="${METAL}"/>
      <rect x="${cx - sw / 2}" y="${top + 0.8 * U}" width="${sw}" height="${h - 1.6 * U}" fill="${METAL}"/>
      <path d="M${cx - w / 2} ${bottom - 2.2 * U} Q${cx - w / 2} ${bottom} ${cx} ${bottom} Q${cx + w / 2} ${bottom} ${cx + w / 2} ${bottom - 2.2 * U} l${-0.5 * U} ${0.5 * U} Q${cx + w / 2 - 0.6 * U} ${bottom - 0.6 * U} ${cx} ${bottom - 0.6 * U} Q${cx - w / 2 + 0.6 * U} ${bottom - 0.6 * U} ${cx - w / 2 + 0.5 * U} ${bottom - 1.7 * U}z" fill="${METAL}"/>
      <path d="M${cx - w / 2 - 0.2 * U} ${bottom - 2.5 * U} l${0.9 * U} ${0.1 * U} l${-0.5 * U} ${0.8 * U}z M${cx + w / 2 + 0.2 * U} ${bottom - 2.5 * U} l${-0.9 * U} ${0.1 * U} l${0.5 * U} ${0.8 * U}z" fill="${METAL}"/></g>`;
  }
  if (kind === 'mail') {
    return `<g stroke="${INK}" stroke-width="2"><path d="M${cx - w / 2} ${top + 0.5 * U} h${w} l${-0.3 * U} ${h - 0.5 * U} h${-(w - 0.6 * U)}z" fill="#D9A66B"/>
      <path d="M${cx - w / 2 + 0.2 * U} ${top + 1.2 * U} h${w - 0.4 * U} M${cx - w / 2 + 0.25 * U} ${top + 1.8 * U} h${w - 0.5 * U}" stroke="#8A5A2B"/>
      <rect x="${cx - 0.9 * U}" y="${top}" width="${1.8 * U}" height="${0.9 * U}" fill="#fff"/><path d="M${cx - 0.9 * U} ${top} l${0.9 * U} ${0.5 * U} l${0.9 * U} ${-0.5 * U}" fill="none"/></g>`;
  }
  if (kind === 'boat') {
    return `<g stroke="${INK}" stroke-width="2"><path d="M${cx - w / 2} ${top + 0.6 * U} h${w} q${-0.4 * U} ${h - 0.6 * U} ${-1.6 * U} ${h - 0.6 * U} h${-(w - 3.2 * U)} q${-1.2 * U} 0 ${-1.6 * U} ${-(h - 0.6 * U)}z" fill="#E36B4A"/>
      <path d="M${cx - w / 2 + 0.3 * U} ${top + 1.3 * U} h${w - 0.6 * U}" stroke="#fff" stroke-width="3"/></g>`;
  }
  return `<g stroke="${INK}" stroke-width="2"><rect x="${cx - w / 2}" y="${top}" width="${w}" height="${h - 0.4 * U}" rx="4" fill="#3B2A22"/>
    <rect x="${cx - w / 2 + 0.3 * U}" y="${top + h * 0.45}" width="${w - 0.6 * U}" height="${0.8 * U}" fill="#fff"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${cx - w / 2 + 0.5 * U + i * 0.7 * U}" y="${top + h * 0.45}" width="${0.35 * U}" height="${0.5 * U}" fill="${INK}" stroke="none"/>`).join('')}
    <rect x="${cx - w / 2 + 0.2 * U}" y="${bottom - 0.4 * U}" width="${0.4 * U}" height="${0.4 * U}" fill="#3B2A22"/><rect x="${cx + w / 2 - 0.6 * U}" y="${bottom - 0.4 * U}" width="${0.4 * U}" height="${0.4 * U}" fill="#3B2A22"/></g>`;
}

function gear(cx, cy, k, cls = '') {
  const R = GEAR_R[k] * U;
  const teeth = GEAR_R[k] * 8;
  const dash = ((2 * Math.PI * R) / (teeth * 2)).toFixed(2);
  return `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${R - 1}" fill="none" stroke="${INK}" stroke-width="${0.45 * U}" stroke-dasharray="${dash} ${dash}"/>
    <circle cx="${cx}" cy="${cy}" r="${R - 0.25 * U}" fill="${GEAR_FILL[k]}" stroke="${INK}" stroke-width="2"/>
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R + 0.5 * U}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`;
}
function pulley(cx, cy, k) {
  const R = PULLEY_R[k] * U * 0.92;
  return `<g><circle cx="${cx}" cy="${cy}" r="${R}" fill="#D9A66B" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="${cx}" cy="${cy}" r="${R - 4}" fill="none" stroke="#8A5A2B" stroke-width="2"/>
    <line x1="${cx - R + 5}" y1="${cy}" x2="${cx + R - 5}" y2="${cy}" stroke="#8A5A2B" stroke-width="2"/></g>`;
}

/** Outer tangent lines of an open belt between two circles. */
function beltPath(a, ra, b, rb) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const th = Math.atan2(dy, dx);
  const be = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d)));
  const seg = (ang) => `M${(a.x + ra * Math.cos(ang)).toFixed(1)} ${(a.y + ra * Math.sin(ang)).toFixed(1)} L${(b.x + rb * Math.cos(ang)).toFixed(1)} ${(b.y + rb * Math.sin(ang)).toFixed(1)}`;
  return `${seg(th + be)} ${seg(th - be)}`;
}

const px = (a) => ({ x: a.x * U, y: a.y * U });

/**
 * opts: sel (axle index picked for a belt), bumps (pairs), path (axle indexes), lift (px),
 * labels { axleIndex: text }, wobble.
 */
export function benchSVG(p, bench, opts = {}) {
  const L = benchLayout(p, bench);
  const ROLL = L.roll;
  const LOAD_X = L.loadX;
  const drumI = bench.axles.findIndex((a) => a.kind === 'drum');
  const drum = px(bench.axles[drumI]);
  const drumR = 1.1 * U;
  let back = '';
  // wall and floor
  // a wooden harbour workshop: planks, a round window to the sea, a lamp
  const WW = Math.max(W, L.x0 + L.w + U);
  back += `<rect width="${WW}" height="${H}" fill="#F3D9AE"/>`;
  for (let x = 0; x < WW / U; x += 2.5) {
    back += `<rect x="${x * U}" y="0" width="${2.5 * U - 2}" height="${FLOOR}" fill="${(x / 2.5) % 2 ? '#F0D2A0' : '#F6DDB5'}"/>`;
    back += `<circle cx="${x * U + 6}" cy="${L.y0 + 1.2 * U}" r="1.6" fill="#C79A63"/><circle cx="${x * U + 6}" cy="${FLOOR - 1.2 * U}" r="1.6" fill="#C79A63"/>`;
  }
  // a round window to the sea, where it does not cover a part
  const minX = Math.min(...bench.axles.map((a) => a.x));
  const win = { x: minX * U, y: L.y0 + 2.2 * U, r: 1.5 * U };
  const free = bench.axles.every((a) => Math.hypot(a.x * U - win.x, a.y * U - win.y) > win.r + 3.3 * U) && Math.hypot(ROLL.x - win.x, ROLL.y - win.y) > win.r + 2 * U;
  if (free && opts.window) back += `<circle cx="${win.x}" cy="${win.y}" r="${win.r + 5}" fill="#C79A63" stroke="${INK}" stroke-width="2.5"/>
    <clipPath id="bnwin"><circle cx="${win.x}" cy="${win.y}" r="${win.r}"/></clipPath>
    <g clip-path="url(#bnwin)"><rect x="${win.x - win.r}" y="${win.y - win.r}" width="${2 * win.r}" height="${2 * win.r}" fill="#BFE9FF"/>
      <rect x="${win.x - win.r}" y="${win.y + 4}" width="${2 * win.r}" height="${win.r}" fill="#4FB3E8"/>
      <path d="M${win.x - 14} ${win.y + 4} l8 -12 v12z" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="${win.x + 14}" cy="${win.y - 12}" r="5" fill="#FFC83A"/></g>
    <circle cx="${win.x}" cy="${win.y}" r="${win.r}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  back += `<rect y="${FLOOR}" width="${WW}" height="${H - FLOOR}" fill="#A9733F"/><line x1="0" y1="${FLOOR}" x2="${WW}" y2="${FLOOR}" stroke="${INK}" stroke-width="2.5"/>`;
  // target height
  const [LH, LW] = LOAD_SIZE[p.load].map((v) => v * U);
  const goalY = FLOOR - LIFT - LH;
  back += `<line x1="${LOAD_X - LW / 2 - 0.6 * U}" y1="${goalY}" x2="${LOAD_X + LW / 2 + 0.6 * U}" y2="${goalY}" stroke="#12A564" stroke-width="2.5" stroke-dasharray="6 4"/>
    <path d="M${LOAD_X + LW / 2 + 0.7 * U} ${goalY} v-16 l-12 5 l12 5" fill="#12A564" stroke="${INK}" stroke-width="1.5"/>`;
  if (p.needRate) back += `<rect x="${LOAD_X - 2 * U}" y="${goalY - 3.2 * U}" width="${4 * U}" height="${3 * U}" rx="4" fill="#BFE6FA" stroke="${INK}" stroke-width="2"/><text x="${LOAD_X}" y="${goalY - 1.2 * U}" class="bn-emoji">⛵</text>`;
  // pulley block on the ceiling
  back += `<rect x="${ROLL.x - 4}" y="${L.y0 - 2}" width="8" height="${ROLL.y - L.y0 + 2}" fill="${INK}"/><circle cx="${ROLL.x}" cy="${ROLL.y}" r="${ROLL.r}" fill="#C9CBD6" stroke="${INK}" stroke-width="2"/>`;
  // rope: drum top -> block -> load
  back += `<path d="M${drum.x} ${drum.y - drumR} L${ROLL.x} ${ROLL.y - ROLL.r}" stroke="#8A5A2B" stroke-width="3" fill="none"/>`;

  // belts (behind everything on the axles)
  let belts = '';
  for (const b of bench.belts) {
    const A = bench.axles[b.a];
    const B = bench.axles[b.b];
    if (!A.pulley || !B.pulley) continue;
    belts += `<path d="${beltPath(px(A), PULLEY_R[A.pulley] * U * 0.92, px(B), PULLEY_R[B.pulley] * U * 0.92)}" class="bn-belt"/>`;
  }
  // axles
  let parts = '';
  const bumped = new Set((opts.bumps || []).flatMap((c) => [c.a, c.b]));
  bench.axles.forEach((a, i) => {
    const c = px(a);
    let inner = '';
    if (a.kind === 'drum') inner += `<circle cx="${c.x}" cy="${c.y}" r="${drumR}" fill="#8A5A2B" stroke="${INK}" stroke-width="2"/><path d="M${c.x - drumR} ${c.y - 4} h${2 * drumR} M${c.x - drumR} ${c.y + 3} h${2 * drumR}" stroke="#D9A66B" stroke-width="2"/>`;
    const items = [];
    if (a.gear) items.push([GEAR_R[a.gear], gear(c.x, c.y, a.gear, bumped.has(i) ? 'bump' : '')]);
    if (a.pulley) items.push([PULLEY_R[a.pulley] * 0.92, pulley(c.x, c.y, a.pulley)]);
    items.sort((x, y) => y[0] - x[0]);
    inner += items.map((x) => x[1]).join('');
    if (a.kind === 'crank')
      inner += `<line x1="${c.x}" y1="${c.y}" x2="${c.x + 3 * U}" y2="${c.y}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="${c.x + 3 * U}" cy="${c.y}" r="${0.55 * U}" fill="#FF5A36" stroke="${INK}" stroke-width="2"/>`;
    inner += `<circle cx="${c.x}" cy="${c.y}" r="4" fill="${INK}"/>`;
    parts += `<g class="spin" data-i="${i}">${inner}</g>`;
    if (!a.gear && !a.pulley && a.kind !== 'crank') parts += `<circle cx="${c.x}" cy="${c.y}" r="${0.9 * U}" fill="none" stroke="#9AA3BF" stroke-width="2" stroke-dasharray="4 4"/>`;
    const tag = a.kind === 'crank' ? '✋' : a.kind === 'drum' ? '🧵' : '';
    if (tag) parts += `<text x="${c.x - 1.6 * U}" y="${c.y - 1.6 * U}" class="bn-tag">${tag}</text>`;
    if ((opts.path || []).includes(i)) parts += `<circle cx="${c.x}" cy="${c.y}" r="${(Math.max(GEAR_R[a.gear] || 1, PULLEY_R[a.pulley] || 1) + 0.4) * U}" class="bn-path"/>`;
    if (opts.labels?.[i]) parts += `<g class="bn-label"><rect x="${c.x - 22}" y="${c.y + 8}" width="44" height="16" rx="8"/><text x="${c.x}" y="${c.y + 20}">${opts.labels[i]}</text></g>`;
    if (opts.sel === i) parts += `<circle cx="${c.x}" cy="${c.y}" r="${1.4 * U}" class="bn-sel"/>`;
  });
  // help outlines: where a part of the solution goes
  for (const gp of opts.ghost || []) {
    const a = bench.axles[gp.i];
    if ((GEAR_R[gp.part] && a.gear === gp.part) || (PULLEY_R[gp.part] && a.pulley === gp.part)) continue;
    const c = px(a);
    const r = (GEAR_R[gp.part] || PULLEY_R[gp.part] * 0.92) * U;
    parts += `<circle cx="${c.x}" cy="${c.y}" r="${r}" class="bn-ghost"/>`;
  }
  for (const i of opts.wrong || []) {
    const a = bench.axles[i];
    const c = px(a);
    parts += `<circle cx="${c.x}" cy="${c.y}" r="${(Math.max(GEAR_R[a.gear] || 1, PULLEY_R[a.pulley] || 1) + 0.5) * U}" class="bn-wrong"/>`;
  }
  // load and rope down to it
  const lift = opts.lift || 0;
  const loadTop = FLOOR - LH - lift + (p.load === 'anchor' ? 0.4 * U : 0);
  const load = `<line class="bn-rope" x1="${LOAD_X}" y1="${ROLL.y}" x2="${LOAD_X}" y2="${loadTop}" stroke="#8A5A2B" stroke-width="3"/>
    <g class="bn-load" data-x="${LOAD_X}"><g transform="translate(0 ${-lift})">
      ${loadShape(p.load, LOAD_X, FLOOR)}
      <g class="bn-kgtag"><rect x="${LOAD_X + LW / 2 - 0.2 * U}" y="${FLOOR - LH * 0.6 - 0.7 * U}" width="${2.6 * U}" height="${1.3 * U}" rx="${0.6 * U}" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <text x="${LOAD_X + LW / 2 + 1.1 * U}" y="${FLOOR - LH * 0.6 + 0.25 * U}" class="bn-kg">${p.weight} kg</text></g></g></g>`;
  // tap targets
  let hits = '';
  bench.axles.forEach((a, i) => {
    const c = px(a);
    const r = Math.max(1.8 * U, ((a.gear ? GEAR_R[a.gear] : 0) + 0.3) * U);
    hits += `<circle cx="${c.x}" cy="${c.y}" r="${r}" fill="transparent" data-act="bnAxle" data-i="${i}"/>`;
  });
  return `<svg class="bench ${opts.wobble ? 'wobble' : ''}" viewBox="${L.x0} ${L.y0} ${L.w} ${L.h}" role="img" aria-label="Werkbank">${back}${belts}${parts}${load}${hits}</svg>`;
}
