// Scenes for the lever and the ramp, drawn to scale so sizes compare like in real life.
// Lever: 1 m = 120 px. Ramp: 1 m = 70 px. A child is 1.30 m tall in both.
import { rampRun } from '../sim/simple.js';

const INK = '#1B2140';
export const SW = 380;
export const SH = 280;

function child(x, ground, s, pose = 'stand') {
  // a child about 1.30 m tall; s = px per metre
  const h = 1.3 * s;
  const head = h * 0.13;
  const top = ground - h;
  const arms = pose === 'push' ? `M${x} ${top + h * 0.32} L${x - h * 0.3} ${top + h * 0.42}` : pose === 'down' ? `M${x} ${top + h * 0.32} L${x - h * 0.28} ${top + h * 0.58}` : `M${x} ${top + h * 0.32} L${x - h * 0.16} ${top + h * 0.52} M${x} ${top + h * 0.32} L${x + h * 0.14} ${top + h * 0.52}`;
  return `<g class="sp-child" stroke="${INK}" stroke-width="${Math.max(3, s * 0.04)}" stroke-linecap="round" fill="none">
    <path d="M${x} ${top + head * 2} L${x} ${top + h * 0.6} M${x} ${top + h * 0.6} L${x - h * 0.1} ${ground} M${x} ${top + h * 0.6} L${x + h * 0.1} ${ground} ${arms}"/>
    <path d="M${x - h * 0.1} ${top + head * 2.1} h${h * 0.2} l${h * 0.03} ${h * 0.4} h-${h * 0.26}z" fill="#FF8A3D"/>
    <circle cx="${x}" cy="${top + head}" r="${head}" fill="#F2C29B"/><path d="M${x - head} ${top + head * 0.8} q${head} -${head * 1.4} ${head * 2} 0" fill="#5A3A22"/></g>`;
}

function sky(ground) {
  // sky and sand reach past the picture so a tall phone screen shows no empty band
  return `<rect x="-400" y="-600" width="${SW + 800}" height="${ground + 600}" fill="#CDEBFA"/><circle cx="${SW - 40}" cy="38" r="18" fill="#FFC83A"/>
    <path d="M0 ${ground - 40} Q60 ${ground - 52} 120 ${ground - 40} T240 ${ground - 40} T380 ${ground - 40} H${SW + 400} V${ground} H-400 V${ground - 40}Z" fill="#8FD3F4"/>
    <rect x="-400" y="${ground}" width="${SW + 800}" height="${SH - ground + 600}" fill="#F6DFA4"/><path d="M-400 ${ground} H${SW + 400}" stroke="${INK}" stroke-width="2.5"/>`;
}

function rock(cx, cy, r) {
  return `<path d="M${cx - r} ${cy + r * 0.2} Q${cx - r * 0.95} ${cy - r * 0.8} ${cx - r * 0.1} ${cy - r} Q${cx + r * 0.9} ${cy - r * 0.9} ${cx + r} ${cy + r * 0.1} Q${cx + r * 0.8} ${cy + r} ${cx} ${cy + r} Q${cx - r * 0.8} ${cy + r} ${cx - r} ${cy + r * 0.2}Z" fill="#9AA3B5" stroke="${INK}" stroke-width="3"/><path d="M${cx - r * 0.4} ${cy - r * 0.3} q${r * 0.3} -${r * 0.2} ${r * 0.6} 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>`;
}

// ------------------------------------------------------------------ lever
export const LV = { s: 120, ground: 222, x0: 44, field: 56, stone: 36, thick: 10 };
export function leverGeom(p, slot) {
  const { ground, x0, field, stone, thick } = LV;
  const len = p.fields * field;
  if (slot == null) return { px: x0 + len / 2, py: ground - thick / 2, a0: 0, a1: 0, len };
  const px = x0 + slot * field;
  const py = ground - stone - thick / 2;
  const drop = ground - thick / 2 - py;
  const a0 = -(Math.asin(Math.min(1, drop / (slot * field))) * 180) / Math.PI; // rock end down on the sand
  const a1 = (Math.asin(Math.min(1, drop / ((p.fields - slot) * field))) * 180) / Math.PI; // your end down
  return { px, py, a0, a1, len };
}

function leverSVG(p, g, o) {
  const { ground, x0, field, stone, thick, s } = LV;
  const geo = leverGeom(p, g.choice);
  const len = geo.len;
  const rr = 0.24 * s; // rock 48 cm across
  const marks = [];
  for (let k = 1; k < p.fields; k++) marks.push(`<path d="M${x0 + k * field} ${geo.py - thick / 2} v${thick}" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`);
  const ang = o.angle ?? geo.a0;
  const plank = `<g class="sp-plank" style="transform-origin:${geo.px}px ${geo.py}px" transform="rotate(${ang} ${geo.px} ${geo.py})">
      <rect x="${x0}" y="${geo.py - thick / 2}" width="${len}" height="${thick}" rx="3" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/>${marks.join('')}
      <g class="sp-load">${rock(x0 + rr * 0.9, geo.py - thick / 2 - rr * 0.92, rr)}</g></g>`;
  const stoneAt = (x, cls = '') => `<path class="${cls}" d="M${x} ${ground - stone} L${x + stone * 0.6} ${ground} H${x - stone * 0.6}Z" fill="#7C8597" stroke="${INK}" stroke-width="2.5"/>`;
  const fulcrum = g.choice != null ? stoneAt(x0 + g.choice * field) : '';
  const ghost = o.ghost != null ? `<path class="sp-ghost" d="M${x0 + o.ghost * field} ${ground - stone} L${x0 + o.ghost * field + stone * 0.6} ${ground} H${x0 + o.ghost * field - stone * 0.6}Z"/>` : '';
  const slots = p.choices
    .map((c) => {
      const x = x0 + c * field;
      const crossed = o.crossed?.includes(c);
      return `<g class="sp-slot ${g.choice === c ? 'on' : ''} ${crossed ? 'crossed' : ''}" data-act="spPick" data-c="${c}" role="button" aria-label="Stein an Stelle ${c}">
        <circle cx="${x}" cy="${ground + 32}" r="20"/><text x="${x}" y="${ground + 38}" text-anchor="middle">${crossed ? '✗' : c}</text></g>`;
    })
    .join('');
  const handX = x0 + len + 16;
  return `<svg class="simple lever" viewBox="0 0 ${SW} ${SH}" role="img" aria-label="Hebel">${sky(ground)}
    ${ghost}${fulcrum}${plank}${child(handX + 10, ground, s, 'down')}
    <text x="${x0}" y="${ground + 66}" class="sp-dim">0,5 m je Feld · Brett 2,5 m</text>${slots}</svg>`;
}

