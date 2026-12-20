// Scenes for the lever and the ramp, drawn to scale so sizes compare like in real life.
// Lever: 1 m = 120 px. Ramp: 1 m = 70 px. A child is 1.30 m tall in both.
// Every moving thing is its own group, so the animation in app.js can move it:
//   .sp-plank (rotates about the stone), .sp-rock, .sp-barrel-at / .sp-barrel-spin,
//   .sp-pusher (the child walking up the ramp), .sp-arm (the arm reaching the plank end),
//   .sp-gauge-fill (the force gauge).
import { rampRun } from '../sim/simple.js';

const INK = '#1B2140';
export const SW = 380;
export const SH = 280;
const rad = (d) => (d * Math.PI) / 180;
const rot = (x, y, cx, cy, deg) => {
  const a = rad(deg);
  return { x: cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), y: cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a) };
};

/** A child about 1.30 m tall standing with feet at (x, ground). Returns the parts and the shoulder. */
function childParts(x, ground, s) {
  const h = 1.3 * s;
  const head = h * 0.13;
  const top = ground - h;
  const sw = Math.max(3, s * 0.04);
  const shoulder = { x, y: top + h * 0.32 };
  const body = `<path d="M${x} ${top + head * 2} L${x} ${top + h * 0.6} M${x} ${top + h * 0.6} L${x - h * 0.1} ${ground} M${x} ${top + h * 0.6} L${x + h * 0.1} ${ground}" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>
    <path d="M${x - h * 0.1} ${top + head * 2.1} h${h * 0.2} l${h * 0.03} ${h * 0.4} h-${h * 0.26}z" fill="#FF8A3D" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
    <circle cx="${x}" cy="${top + head}" r="${head}" fill="#F2C29B" stroke="${INK}" stroke-width="${sw}"/><path d="M${x - head} ${top + head * 0.8} q${head} -${head * 1.4} ${head * 2} 0" fill="#5A3A22"/>`;
  return { body, shoulder, sw, h };
}
const armPath = (sh, hand) => {
  // shoulder -> elbow -> hand, elbow bent a little downwards
  const ex = (sh.x + hand.x) / 2 + 4;
  const ey = (sh.y + hand.y) / 2 + 8;
  return `M${sh.x} ${sh.y} Q${ex} ${ey} ${hand.x.toFixed(1)} ${hand.y.toFixed(1)}`;
};

function sky(ground) {
  // sky and sand reach past the picture so a tall phone screen shows no empty band
  return `<rect x="-400" y="-600" width="${SW + 800}" height="${ground + 600}" fill="#CDEBFA"/><circle cx="${SW - 40}" cy="38" r="18" fill="#FFC83A"/>
    <path d="M0 ${ground - 40} Q60 ${ground - 52} 120 ${ground - 40} T240 ${ground - 40} T380 ${ground - 40} H${SW + 400} V${ground} H-400 V${ground - 40}Z" fill="#8FD3F4"/>
    <rect x="-400" y="${ground}" width="${SW + 800}" height="${SH - ground + 600}" fill="#F6DFA4"/><path d="M-400 ${ground} H${SW + 400}" stroke="${INK}" stroke-width="2.5"/>`;
}

