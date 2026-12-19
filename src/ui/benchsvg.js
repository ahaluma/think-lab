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
const ROLL = { x: 17 * U, y: 2.6 * U, r: 0.8 * U }; // the pulley block the rope runs over
const LOAD_X = ROLL.x + ROLL.r;
const GEAR_FILL = { gs: '#7FD3C4', gm: '#9DB7F5', gl: '#F7A9C4' };
const EMOJI = { anchor: '⚓', mail: '📮', boat: '🛶', piano: '🎹' };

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
  const drumI = bench.axles.findIndex((a) => a.kind === 'drum');
  const drum = px(bench.axles[drumI]);
  const drumR = 1.1 * U;
  let back = '';
  // wall and floor
  // a wooden harbour workshop: planks, a round window to the sea, a lamp
  back += `<rect width="${W}" height="${H}" fill="#F3D9AE"/>`;
  for (let x = 0; x < 20; x += 2.5) {
    back += `<rect x="${x * U}" y="0" width="${2.5 * U - 2}" height="${FLOOR}" fill="${(x / 2.5) % 2 ? '#F0D2A0' : '#F6DDB5'}"/>`;
    back += `<circle cx="${x * U + 6}" cy="${1.2 * U}" r="1.6" fill="#C79A63"/><circle cx="${x * U + 6}" cy="${FLOOR - 1.2 * U}" r="1.6" fill="#C79A63"/>`;
  }
  const win = { x: 11 * U, y: 4.2 * U, r: 2.2 * U };
  back += `<circle cx="${win.x}" cy="${win.y}" r="${win.r + 5}" fill="#C79A63" stroke="${INK}" stroke-width="2.5"/>
    <clipPath id="bnwin"><circle cx="${win.x}" cy="${win.y}" r="${win.r}"/></clipPath>
    <g clip-path="url(#bnwin)"><rect x="${win.x - win.r}" y="${win.y - win.r}" width="${2 * win.r}" height="${2 * win.r}" fill="#BFE9FF"/>
      <rect x="${win.x - win.r}" y="${win.y + 4}" width="${2 * win.r}" height="${win.r}" fill="#4FB3E8"/>
      <path d="M${win.x - 14} ${win.y + 4} l8 -12 v12z" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="${win.x + 14}" cy="${win.y - 12}" r="5" fill="#FFC83A"/></g>
    <circle cx="${win.x}" cy="${win.y}" r="${win.r}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  back += `<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#A9733F"/><line x1="0" y1="${FLOOR}" x2="${W}" y2="${FLOOR}" stroke="${INK}" stroke-width="2.5"/>`;
  // target height
  const goalY = FLOOR - LIFT - 2.4 * U;
  back += `<line x1="${LOAD_X - 2.2 * U}" y1="${goalY}" x2="${W - 4}" y2="${goalY}" stroke="#12A564" stroke-width="2.5" stroke-dasharray="6 4"/>
    <path d="M${W - 6} ${goalY} v-16 l-12 5 l12 5" fill="#12A564" stroke="${INK}" stroke-width="1.5"/>`;
  if (p.needRate) back += `<rect x="${LOAD_X - 2 * U}" y="${goalY - 3.2 * U}" width="${4 * U}" height="${3 * U}" rx="4" fill="#BFE6FA" stroke="${INK}" stroke-width="2"/><text x="${LOAD_X}" y="${goalY - 1.2 * U}" class="bn-emoji">⛵</text>`;
  // pulley block on the ceiling
  back += `<rect x="${ROLL.x - 4}" y="0" width="8" height="${ROLL.y}" fill="${INK}"/><circle cx="${ROLL.x}" cy="${ROLL.y}" r="${ROLL.r}" fill="#C9CBD6" stroke="${INK}" stroke-width="2"/>`;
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
      inner += `<line x1="${c.x}" y1="${c.y}" x2="${c.x + 2.4 * U}" y2="${c.y}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="${c.x + 2.4 * U}" cy="${c.y}" r="${0.55 * U}" fill="#FF5A36" stroke="${INK}" stroke-width="2"/>`;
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
  const loadTop = FLOOR - 2.4 * U - lift;
  const load = `<line class="bn-rope" x1="${LOAD_X}" y1="${ROLL.y}" x2="${LOAD_X}" y2="${loadTop}" stroke="#8A5A2B" stroke-width="3"/>
    <g class="bn-load" data-x="${LOAD_X}"><g transform="translate(0 ${-lift})">
      <rect x="${LOAD_X - 1.4 * U}" y="${FLOOR - 2.4 * U}" width="${2.8 * U}" height="${2.4 * U}" rx="5" fill="#E8B96A" stroke="${INK}" stroke-width="2"/>
      <text x="${LOAD_X}" y="${FLOOR - 0.7 * U}" class="bn-emoji">${EMOJI[p.load]}</text>
      <text x="${LOAD_X}" y="${FLOOR - 2.7 * U}" class="bn-kg">${p.weight} kg</text></g></g>`;
  // tap targets
  let hits = '';
  bench.axles.forEach((a, i) => {
    const c = px(a);
    const r = Math.max(1.8 * U, ((a.gear ? GEAR_R[a.gear] : 0) + 0.3) * U);
    hits += `<circle cx="${c.x}" cy="${c.y}" r="${r}" fill="transparent" data-act="bnAxle" data-i="${i}"/>`;
  });
  return `<svg class="bench ${opts.wobble ? 'wobble' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Werkbank">${back}${belts}${parts}${load}${hits}</svg>`;
}