// ------------------------------------------------------------------ ramp
export const RP = { s: 70, ground: 226, jettyX: 296, boulderX: 51 };
export function rampGeom(p, L) {
  const { s, ground, jettyX } = RP;
  const top = ground - p.height * s;
  if (L == null) return null;
  const run = rampRun(L, p.height);
  const fits = run <= p.space + 1e-9;
  // a board that does not fit rests on the boulder and sticks out past the jetty
  const x0 = fits ? jettyX - run * s : RP.boulderX;
  return { x0, y0: ground, x1: fits ? jettyX : x0 + run * s, y1: top, fits, top };
}

function barrel(cx, cy, r) {
  return `<g class="sp-barrel"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#B9773E" stroke="${INK}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="#6E4422" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="${r * 0.18}" fill="#6E4422"/></g>`;
}

function rampSVG(p, g, o) {
  const { s, ground, jettyX, boulderX } = RP;
  const top = ground - p.height * s;
  const geo = rampGeom(p, g.choice);
  const jetty = `<rect x="${jettyX}" y="${top}" width="${SW - jettyX}" height="${ground - top}" fill="#B07A46" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${jettyX} ${top + 18} H${SW} M${jettyX} ${top + 40} H${SW} M${jettyX} ${top + 62} H${SW}" stroke="${INK}" stroke-width="1.5" opacity=".4"/>
    <path d="M${jettyX + 40} ${top} v-30 h24 l6 10 l-6 10 h-24" fill="#FF5A36" stroke="${INK}" stroke-width="2"/>`;
  const boulder = `<path d="M0 ${ground} V${ground - 70} Q20 ${ground - 96} ${boulderX - 6} ${ground - 72} Q${boulderX + 6} ${ground - 40} ${boulderX} ${ground}Z" fill="#9AA3B5" stroke="${INK}" stroke-width="3"/>`;
  const dims = `<path d="M${jettyX + 22} ${top + 2} v${ground - top - 4}" stroke="${INK}" stroke-width="1.5" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${jettyX + 28}" y="${(top + ground) / 2 + 4}" class="sp-dim">1 m</text>
    <path d="M${boulderX} ${ground + 18} H${jettyX}" stroke="${INK}" stroke-width="1.5" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${(boulderX + jettyX) / 2}" y="${ground + 34}" text-anchor="middle" class="sp-dim">${String(p.space).replace('.', ',')} m Sand</text>`;
  const board = geo
    ? `<g class="sp-board ${geo.fits ? '' : 'nofit'}"><path d="M${geo.x0} ${geo.y0} L${geo.x1} ${geo.y1}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${geo.x0} ${geo.y0} L${geo.x1} ${geo.y1}" stroke="#D9A66B" stroke-width="7" stroke-linecap="round"/></g>`
    : '';
  const ghostGeo = o.ghost != null ? rampGeom(p, o.ghost) : null;
  const ghost = ghostGeo ? `<path class="sp-ghostline" d="M${ghostGeo.x0} ${ghostGeo.y0} L${ghostGeo.x1} ${ghostGeo.y1}"/>` : '';
  const br = 0.3 * s; // barrel 60 cm
  const bx = o.barrel?.x ?? 150;
  const by = o.barrel?.y ?? ground - br;
  return `<svg class="simple ramp" viewBox="0 0 ${SW} ${SH}" role="img" aria-label="Rampe"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="${INK}"/></marker></defs>${sky(ground)}
    ${jetty}${boulder}${ghost}${board}<g class="sp-load" transform="translate(${bx - 150} ${by - (ground - br)})">${barrel(150, ground - br, br)}</g>${o.barrel ? '' : child(108, ground, s, 'push')}${dims}</svg>`;
}

export function simpleSVG(p, g, o = {}) {
  return p.kind === 'lever' ? leverSVG(p, g, o) : rampSVG(p, g, o);
}

/** Board icons for the crate. */
export function boardIcon(L) {
  const w = 12 + L * 10;
  return `<svg viewBox="0 0 56 40" width="56" height="40" aria-hidden="true"><path d="M${28 - w / 2} 30 L${28 + w / 2} 12" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${28 - w / 2} 30 L${28 + w / 2} 12" stroke="#D9A66B" stroke-width="4" stroke-linecap="round"/></svg>`;
}