// a stone block (60 kg of stone is about 45 × 30 × 20 cm), centred on 0,0 so it can tilt with the plank
const BLOCK = { w: 0.45 * 120, h: 0.3 * 120 };
function rockShape(label = 60) {
  const { w, h } = BLOCK;
  return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="#9AA3B5" stroke="${INK}" stroke-width="3"/><path d="M${-w / 2 + 6} ${-h / 2 + 7} h${w * 0.4}" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><path d="M${w * 0.1} ${-h / 2} l-6 ${h * 0.45} M${-w * 0.25} ${h / 2} l5 ${-h * 0.35}" stroke="${INK}" stroke-width="1.5" opacity=".45"/>${label ? `<text y="5" text-anchor="middle" font-size="12" font-weight="900" fill="${INK}">${label} kg</text>` : ''}`;
}

/** Force gauge: how hard the child must push, against what the child can. */
export const GAUGE = { x: 14, y: 12, w: 170, h: 14 };
export function gaugeScale(strength) {
  return strength * 3; // the bar ends at three times the child's strength
}
function gaugeSVG(strength, need, concept = false) {
  const { x, y, w, h } = GAUGE;
  const max = gaugeScale(strength);
  const mine = x + (w * strength) / max;
  const fw = need == null ? 0 : (w * Math.min(need, max)) / max;
  const over = need != null && need > strength + 1e-9;
  return `<g class="sp-gauge"><rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 44}" rx="8" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="1.5"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#E9EDF5" stroke="${INK}" stroke-width="1.5"/>
    <rect class="sp-gauge-spare" x="${(x + fw).toFixed(1)}" y="${y}" width="${(need != null && !over ? Math.max(0, mine - x - fw) : 0).toFixed(1)}" height="${h}"/>
    <rect class="sp-gauge-fill ${over ? 'over' : 'ok'}" x="${x}" y="${y}" width="${fw.toFixed(1)}" height="${h}" rx="4"/>
    <path d="M${mine} ${y - 4} v${h + 8}" stroke="${INK}" stroke-width="3"/>
    <text x="${mine}" y="${y + h + 14}" text-anchor="middle" class="sp-gtext">💪 ${concept ? 'deine Kraft' : `${strength} kg`}</text>
    <text class="sp-gauge-need ${concept ? 'concept' : ''}" x="${x + w}" y="${y + h + 30}" text-anchor="end">${need == null ? '' : concept ? (over ? 'zu schwer' : need < strength - 1e-9 ? 'reicht, Kraft übrig!' : 'reicht genau!') : `nötig: ${Math.round(need)} kg${need > max ? ' ▶' : ''}`}</text></g>`;
}

// ------------------------------------------------------------------ lever
export const LV = { s: 120, ground: 222, x0: 44, field: 28, stone: 26, thick: 10 };

export function leverGeom(p, slot) {
  const { ground, x0, field, stone, thick } = LV;
  const len = p.fields * field;
  if (slot == null) return { px: x0 + len / 2, py: ground - thick / 2, a0: 0, a1: 0, len, flat: true };
  const px = x0 + slot * field;
  const py = ground - stone - thick / 2;
  const drop = ground - thick / 2 - py;
  // rock end down on the sand; a very short arm would stand the plank on end, so it tips at most 40°
  const a0 = -Math.min(40, (Math.asin(Math.min(1, drop / (slot * field))) * 180) / Math.PI);
  const a1 = (Math.asin(Math.min(1, drop / ((p.fields - slot) * field))) * 180) / Math.PI; // your end down
  return { px, py, a0, a1, len, level: 0 };
}
/** Where the rock's centre and the plank's right end (your hands) are at plank angle `ang`. */
export function leverPoints(p, geo, ang) {
  const { x0, thick } = LV;
  const rock = rot(x0 + BLOCK.w / 2 + 2, geo.py - thick / 2 - BLOCK.h / 2, geo.px, geo.py, ang);
  const hand = rot(x0 + geo.len, geo.py - thick / 2, geo.px, geo.py, ang);
  return { rock, hand };
}
export const LEVER_CHILD_X = LV.x0 + 10 * LV.field + 30;

/** With numbers: the plank's pieces counted from the stone block, under the sand line. */
function pieceMarks(p) {
  const { ground, x0, field } = LV;
  let m = '';
  for (let k = 0; k <= p.fields; k++) m += `<line x1="${x0 + k * field}" y1="${ground + 8}" x2="${x0 + k * field}" y2="${ground + 16}" stroke="${INK}" stroke-width="2"/>`;
  for (let k = 1; k < p.fields; k++) m += `<text x="${x0 + k * field}" y="${ground + 34}" text-anchor="middle" class="sp-num">${k}</text>`;
  return `<g class="sp-pieces">${m}<text x="${x0}" y="${ground + 56}" class="sp-dim">Stücke vom Block bis zum Klotz</text></g>`;
}

function leverSVG(p, g, o) {
  const { ground, x0, field, stone, thick, s } = LV;
  const geo = leverGeom(p, g.choice);
  const ang = o.angle ?? geo.a0;
  const pts = leverPoints(p, geo, ang);
  const marks = [];
  // wood grain only: the plank has no marks, the child judges the spot by eye
  marks.push(`<path d="M${x0 + 20} ${geo.py} h${geo.len * 0.3} M${x0 + geo.len * 0.5} ${geo.py + 1} h${geo.len * 0.35}" stroke="#8A5A2B" stroke-width="1.2" opacity=".6"/>`);
  const plank = `<g class="sp-plank" transform="rotate(${ang.toFixed(2)} ${geo.px} ${geo.py})">
      <rect x="${x0}" y="${geo.py - thick / 2}" width="${geo.len}" height="${thick}" rx="3" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/>${marks.join('')}</g>`;
  const rk = o.rock || pts.rock;
  const load = p.load === 'barrel' ? `<g transform="translate(0 ${BLOCK.h / 2 - 22})">${barrelShape(22)}</g>` : rockShape(!p.concept && p.weight);
  const rockG = `<g class="sp-rock" transform="translate(${rk.x.toFixed(1)} ${rk.y.toFixed(1)}) rotate(${ang.toFixed(2)})">${load}</g>`;
  const stoneAt = (x, cls = '') => `<path class="${cls}" d="M${x} ${ground - stone} L${x + stone * 0.6} ${ground} H${x - stone * 0.6}Z" fill="#A0683A" stroke="${INK}" stroke-width="2.5"/>`;
  const fulcrum = g.choice != null ? stoneAt(x0 + g.choice * field) : '';
  const ghost = o.ghost != null ? `<path class="sp-ghost" d="M${x0 + o.ghost * field} ${ground - stone} L${x0 + o.ghost * field + stone * 0.6} ${ground} H${x0 + o.ghost * field - stone * 0.6}Z"/>` : '';
  // tap anywhere along the sand under the plank: each spot is a wide, invisible target with a small dot
  const slots = p.cards || p.calc ? '' : p.choices
    .map((c) => {
      const x = x0 + c * field;
      const crossed = o.crossed?.includes(c);
      const on = g.choice === c;
      return `<g class="sp-spot ${on ? 'on' : ''} ${crossed ? 'crossed' : ''}" data-act="spPick" data-c="${c}" role="button" aria-label="Klotz hierhin">
        <rect x="${x - field / 2}" y="${ground - 70}" width="${field}" height="${130}" fill="transparent"/>
        ${crossed ? `<text x="${x}" y="${ground + 30}" text-anchor="middle" class="sp-x">✗</text>` : `<circle cx="${x}" cy="${ground + 24}" r="${on ? 7 : 5}"/>`}</g>`;
    })
    .join('');
  const spare = g.choice == null ? `<g class="sp-spare"><path d="M${LEVER_CHILD_X - 70} ${ground - stone} L${LEVER_CHILD_X - 70 + stone * 0.6} ${ground} H${LEVER_CHILD_X - 70 - stone * 0.6}Z" fill="#A0683A" stroke="${INK}" stroke-width="2.5"/></g>` : '';
  const kid = childParts(LEVER_CHILD_X, ground, s);
  return `<svg class="simple lever" viewBox="0 0 ${SW} ${SH}" role="img" aria-label="Hebel">${sky(ground)}
    ${ghost}${fulcrum}${plank}${rockG}
    <g class="sp-kid ${o.strain ? 'strain' : ''}">${kid.body}<path class="sp-arm" data-sx="${kid.shoulder.x}" data-sy="${kid.shoulder.y}" d="${armPath(kid.shoulder, pts.hand)}" stroke="${INK}" stroke-width="${kid.sw}" stroke-linecap="round" fill="none"/></g>
    ${spare}${gaugeSVG(p.strength, o.need, p.concept)}
    ${p.calc ? pieceMarks(p) : p.cards ? '' : `<text x="${x0}" y="${ground + 52}" class="sp-dim">Tippe unter das Brett: Dort kommt der Klotz hin.</text>`}${slots}</svg>`;
}

// ------------------------------------------------------------------ ramp
export const RP = { s: 70, ground: 226, jettyX: 296, boulderX: 51, startX: 150 };
export const BARREL_R = 0.3 * RP.s; // barrel 60 cm
export const KID_GAP = 26; // from the barrel's back to the child's feet
export function rampGeom(p, L) {
  const { s, ground, jettyX } = RP;
  const top = ground - p.height * s;
  if (L == null) return null;
  const run = rampRun(L, p.height);
  const fits = run <= p.space + 1e-9;
  // a board that does not fit rests on the boulder and sticks out past the jetty
  const x0 = fits ? jettyX - run * s : jettyX - p.space * s;
  return { x0, y0: ground, x1: fits ? jettyX : x0 + run * s, y1: top, fits, top };
}

function barrelShape(r) {
  return `<circle r="${r}" fill="#B9773E" stroke="${INK}" stroke-width="3"/><circle r="${r * 0.72}" fill="none" stroke="#6E4422" stroke-width="2.5"/><path d="M${-r * 0.7} 0 H${r * 0.7} M0 ${-r * 0.7} V${r * 0.7}" stroke="#6E4422" stroke-width="2"/><circle r="${r * 0.16}" fill="#6E4422"/>`;
}

function rampSVG(p, g, o) {
  const { s, ground, jettyX, startX } = RP;
  const boulderX = jettyX - p.space * s; // the rocks end where the sand begins
  const top = ground - p.height * s;
  const geo = rampGeom(p, g.choice);
  const jetty = `<rect x="${jettyX}" y="${top}" width="${SW - jettyX + 400}" height="${ground - top}" fill="#B07A46" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${jettyX} ${top + 18} H${SW + 400} M${jettyX} ${top + 40} H${SW + 400} M${jettyX} ${top + 62} H${SW + 400}" stroke="${INK}" stroke-width="1.5" opacity=".4"/>
    <path d="M${jettyX + 46} ${top} v-30 h24 l6 10 l-6 10 h-24" fill="#FF5A36" stroke="${INK}" stroke-width="2"/>`;
  const boulder = `<path d="M-400 ${ground} V${ground - 70} H0 Q20 ${ground - 96} ${boulderX - 6} ${ground - 72} Q${boulderX + 6} ${ground - 40} ${boulderX} ${ground}Z" fill="#9AA3B5" stroke="${INK}" stroke-width="3"/>`;
  const dims = p.concept ? '' : `<path d="M${jettyX + 22} ${top + 2} v${ground - top - 4}" stroke="${INK}" stroke-width="1.5" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${jettyX + 28}" y="${(top + ground) / 2 + 4}" class="sp-dim">${p.height} m</text>
    <path d="M${boulderX} ${ground + 18} H${jettyX}" stroke="${INK}" stroke-width="1.5" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${(boulderX + jettyX) / 2}" y="${ground + 34}" text-anchor="middle" class="sp-dim">${String(p.space).replace('.', ',')} m Sand</text>`;
  const board = geo
    ? `<g class="sp-board ${geo.fits ? '' : 'nofit'}"><path d="M${geo.x0} ${geo.y0} L${geo.x1} ${geo.y1}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${geo.x0} ${geo.y0} L${geo.x1} ${geo.y1}" stroke="#D9A66B" stroke-width="7" stroke-linecap="round"/></g>`
    : '';
  const ghostGeo = o.ghost != null ? rampGeom(p, o.ghost) : null;
  const ghost = ghostGeo ? `<path class="sp-ghostline" d="M${ghostGeo.x0} ${ghostGeo.y0} L${ghostGeo.x1} ${ghostGeo.y1}"/>` : '';
  const b = o.barrel || { x: startX, y: ground - BARREL_R, spin: 0 };
  const kidAt = o.kid || { x: b.x - BARREL_R - KID_GAP, y: ground, lean: 0 };
  const kid = childParts(0, 0, s);
  const hy = kid.h * 0.42 - BARREL_R;
  const hand = { x: KID_GAP + BARREL_R - Math.sqrt(Math.max(0, BARREL_R * BARREL_R - hy * hy)), y: -kid.h * 0.42 };
  return `<svg class="simple ramp" viewBox="0 0 ${SW} ${SH}" role="img" aria-label="Rampe"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="${INK}"/></marker></defs>${sky(ground)}
    ${jetty}${boulder}${ghost}${board}
    <g class="sp-pusher ${o.strain ? 'strain' : ''}" transform="translate(${kidAt.x.toFixed(1)} ${kidAt.y.toFixed(1)}) rotate(${(kidAt.lean || 0).toFixed(1)})">${kid.body}<path d="${armPath(kid.shoulder, hand)}" stroke="${INK}" stroke-width="${kid.sw}" stroke-linecap="round" fill="none"/></g>
    <g class="sp-barrel-at" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})"><g class="sp-barrel-spin" transform="rotate(${(b.spin || 0).toFixed(1)})">${barrelShape(BARREL_R)}</g></g>
    ${gaugeSVG(p.strength, o.need, p.concept)}${dims}</svg>`;
}

export function simpleSVG(p, g, o = {}) {
  return p.kind === 'lever' ? leverSVG(p, g, o) : rampSVG(p, g, o);
}

export { armPath, gaugeSVG };

/** A picture card for the easiest lever: plank, stone block on the left, your hand on the right,
 * and the wooden block at spot `c`. Drawn simple and big so the one difference is easy to see. */
export function leverCardIcon(c, fields) {
  const x0 = 8, x1 = 112, y = 40;
  const x = x0 + ((x1 - x0) * c) / fields;
  return `<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">
    <line x1="0" y1="62" x2="120" y2="62" stroke="#D9A66B" stroke-width="3"/>
    <rect x="${x0}" y="${y - 22}" width="22" height="18" rx="3" fill="#8E96A8" stroke="${INK}" stroke-width="2.5"/>
    <rect x="${x0}" y="${y - 4}" width="${x1 - x0}" height="7" rx="2" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${x} ${y + 3} L${x + 13} 62 H${x - 13}Z" fill="#E0802F" stroke="${INK}" stroke-width="2.5"/>
    <text x="${x1 - 4}" y="${y - 10}" font-size="20" text-anchor="middle">✋</text></svg>`;
}

/** A picture card for the ramp: rocks on the left, the jetty on the right, and a board of length L. */
export function rampCardIcon(L, p) {
  const k = 100 / (p.space + 1); // px per m
  const jx = 112, g = 60, top = g - p.height * k;
  const run = Math.sqrt(Math.max(0, L * L - p.height * p.height));
  const bx = jx - run * k;
  const rockX = jx - p.space * k;
  return `<svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">
    <line x1="0" y1="${g}" x2="120" y2="${g}" stroke="#D9A66B" stroke-width="3"/>
    <path d="M0 ${g} V${g - 18} Q${rockX - 4} ${g - 24} ${rockX} ${g}Z" fill="#9AA3B5" stroke="${INK}" stroke-width="2"/>
    <rect x="${jx}" y="${top}" width="12" height="${g - top}" fill="#B07A46" stroke="${INK}" stroke-width="2"/>
    <line x1="${bx}" y1="${g}" x2="${jx}" y2="${top}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <line x1="${bx}" y1="${g}" x2="${jx}" y2="${top}" stroke="#E0802F" stroke-width="3" stroke-linecap="round"/></svg>`;
}

/** Board icons for the crate. */
export function boardIcon(L) {
  const w = 12 + L * 10;
  return `<svg viewBox="0 0 56 40" width="56" height="40" aria-hidden="true"><path d="M${28 - w / 2} 30 L${28 + w / 2} 12" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${28 - w / 2} 30 L${28 + w / 2} 12" stroke="#D9A66B" stroke-width="4" stroke-linecap="round"/></svg>`;
}
