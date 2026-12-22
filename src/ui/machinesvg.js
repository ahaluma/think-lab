// Scenes for the wheel and axle, the pulley and the gears on the Werkzeug-Strand.
// Each kind has: a scene (scene(p, g, o)), a crate icon (icon(p, c)) and an animation
// (animate(svg, p, choice, out) -> { T, frame(q) }). The force gauge comes from simplesvg.js.
import { gaugeSVG, armPath } from './simplesvg.js';

const INK = '#1B2140';
const W = 380;
const H = 280;
const rad = (d) => (d * Math.PI) / 180;
const ease = (r) => (r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2);
const c01 = (x) => Math.max(0, Math.min(1, x));

function ground(y, sky = '#CDEBFA', sand = '#E9D3A6') {
  return `<rect x="-400" y="-600" width="${W + 800}" height="${y + 600}" fill="${sky}"/><rect x="-400" y="${y}" width="${W + 800}" height="${H - y + 600}" fill="${sand}"/><path d="M-400 ${y} H${W + 400}" stroke="${INK}" stroke-width="2.5"/>`;
}
function kid(x, gy, s) {
  const h = 1.3 * s;
  const head = h * 0.13;
  const top = gy - h;
  const sw = Math.max(3, s * 0.035);
  return {
    sw,
    shoulder: { x, y: top + h * 0.32 },
    body: `<path d="M${x} ${top + head * 2} L${x} ${top + h * 0.6} M${x} ${top + h * 0.6} L${x - h * 0.1} ${gy} M${x} ${top + h * 0.6} L${x + h * 0.1} ${gy}" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>
      <path d="M${x - h * 0.1} ${top + head * 2.1} h${h * 0.2} l${h * 0.03} ${h * 0.4} h-${h * 0.26}z" fill="#FF8A3D" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
      <circle cx="${x}" cy="${top + head}" r="${head}" fill="#F2C29B" stroke="${INK}" stroke-width="${sw}"/><path d="M${x - head} ${top + head * 0.8} q${head} -${head * 1.4} ${head * 2} 0" fill="#5A3A22"/>`,
  };
}
export function gearPath(r, teeth) {
  // a gear outline with `teeth` square-ish teeth, centred on 0,0
  const d = [];
  const tooth = 2 * Math.PI / teeth;
  const ro = r + Math.max(3, r * 0.14);
  for (let i = 0; i < teeth; i++) {
    const a = i * tooth;
    const pts = [[r, a], [ro, a + tooth * 0.15], [ro, a + tooth * 0.45], [r, a + tooth * 0.6]];
    for (const [rr, aa] of pts) d.push(`${(rr * Math.cos(aa)).toFixed(1)} ${(rr * Math.sin(aa)).toFixed(1)}`);
  }
  return `M${d.join(' L')}Z`;
}
function gear(r, teeth, fill) {
  return `<path d="${gearPath(r, teeth)}" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle r="${r * 0.55}" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".4"/><path d="M${-r * 0.5} 0 H${r * 0.5}" stroke="${INK}" stroke-width="2" opacity=".35"/><circle r="${Math.max(3, r * 0.14)}" fill="${INK}"/>`;
}
const turnArrow = (x, y, r, cw, color) => {
  const s = cw ? 1 : 0;
  const a0 = rad(-150);
  const a1 = rad(-30);
  const p0 = cw ? [x + r * Math.cos(a0), y + r * Math.sin(a0)] : [x + r * Math.cos(a1), y + r * Math.sin(a1)];
  const p1 = cw ? [x + r * Math.cos(a1), y + r * Math.sin(a1)] : [x + r * Math.cos(a0), y + r * Math.sin(a0)];
  return `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${r} ${r} 0 0 ${s} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" stroke="${color}" stroke-width="4" fill="none" marker-end="url(#mh-${color.slice(1)})"/>`;
};
const arrowDefs = () => ['3CC27A', 'FF5A36', '1B2140', '3B6EA8'].map((c) => `<marker id="mh-${c}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#${c}"/></marker>`).join('');

// ------------------------------------------------------------------ wheel and axle: the well
// 1 m = 150 px. Axle 10 cm radius = 15 px. A hut wall stands 40 cm (60 px) from the axle.
const WL = { s: 150, gy: 250, ax: 150, ay: 112, wellTop: 162, wellL: 92, wellR: 208 };
const cm = (x) => (x / 100) * WL.s;
function wheelScene(p, g, o) {
  const { s, gy, ax, ay, wellTop, wellL, wellR } = WL;
  const wallX = ax + cm(p.room);
  const L = g.choice == null ? null : cm(g.choice);
  const ang = o.crank ?? -90;
  const hx = L == null ? null : ax + L * Math.cos(rad(ang));
  const hy = L == null ? null : ay + L * Math.sin(rad(ang));
  const bucketY = o.bucketY ?? gy - 22; // down in the well, behind its front wall
  const k = kid(48, gy, s);
  const hand = hx == null ? { x: k.shoulder.x + 26, y: k.shoulder.y + 34 } : { x: hx, y: hy };
  const crank = L == null ? '' : `<g class="mw-crank"><path d="M${ax} ${ay} L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${ax} ${ay} L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="#9AA3B5" stroke-width="4" stroke-linecap="round"/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/></g>`;
  const ghost = o.ghost != null ? `<circle class="sp-ghostring" cx="${ax}" cy="${ay}" r="${cm(o.ghost)}"/>` : '';
  const reach = L == null ? '' : `<circle cx="${ax}" cy="${ay}" r="${L}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="3 5" opacity=".45"/>`;
  const bump = o.bump ? `<circle cx="${wallX}" cy="${ay}" r="12" fill="none" stroke="#FF5A36" stroke-width="4"/>` : '';
  return `<svg class="simple wheel" viewBox="0 0 ${W} ${H}" role="img" aria-label="Brunnen"><defs>${arrowDefs()}</defs>${ground(gy)}
    <rect x="${wallX}" y="${gy - 220}" width="${W - wallX + 400}" height="220" fill="#F1C27D" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${wallX} ${gy - 160} H${W + 400} M${wallX} ${gy - 100} H${W + 400} M${wallX} ${gy - 40} H${W + 400}" stroke="${INK}" stroke-width="1.2" opacity=".35"/>
    <rect x="${wellL}" y="${wellTop - 6}" width="${wellR - wellL}" height="12" rx="4" fill="#7C8597" stroke="${INK}" stroke-width="2"/>
    <path d="M${wellL + 6} ${wellTop} V${ay - 4} M${wellR - 6} ${wellTop} V${ay - 4}" stroke="#8A5A2B" stroke-width="7"/>
    <path d="M${ax} ${ay + 15} V${bucketY - 18}" stroke="#6E4422" stroke-width="2.5" class="mw-rope"/>
    <g class="mw-bucket" transform="translate(${ax} ${bucketY})"><path d="M-16 -18 h32 l-4 30 h-24z" fill="#9FD8F5" stroke="${INK}" stroke-width="2.5"/><path d="M-16 -18 q16 -16 32 0" stroke="${INK}" stroke-width="2" fill="none"/></g>
    <rect x="${wellL}" y="${wellTop}" width="${wellR - wellL}" height="${gy - wellTop}" fill="#B3BAC7" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${wellL} ${wellTop + 30} H${wellR} M${wellL} ${wellTop + 60} H${wellR} M${wellL + 30} ${wellTop} V${wellTop + 30} M${wellL + 80} ${wellTop + 30} V${wellTop + 60}" stroke="${INK}" stroke-width="1.2" opacity=".4"/>
    <circle class="mw-drum" cx="${ax}" cy="${ay}" r="15" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/><path d="M${wellL + 6} ${ay} H${wellR - 6}" stroke="${INK}" stroke-width="3"/>
    ${reach}${ghost}${crank}${bump}
    <g class="mw-kid ${o.strain ? 'strain' : ''}">${k.body}<path class="mw-arm" d="${armPath(k.shoulder, hand)}" stroke="${INK}" stroke-width="${k.sw}" stroke-linecap="round" fill="none" data-sx="${k.shoulder.x}" data-sy="${k.shoulder.y}"/></g>
    ${p.concept ? '' : `<text x="${ax + 4}" y="${ay - 22}" class="sp-dim">Achse 10 cm</text><path d="M${ax} ${gy + 12} H${wallX}" stroke="${INK}" stroke-width="1.5"/><text x="${(ax + wallX) / 2}" y="${gy + 26}" text-anchor="middle" class="sp-dim">${p.room} cm bis zur Wand</text>`}
    ${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function wheelAnim(svg, p, choice, out) {
  const { ax, ay, wellTop } = WL;
  const L = cm(choice);
  const crank = svg.querySelector('.mw-crank');
  const arm = svg.querySelector('.mw-arm');
  const bucket = svg.querySelector('.mw-bucket');
  const rope = svg.querySelector('.mw-rope');
  const sh = { x: +arm.dataset.sx, y: +arm.dataset.sy };
  const setCrank = (deg) => {
    const hx = ax + L * Math.cos(rad(deg));
    const hy = ay + L * Math.sin(rad(deg));
    crank.innerHTML = `<path d="M${ax} ${ay} L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${ax} ${ay} L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="#9AA3B5" stroke-width="4" stroke-linecap="round"/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/>`;
    arm.setAttribute('d', armPath(sh, { x: hx, y: hy }));
  };
  const setBucket = (y) => {
    bucket.setAttribute('transform', `translate(${ax} ${y.toFixed(1)})`);
    rope.setAttribute('d', `M${ax} ${ay + 15} V${(y - 18).toFixed(1)}`);
  };
  const low = WL.gy - 22;
  const high = wellTop - 34;
  if (out.why === 'nofit') {
    // the crank swings round until it hits the wall, then bounces back
    const wallX = ax + cm(p.room);
    const hitDeg = -Math.acos(Math.min(1, (wallX - ax - 7) / L)) * (180 / Math.PI);
    return { T: 1400, frame: (q) => {
      const a = q < 0.5 ? -90 + (hitDeg + 90) * ease(q / 0.5) : hitDeg - 14 * Math.sin((q - 0.5) * Math.PI * 4) * (1 - q);
      setCrank(a);
      if (q > 0.48 && !svg.querySelector('.mw-hit')) svg.insertAdjacentHTML('beforeend', `<circle class="mw-hit" cx="${wallX}" cy="${(ay + L * Math.sin(rad(hitDeg))).toFixed(1)}" r="12" fill="none" stroke="#FF5A36" stroke-width="4"/>`);
    } };
  }
  if (!out.ok) return { T: 1500, strain: true, frame: (q) => setCrank(-90 + Math.sin(q * 60) * 4 * (q < 0.85 ? 1 : 0)) };
  const turns = 4;
  return { T: 3200, frame: (q) => {
    const e = ease(c01((q - 0.12) / 0.88));
    setCrank(-90 + 360 * turns * e);
    setBucket(low + (high - low) * e);
  } };
}
export const wheelEnd = () => ({ bucketY: WL.wellTop - 34, crank: -90 });

// ------------------------------------------------------------------ pulley: the treehouse
// 1 m = 55 px. Floor of the treehouse 3 m up.
const PL = { s: 55, gy: 252, beamY: 52, cx: 176 };
function pulleyGeom(n) {
  // x positions of the rope strands between the top and the load
  if (n === 1) return { w: 0, xs: [PL.cx] };
  if (n === 2) return { w: 14, xs: [PL.cx - 7, PL.cx + 7] };
  const gap = 10;
  const xs = Array.from({ length: n }, (_, i) => PL.cx + (i - (n - 1) / 2) * gap);
  return { w: (n - 1) * gap, xs };
}
function wheelDisc(x, y, r) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#D9A66B" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2.5" fill="${INK}"/>`;
}
// The same Faktorenflaschenzug, drawn the textbook way: the pulleys of each block hang one
// under the other in a frame, smaller ones lower down, so every rope strand has its own line.
// Physics is unchanged: the load still hangs on n strands.
function stackedSizes(m) {
  const rs = Array.from({ length: m }, (_, j) => 8 - j * 2 + (m > 3 ? 1 : 0)); // biggest first
  const off = [0]; // centre of pulley j below the centre of pulley 0, wheels just apart
  for (let j = 1; j < m; j++) off.push(off[j - 1] + rs[j - 1] + rs[j] + 2);
  return { rs, off, h: off[m - 1] + rs[0] + rs[m - 1] + 6 }; // h: one block, frame included
}
function stackedRig(n, top, low, hand, sackTop) {
  const { cx, beamY } = PL;
  const m = n / 2; // pulleys per block
  const { rs, off } = stackedSizes(m);
  const topY = (j) => top + off[j]; // upper block: big one at the top, smaller ones below
  const lowY = (j) => low - off[j]; // lower block: big one at the bottom, smaller ones above
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#D9A66B" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2" fill="${INK}"/>`;
  let rope = '';
  for (let j = 0; j < m; j++) {
    const r = rs[j];
    // left strand of pulley pair j: upper pulley j down to lower pulley j; right strand likewise
    // the rope runs over the top of the upper pulley and under the lower one
    rope += `<path d="M${cx - r} ${lowY(j)} V${topY(j)} A${r} ${r} 0 0 1 ${cx + r} ${topY(j)} V${lowY(j)} A${r} ${r} 0 0 1 ${cx - r} ${lowY(j)}" fill="none" stroke="#6E4422" stroke-width="2.5"/>`;
  }
  const frame = (y0, y1) => `<rect x="${cx - rs[0] - 4}" y="${y0}" width="${2 * rs[0] + 8}" height="${y1 - y0}" rx="6" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  const frameT = frame(topY(0) - rs[0] - 3, topY(m - 1) + rs[m - 1] + 3);
  const frameL = frame(lowY(m - 1) - rs[m - 1] - 3, lowY(0) + rs[0] + 3);
  const wheels = rs.map((r, j) => wheel(cx, topY(j), r) + wheel(cx, lowY(j), r)).join('');
  const lowBottom = lowY(0) + rs[0] + 3;
  const pull = `<path class="mp-pull" d="M${cx - rs[0]} ${topY(0)} L${hand.x.toFixed(1)} ${hand.y.toFixed(1)}" stroke="#6E4422" stroke-width="2.5"/>`;
  return `<path d="M${cx} ${beamY} V${topY(0) - rs[0] - 3}" stroke="${INK}" stroke-width="2"/>${frameT}${frameL}${wheels}${rope}${pull}<path d="M${cx} ${lowBottom} V${sackTop}" stroke="#6E4422" stroke-width="2.5"/>`;
}
function pulleyScene(p, g, o) {
  const { s, gy, beamY, cx } = PL;
  const floorY = gy - p.height * s;
  const n = g.choice;
  let lift = o.lift ?? 0; // px the sack has gone up
  if (p.layout === 'stacked' && n >= 4) {
    // the two blocks of a real pulley block meet and stop: the load can't go higher than that
    const blk = stackedSizes(n / 2).h;
    const minSackTop = beamY + 12 - 8 + 2 * blk + 2 + 12;
    lift = Math.min(lift, gy - 0.6 * s - minSackTop);
  }
  const sackH = 0.6 * s;
  const sackTop = gy - sackH - lift;
  const k = kid(78, gy, s);
  const hand = o.hand || { x: 104, y: k.shoulder.y + 22 };
  let rig = '';
  if (n != null) {
    const { xs } = pulleyGeom(n);
    const top = beamY + 12;
    const low = sackTop - 12;
    const strands = xs.map((x) => `<path d="M${x} ${top} V${low}" stroke="#6E4422" stroke-width="2.5"/>`).join('');
    const bw = Math.max(40, (n - 1) * 10 + 14);
    const topBlock = n === 1 ? wheelDisc(cx, top, 9) : n === 2 ? wheelDisc(cx, top, 9) : `<rect x="${cx - bw / 2}" y="${top - 8}" width="${bw}" height="16" rx="6" fill="#D9A66B" stroke="${INK}" stroke-width="2.5"/>`;
    const lowBlock = n === 1 ? '' : n === 2 ? wheelDisc(cx, low, 9) : `<rect x="${cx - bw / 2}" y="${low - 8}" width="${bw}" height="16" rx="6" fill="#D9A66B" stroke="${INK}" stroke-width="2.5"/>`;
    const pull = `<path class="mp-pull" d="M${xs[0]} ${top} L${hand.x.toFixed(1)} ${hand.y.toFixed(1)}" stroke="#6E4422" stroke-width="2.5"/>`;
    rig = `<path d="M${cx} ${beamY} V${top - 8}" stroke="${INK}" stroke-width="2"/>${strands}${pull}${topBlock}${lowBlock}<path d="M${cx} ${low + (n === 1 ? 0 : 8)} V${sackTop}" stroke="#6E4422" stroke-width="2.5"/>`;
    if (p.layout === 'stacked' && n >= 4) rig = stackedRig(n, top, low, hand, sackTop);
  }
  const ropeLeft = Math.max(0, p.rope - (o.used ?? 0));
  const coil = `<g class="mp-coil"><ellipse cx="40" cy="${gy - 6}" rx="${8 + ropeLeft * 2}" ry="${3 + ropeLeft * 0.7}" fill="none" stroke="#6E4422" stroke-width="3"/></g>`;
  const ropeTxt = p.concept ? (o.short ? `<text class="sp-dim mp-ropetxt bad" x="14" y="${gy + 22}">Das Seil ist zu Ende!</text>` : '') : `<text class="sp-dim mp-ropetxt ${o.short ? 'bad' : ''}" x="14" y="${gy + 22}">Seil: ${String(Math.round((o.used ?? 0) * 10) / 10).replace('.', ',')} m von ${p.rope} m gezogen</text>`;
  const quarry = p.place === 'quarry';
  const back = quarry
    ? `${ground(gy, '#D7E3EE', '#C9C3B6')}<path d="M236 ${floorY} H${W + 400} V${gy} H236z" fill="#A3A9B6" stroke="${INK}" stroke-width="2.5"/>
    <path d="M260 ${floorY + 20} l18 10 M300 ${floorY + 40} l-14 12 M340 ${floorY + 18} l10 16" stroke="${INK}" stroke-width="1.5" opacity=".4"/>
    <rect x="300" y="${beamY - 6}" width="14" height="${floorY - beamY + 6}" fill="#8A5A2B" stroke="${INK}" stroke-width="2.5"/>`
    : `${ground(gy, '#CDEBFA', '#9BD17A')}
    <rect x="300" y="-200" width="26" height="${gy + 200}" fill="#8A5A2B" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="330" cy="-10" r="90" fill="#6FBF5A" stroke="${INK}" stroke-width="2.5"/>
    <rect x="236" y="${floorY}" width="200" height="12" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/>
    <path d="M250 ${floorY} v-44 h120" stroke="#8A5A2B" stroke-width="5" fill="none"/>`;
  const loadShape = p.load === 'stone'
    ? `<rect x="${cx - 22}" y="${gy - sackH}" width="44" height="${sackH}" rx="3" fill="#9AA3B5" stroke="${INK}" stroke-width="2.5"/><path d="M${cx - 14} ${gy - sackH + 8} h16" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`
    : `<path d="M${cx - 16} ${gy} q-4 -${sackH * 0.7} 6 -${sackH} h20 q10 ${sackH * 0.3} 6 ${sackH}z" fill="#E8D3A3" stroke="${INK}" stroke-width="2.5"/>`;
  return `<svg class="simple pulley" viewBox="0 0 ${W} ${H}" role="img" aria-label="${quarry ? 'Steinbruch' : 'Baumhaus'}"><defs>${arrowDefs()}</defs>${back}
    <rect x="${cx - 40}" y="${beamY - 6}" width="${330 - cx + 40}" height="12" rx="3" fill="#8A5A2B" stroke="${INK}" stroke-width="2.5"/>
    <path d="M226 ${gy} V${floorY + 12}" stroke="${INK}" stroke-width="1.5" marker-start="url(#mh-1B2140)" marker-end="url(#mh-1B2140)"/>${p.concept ? '' : `<text x="218" y="${(gy + floorY) / 2}" text-anchor="end" class="sp-dim">${p.height} m</text>`}
    ${o.ghost != null ? `<rect class="sp-ghostbox" x="${cx - 26}" y="${beamY + 2}" width="52" height="${gy - beamY - 6}" rx="10"/>` : ''}
    ${rig}
    <g class="mp-sack" transform="translate(0 ${-lift})">${loadShape}${p.concept ? '' : `<text x="${cx}" y="${gy - 8}" text-anchor="middle" font-size="10" font-weight="800">${p.weight} kg</text>`}</g>
    ${coil}<g class="mw-kid ${o.strain ? 'strain' : ''}">${k.body}<path class="mp-arm" d="${armPath(k.shoulder, hand)}" stroke="${INK}" stroke-width="${k.sw}" stroke-linecap="round" fill="none"/></g>
    ${ropeTxt}${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
const PULLEY_TOP = (p) => p.height * PL.s - 0.6 * PL.s + 14; // sack lifted to the floor of the treehouse
function pulleyAnim(svg, p, choice, out, redraw) {
  const full = PULLEY_TOP(p);
  if (out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ lift: q > 0.2 && q < 0.85 ? Math.abs(Math.sin(q * 50)) * 2 : 0, hand: { x: 104, y: 170 + Math.sin(q * 40) * 2 }, used: 0 }) };
  const maxLift = out.why === 'short' ? (p.rope / choice / p.height) * full : full;
  const T = out.why === 'short' ? 3000 : 3400;
  return { T, frame: (q) => {
    const e = c01((q - 0.1) / 0.8);
    const lift = maxLift * e;
    const used = (lift / full) * p.height * choice;
    // the hands pull in strokes: up high, then down to the waist
    const stroke = (used * 2) % 1;
    const hand = { x: 104 + stroke * 4, y: 140 + stroke * 50 };
    redraw({ lift, used, hand, short: out.why === 'short' && q > 0.9 });
  } };
}
export const pulleyEnd = (p, n) => ({ lift: PULLEY_TOP(p), used: p.height * n });

// ------------------------------------------------------------------ equal gears: the mill
const GS = { r: 30, y: 150, x0: 66 };
function gearsameScene(p, g, o) {
  const n = g.choice ?? 0;
  const { r, y, x0 } = GS;
  const step = 2 * r + 4;
  const rots = o.rots || [];
  const gears = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step;
    gears.push(`<g class="mg-gear" data-i="${i}" transform="translate(${x} ${y}) rotate(${((rots[i] || 0) + (i % 2 ? 360 / 16 / 2 : 0)).toFixed(1)})">${gear(r, 16, i === 0 ? '#7FD3C4' : i === n - 1 ? '#F7A9C4' : '#FFE08A')}</g>`);
    if (o.arrows) gears.push(turnArrow(x, y, r + 14, i % 2 === 0, i === n - 1 ? (i % 2 === 0 ? '#3CC27A' : '#FF5A36') : '#1B2140'));
  }
  const last = n ? x0 + (n - 1) * step : null;
  const mill = n ? `<g class="mg-mill" transform="translate(${last} ${y - 96}) rotate(${(rots[n - 1] || 0).toFixed(1)})"><circle r="34" fill="#B3BAC7" stroke="${INK}" stroke-width="2.5"/><circle r="8" fill="${INK}"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 0 L${(34 * Math.cos(rad(a))).toFixed(1)} ${(34 * Math.sin(rad(a))).toFixed(1)}" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`).join('')}</g><path d="M${last} ${y - 62} V${y - r}" stroke="${INK}" stroke-width="5"/>` : '';
  const want = `<g transform="translate(${W - 86} 26)"><rect x="-10" y="-14" width="92" height="44" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.5"/>${turnArrow(16, 14, 12, true, '#3CC27A')}<text x="34" y="10" class="sp-dim">Mühle</text><text x="34" y="24" class="sp-dim">rechts</text></g>`;
  const crank = `<g class="mg-crank" transform="translate(${x0} ${y}) rotate(${(rots[0] || 0).toFixed(1)})"><path d="M0 0 L0 ${-r - 24}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="${-r - 24}" r="6" fill="#C98B4E" stroke="${INK}" stroke-width="2"/></g>`;
  const empty = n ? '' : `<text x="${W / 2}" y="${y}" text-anchor="middle" class="sp-dim">Wähle, wie viele Zahnräder in die Reihe kommen.</text>`;
  const bad = o.wrong ? `<text x="${last}" y="${y - 140}" text-anchor="middle" font-size="30" font-weight="900" fill="#FF5A36">✗</text>` : '';
  return `<svg class="simple gearsame" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mühle"><defs>${arrowDefs()}</defs>
    <rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#E7D2B0"/><rect x="-400" y="${y + r + 24}" width="${W + 800}" height="600" fill="#C98B4E" stroke="${INK}" stroke-width="2"/>
    ${want}${mill}${gears.join('')}${n ? crank : ''}${n ? turnArrow(x0, y, r + 34, true, '#1B2140') : ''}${empty}${bad}
    <text x="${x0 - 40}" y="${y + r + 44}" class="sp-dim">Du drehst die Kurbel rechts herum ↻</text></svg>`;
}
function gearsameAnim(svg, p, n, out, redraw) {
  return { T: 2600, frame: (q) => {
    const a = 300 * ease(c01(q / 0.85));
    redraw({ rots: Array.from({ length: n }, (_, i) => (i % 2 ? -a : a)), arrows: q > 0.25, wrong: !out.ok && q > 0.85 });
  } };
}

// ------------------------------------------------------------------ different gears: the flour sack
const GD = { y: 120, x0: 96, k: 2 }; // radius = teeth × 2 px
function geardiffScene(p, g, o) {
  const pair = g.choice ? p.pairs[g.choice] : null;
  const { y, x0, k } = GD;
  const rots = o.rots || [0, 0];
  const lift = o.lift || 0;
  let rig = `<text x="${W / 2}" y="${y}" text-anchor="middle" class="sp-dim">${p.calc ? "Rechne und tippe die Zahl an." : p.cards || p.kind === "choose" || p.pick ? "Tippe auf ein Bild." : "Wähle zwei Zahnräder aus der Kiste."}</text>`;
  if (pair) {
    const [a, b] = pair;
    const ra = a * k;
    const rb = b * k;
    const xb = x0 + ra + rb + 6;
    const drumR = 12;
    const ropeX = xb + drumR;
    const sackTop = 238 - lift;
    rig = `<path d="M${ropeX} ${y} V${sackTop}" stroke="#6E4422" stroke-width="2.5"/>
      <g transform="translate(${x0} ${y}) rotate(${rots[0].toFixed(1)})">${gear(ra, a, '#7FD3C4')}<path d="M0 0 L0 ${-ra - 26}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="${-ra - 26}" r="6" fill="#C98B4E" stroke="${INK}" stroke-width="2"/></g>
      <g transform="translate(${xb} ${y}) rotate(${rots[1].toFixed(1)})">${gear(rb, b, '#F7A9C4')}<circle r="${drumR}" fill="#C98B4E" stroke="${INK}" stroke-width="2"/></g>
      ${p.concept ? '' : `<text x="${x0}" y="${y + ra + 22}" text-anchor="middle" class="sp-dim">${a} Zähne</text><text x="${xb}" y="${y + rb + 22}" text-anchor="middle" class="sp-dim">${b} Zähne</text>`}
      <g transform="translate(${ropeX} ${sackTop})"><path d="M-18 42 q-4 -30 6 -42 h24 q10 12 6 42z" fill="#FFF6E5" stroke="${INK}" stroke-width="2.5"/>${p.concept ? '' : `<text y="32" text-anchor="middle" font-size="10" font-weight="800">${p.weight} kg</text>`}</g>`;
  }
  return `<svg class="simple geardiff" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mehlsack"><defs>${arrowDefs()}</defs>
    <rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#E7D2B0"/><rect x="-400" y="280" width="${W + 800}" height="600" fill="#C98B4E" stroke="${INK}" stroke-width="2"/>
    <path d="M-400 ${y} H${W + 400}" stroke="${INK}" stroke-width="1" opacity=".2"/>${rig}${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function geardiffAnim(svg, p, choice, out, redraw) {
  const [a, b] = p.pairs[choice];
  if (!out.ok && out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ rots: [Math.sin(q * 60) * 3, 0], lift: 0 }) };
  // for speed tasks the load rises as far as the gears carry it in the same three crank turns
  const reach = p.speed ? Math.min(1.25, a / b / p.speed) : 1;
  return { T: 3000, frame: (q) => {
    const e = ease(c01((q - 0.1) / 0.9));
    const ta = 360 * 3 * e;
    redraw({ rots: [ta, (-ta * a) / b], lift: 80 * e * reach });
  } };
}

// ------------------------------------------------------------------ belt: the stone crane in the quarry
// Two pulleys far apart: the crank pulley on the left, the drum pulley on the right. The belt carries the turning.
const BT = { y: 112, x0: 78, x1: 262, k: 1.6 }; // px per cm of pulley radius
function beltPath(xa, ra, xb, rb, y, crossed) {
  if (crossed) return `M${xa} ${y - ra} L${xb} ${y + rb} M${xa} ${y + ra} L${xb} ${y - rb}`;
  return `M${xa} ${y - ra} L${xb} ${y - rb} M${xa} ${y + ra} L${xb} ${y + rb}`;
}
function pulleyWheel(r, color, rot) {
  const spokes = [0, 60, 120].map((d) => `<path d="M${(-r * Math.cos(rad(d + rot))).toFixed(1)} ${(-r * Math.sin(rad(d + rot))).toFixed(1)} L${(r * Math.cos(rad(d + rot))).toFixed(1)} ${(r * Math.sin(rad(d + rot))).toFixed(1)}" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`).join('');
  return `<circle r="${r}" fill="${color}" stroke="${INK}" stroke-width="2.5"/><circle r="${Math.max(3, r - 6)}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".5"/>${spokes}<circle r="3" fill="${INK}"/>`;
}
function beltScene(p, g, o) {
  const pair = g.choice != null ? p.pairs[g.choice] : null;
  const { y, x0, x1, k } = BT;
  const rots = o.rots || [0, 0];
  const lift = o.lift || 0;
  const gy = 250;
  let rig = `<text x="${W / 2}" y="${y}" text-anchor="middle" class="sp-dim">${p.calc ? 'Rechne und tippe die Zahl an.' : p.cards || p.pick ? 'Tippe auf ein Bild.' : 'Wähle zwei Scheiben aus der Kiste.'}</text>`;
  if (pair) {
    const [a, b, crossed] = pair;
    const ra = a * k;
    const rb = b * k;
    const ropeX = x1 + 12;
    const blockTop = gy - 34 - lift;
    rig = `<path d="${beltPath(x0, ra, x1, rb, y, crossed)}" stroke="#3A2A1E" stroke-width="4" fill="none"/>
      <path d="M${ropeX} ${y} V${blockTop}" stroke="#6E4422" stroke-width="2.5"/>
      <g transform="translate(${x0} ${y})">${pulleyWheel(ra, '#7FD3C4', rots[0])}<g transform="rotate(${rots[0].toFixed(1)})"><path d="M0 0 L0 ${-ra - 26}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="${-ra - 26}" r="6" fill="#C98B4E" stroke="${INK}" stroke-width="2"/></g></g>
      <g transform="translate(${x1} ${y})">${pulleyWheel(rb, '#F7A9C4', rots[1])}<circle r="12" fill="#C98B4E" stroke="${INK}" stroke-width="2"/></g>
      ${p.calc ? `<text x="${x0}" y="${y + ra + 18}" text-anchor="middle" class="sp-dim">${a} cm</text><text x="${x1}" y="${y + rb + 18}" text-anchor="middle" class="sp-dim">${b} cm</text>` : ''}
      ${crossed ? `<text x="${(x0 + x1) / 2}" y="${y - 6}" text-anchor="middle" class="sp-dim">gekreuzt</text>` : ''}
      <g transform="translate(${ropeX} ${blockTop})"><rect x="-22" y="0" width="44" height="34" rx="3" fill="#9AA3B5" stroke="${INK}" stroke-width="2.5"/>${p.concept ? '' : `<text y="22" text-anchor="middle" font-size="10" font-weight="800">${p.weight} kg</text>`}</g>
      ${o.wrong ? `<text x="${ropeX + 40}" y="${blockTop + 10}" font-size="26" font-weight="900" fill="#FF5A36">✗</text>` : ''}`;
  }
  return `<svg class="simple belt" viewBox="0 0 ${W} ${H}" role="img" aria-label="Riemen im Steinbruch"><defs>${arrowDefs()}</defs>
    ${ground(gy, '#D7E3EE', '#C9C3B6')}<rect x="${x0 - 8}" y="${y}" width="16" height="${gy - y}" fill="#8A5A2B" stroke="${INK}" stroke-width="2"/><rect x="${x1 - 8}" y="${y}" width="16" height="${gy - y - 40}" fill="#8A5A2B" stroke="${INK}" stroke-width="2"/>
    ${rig}<text x="${x0 - 50}" y="${gy + 22}" class="sp-dim">Du drehst die Kurbel rechts herum ↻</text>${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function beltAnim(svg, p, choice, out, redraw) {
  const [a, b, crossed] = p.pairs[choice];
  if (out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ rots: [Math.sin(q * 60) * 3, 0], lift: 0 }) };
  const dir = crossed ? -1 : 1;
  return { T: 3000, frame: (q) => {
    const e = ease(c01((q - 0.1) / 0.85));
    const ta = 360 * 3 * e;
    // crossed: the drum turns the other way and lets the rope out; the block cannot go below the ground
    const lift = crossed ? 0 : 80 * e;
    redraw({ rots: [ta, (dir * ta * a) / b], lift, wrong: crossed && q > 0.8 });
  } };
}
const beltIcon = (p, c) => {
  const [a, b, crossed] = p.pairs[c];
  const ra = Math.max(4, a * 0.55);
  const rb = Math.max(4, b * 0.55);
  return `<svg viewBox="0 0 64 40" width="60" height="40" aria-hidden="true"><path d="${beltPath(12, ra, 48, rb, 20, crossed)}" stroke="#3A2A1E" stroke-width="2.5" fill="none"/><circle cx="12" cy="20" r="${ra}" fill="#7FD3C4" stroke="${INK}" stroke-width="2"/><circle cx="48" cy="20" r="${rb}" fill="#F7A9C4" stroke="${INK}" stroke-width="2"/></svg>`;
};

// ------------------------------------------------------------------ registry
const gearIcon = (t, r) => `<path d="${gearPath(r, t)}" fill="#FFE08A" stroke="${INK}" stroke-width="2"/>`;
export const MACHINES = {
  wheel: {
    scene: wheelScene,
    animate: (svg, p, c, out) => wheelAnim(svg, p, c, out),
    end: () => wheelEnd(),
    icon: (p, c) => `<svg viewBox="0 0 56 40" width="56" height="40" aria-hidden="true"><circle cx="10" cy="20" r="5" fill="${INK}"/><path d="M10 20 H${10 + c * 0.8}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M10 20 H${10 + c * 0.8}" stroke="#9AA3B5" stroke-width="3" stroke-linecap="round"/><circle cx="${10 + c * 0.8}" cy="20" r="4" fill="#C98B4E" stroke="${INK}" stroke-width="1.5"/></svg>`,
  },
  pulley: {
    scene: pulleyScene,
    animate: pulleyAnim,
    end: (p, c) => pulleyEnd(p, c),
    icon: (p, c) => `<svg viewBox="0 0 56 40" width="56" height="40" aria-hidden="true">${c === 1 ? `<circle cx="28" cy="12" r="8" fill="#D9A66B" stroke="${INK}" stroke-width="2"/><path d="M20 12 V36 M36 12 V30" stroke="#6E4422" stroke-width="2"/>` : c === 2 ? `<circle cx="28" cy="8" r="6" fill="#D9A66B" stroke="${INK}" stroke-width="2"/><circle cx="28" cy="30" r="6" fill="#D9A66B" stroke="${INK}" stroke-width="2"/><path d="M22 8 V30 M34 8 V30" stroke="#6E4422" stroke-width="2"/>` : `<rect x="${28 - (c * 6 + 4) / 2}" y="2" width="${c * 6 + 4}" height="10" rx="4" fill="#D9A66B" stroke="${INK}" stroke-width="2"/><rect x="${28 - (c * 6 + 4) / 2}" y="26" width="${c * 6 + 4}" height="10" rx="4" fill="#D9A66B" stroke="${INK}" stroke-width="2"/><path d="${Array.from({ length: c }, (_, i) => `M${28 - ((c - 1) * 6) / 2 + i * 6} 12 V26`).join(' ')}" stroke="#6E4422" stroke-width="2"/>`}</svg>`,
  },
  gearsame: {
    scene: gearsameScene,
    animate: gearsameAnim,
    end: (p, n) => ({ rots: Array.from({ length: n }, () => 0), arrows: true }),
    icon: (p, c) => `<svg viewBox="0 0 64 40" width="60" height="40" aria-hidden="true">${Array.from({ length: c }, (_, i) => `<g transform="translate(${32 - (c - 1) * 7 + i * 14} 20)">${gearIcon(10, 6)}</g>`).join('')}</svg>`,
  },
  geardiff: {
    scene: geardiffScene,
    animate: geardiffAnim,
    end: () => ({ lift: 80, rots: [0, 0] }),
    icon: (p, c) => {
      const [a, b] = p.pairs[c];
      return `<svg viewBox="0 0 60 40" width="58" height="40" aria-hidden="true"><g transform="translate(${8 + a * 0.55} 20)">${gearIcon(Math.max(6, a / 2), a * 0.55)}</g><g transform="translate(${8 + a * 1.1 + b * 0.55 + 2} 20)">${gearIcon(Math.max(6, b / 2), b * 0.55)}</g></svg>`;
    },
  },
};
MACHINES.belt = { scene: beltScene, animate: beltAnim, end: () => ({ lift: 80, rots: [0, 0] }), icon: beltIcon };
export const isMachine = (kind) => kind in MACHINES;

// ------------------------------------------------------------------ one-sided lever: the wheelbarrow
// The wheel is the pivot. Load and hands are on the same side of it: load d pieces from the wheel,
// hands L pieces. Lift at the handles = weight × d : L. Side view, drawn in the barrow's own frame
// (wheel centre = 0,0, handles along +x) and rotated about the wheel when the child lifts.
const BR = { gy: 240, wx: 100, r: 22, span: 220, kidX: 350, s: 118 };
function barrowBody(p, d, o) {
  const { r, span } = BR;
  const px = span / p.length;
  const t0 = 0.45 * px;
  const t1 = Math.min(span - 24, (p.length - 0.5) * px);
  const spin = o.spin ?? 0;
  const spokes = [0, 60, 120].map((a) => `<path d="M${(-r * Math.cos(rad(a + spin))).toFixed(1)} ${(-r * Math.sin(rad(a + spin))).toFixed(1)} L${(r * Math.cos(rad(a + spin))).toFixed(1)} ${(r * Math.sin(rad(a + spin))).toFixed(1)}" stroke="${INK}" stroke-width="2" opacity=".6"/>`).join('');
  const tray = `<path d="M${t0 - 10} -40 L${t0} -6 H${t1} L${t1 + 8} -40z" fill="#6FA8DC" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const sack = (x, cls = '') => `<g class="${cls}" transform="translate(${x.toFixed(1)} -6)"><path d="M-17 0 q-5 -22 4 -30 h26 q9 8 4 30z" fill="#E8D3A3" stroke="${INK}" stroke-width="2.5"/><path d="M-6 -30 q6 -7 12 0" stroke="${INK}" stroke-width="2" fill="none"/></g>`;
  const logs = (x) => `<g transform="translate(${x.toFixed(1)} -6)">${[[-12, -6], [0, -6], [12, -6], [-6, -16], [6, -16], [0, -26]].map(([lx, ly]) => `<circle cx="${lx}" cy="${ly}" r="6" fill="#C98B4E" stroke="${INK}" stroke-width="2"/><circle cx="${lx}" cy="${ly}" r="2" fill="#8A5A2B"/>`).join('')}</g>`;
  const load = d == null ? '' : p.load === 'wood' ? logs(d * px) : sack(d * px);
  const ghost = o.ghost != null ? `<g opacity=".45" stroke-dasharray="4 4">${sack(o.ghost * px)}</g>` : '';
  const ticks = p.concept ? '' : Array.from({ length: p.length + 1 }, (_, i) => `<path d="M${i * px} 4 v6" stroke="${INK}" stroke-width="1.5"/><text x="${i * px}" y="22" text-anchor="middle" class="sp-dim">${i}</text>`).join('');
  return `<path d="M0 0 L${span} 0" stroke="#8A5A2B" stroke-width="7" stroke-linecap="round"/><path d="M${span - 18} 0 H${span + 4}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M${0.62 * span} 0 V${r}" stroke="#8A5A2B" stroke-width="6" stroke-linecap="round"/>
    ${tray}${ghost}${load}${ticks}
    <g><circle r="${r}" fill="#3A3F55" stroke="${INK}" stroke-width="2.5"/><circle r="${r - 6}" fill="#9AA3B5" stroke="${INK}" stroke-width="1.5"/>${spokes}<circle r="4" fill="${INK}"/></g>`;
}
function barrowScene(p, g, o) {
  const { gy, wx, r, span, kidX, s } = BR;
  const a = o.tilt ?? 0; // degrees, negative = handles up
  const shift = o.shift ?? 0;
  const cy = gy - r;
  const hx = wx + shift + span * Math.cos(rad(a));
  const hy = cy + span * Math.sin(rad(a));
  const k = kid(kidX + shift, gy, s);
  const bed = `<path d="M-60 ${gy} q40 -26 90 -8 q30 -14 60 4" fill="#7BBF5A" stroke="${INK}" stroke-width="2"/><path d="M-30 ${gy - 14} l6 -14 M10 ${gy - 16} l-4 -14 M50 ${gy - 8} l4 -12" stroke="#3E8E3A" stroke-width="3" stroke-linecap="round"/>`;
  const hill = `<path d="M180 ${gy} Q300 ${gy - 140} ${W + 400} ${gy - 120} V${gy}z" fill="#BFE3A0" opacity=".7"/>`;
  return `<svg class="simple barrow" viewBox="0 0 ${W} ${H}" role="img" aria-label="Schubkarre"><defs>${arrowDefs()}</defs>${ground(gy, '#CDEBFA', '#C9E59A')}${hill}${bed}
    <g class="mb-body" transform="translate(${(wx + shift).toFixed(1)} ${cy}) rotate(${a.toFixed(2)})">${barrowBody(p, g.choice, o)}</g>
    <g class="mw-kid ${o.strain ? 'strain' : ''}">${k.body}<path d="${armPath(k.shoulder, { x: hx, y: hy })}" stroke="${INK}" stroke-width="${k.sw}" stroke-linecap="round" fill="none"/></g>
    ${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function barrowAnim(svg, p, choice, out, redraw) {
  if (!out.ok) return { T: 1500, strain: true, frame: (q) => redraw({ tilt: q > 0.15 && q < 0.85 ? -Math.abs(Math.sin(q * 45)) * 1.5 : 0 }) };
  return { T: 3000, frame: (q) => {
    const up = ease(c01(q / 0.3));
    const go = ease(c01((q - 0.3) / 0.7));
    const shift = -70 * go;
    redraw({ tilt: -10 * up, shift, spin: (-shift / BR.r) * (180 / Math.PI) });
  } };
}
function barrowIcon(p, c) {
  const L = 44;
  const x = 8 + (c / p.length) * L;
  return `<svg viewBox="0 0 60 40" width="58" height="40" aria-hidden="true"><path d="M8 30 H54" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round"/><path d="M11 16 L13 28 H46 L48 16z" fill="#6FA8DC" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="31" r="6" fill="#3A3F55" stroke="${INK}" stroke-width="2"/><path d="M${x - 6} 27 q-2 -9 2 -12 h8 q4 3 2 12z" fill="#E8D3A3" stroke="${INK}" stroke-width="1.8"/></svg>`;
}
MACHINES.barrow = { scene: barrowScene, animate: barrowAnim, end: () => ({ tilt: -10, shift: -70, spin: (70 / BR.r) * (180 / Math.PI) }), icon: barrowIcon };

// ------------------------------------------------------------------ wedge: a ramp you push
// A heavy stone block lies against a wall. The child pushes a wedge under its left edge. Pushed in by
// its whole length l, the wedge lifts the block by its back height h: push = weight × h : l.
// Behind the block is only `space` cm to the wall, so a longer wedge hits the wall. 1 cm = 2 px.
const WG = { gy: 236, bx: 260, bw: 76, bh: 64, k: 2, s: 200 }; // s: px per metre, same scale as the block
// A child kneeling behind the wedge, leaning in to push it, drawn to the same scale (1 m = s px).
function kneel(back, gy, s, hand, strain) {
  const sw = 4;
  const S = { x: back - 0.3 * s, y: gy - 0.5 * s };
  const hip = { x: S.x - 0.25 * s, y: gy - 0.32 * s };
  const knee = { x: hip.x + 0.1 * s, y: gy - 3 };
  const foot = { x: knee.x - 0.32 * s, y: gy - 3 };
  const head = { x: S.x + 0.1 * s, y: S.y - 0.1 * s, r: 0.085 * s };
  const pts = (a) => a.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L');
  return `<g class="mw-kid ${strain ? 'strain' : ''}"><path d="M${pts([foot, knee, hip])}" stroke="${INK}" stroke-width="${sw * 2.2}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M${pts([foot, knee, hip])}" stroke="#3D5A99" stroke-width="${sw * 1.2}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M${pts([hip, S])}" stroke="${INK}" stroke-width="${0.15 * s}" stroke-linecap="round"/><path d="M${pts([hip, S])}" stroke="#FF8A3D" stroke-width="${0.15 * s - 5}" stroke-linecap="round"/>
    <circle cx="${head.x.toFixed(1)}" cy="${head.y.toFixed(1)}" r="${head.r}" fill="#F2C29B" stroke="${INK}" stroke-width="${sw}"/><path d="M${(head.x - head.r).toFixed(1)} ${(head.y - head.r * 0.2).toFixed(1)} q${head.r} -${head.r * 1.4} ${head.r * 2} 0" fill="#5A3A22"/>
    <path d="${armPath(S, hand)}" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" fill="none"/></g>`;
}
function wedgeScene(p, g, o) {
  const { gy, bx, bw, bh, k, s } = WG;
  const wallX = bx + p.space * k;
  const l = g.choice == null ? null : g.choice * k;
  const h = p.height * k;
  const dx = o.push ?? 0; // px the wedge has gone in
  const lift = l == null ? 0 : Math.min(h, (h * dx) / l);
  const tip = bx + dx;
  const back = tip - (l ?? 0);
  const hand = { x: back - 2, y: gy - Math.max(8, h * 0.6) };
  const wedge = l == null ? '' : `<path d="M${back.toFixed(1)} ${gy} L${tip.toFixed(1)} ${gy} L${back.toFixed(1)} ${gy - h}z" fill="#D9A66B" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const ghost = o.ghost != null ? `<path d="M${bx - o.ghost * k} ${gy} L${bx} ${gy} L${bx - o.ghost * k} ${gy - h}z" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4" opacity=".5"/>` : '';
  const bump = o.bump ? `<circle cx="${wallX}" cy="${gy - 10}" r="12" fill="none" stroke="#FF5A36" stroke-width="4"/>` : '';
  const dims = p.concept ? '' : `<path d="M${bx} ${gy + 12} H${wallX}" stroke="${INK}" stroke-width="1.5"/><text x="${(bx + wallX) / 2}" y="${gy + 26}" text-anchor="middle" class="sp-dim">${p.space} cm bis zur Mauer</text><text x="${bx + bw / 2}" y="${gy - bh - lift - 8}" text-anchor="middle" class="sp-dim">${p.weight} kg</text>`;
  return `<svg class="simple wedge" viewBox="0 0 ${W} ${H}" role="img" aria-label="Keil"><defs>${arrowDefs()}</defs>${ground(gy, '#CDEBFA', '#C9E59A')}
    <rect x="${wallX}" y="${gy - 150}" width="${W + 400}" height="150" fill="#C9A27A" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${wallX} ${gy - 110} H${W + 400} M${wallX} ${gy - 70} H${W + 400} M${wallX} ${gy - 30} H${W + 400} M${wallX + 30} ${gy - 150} V${gy - 110} M${wallX + 20} ${gy - 70} V${gy - 30}" stroke="${INK}" stroke-width="1.2" opacity=".4"/>
    <g class="mg-block" transform="translate(0 ${(-lift).toFixed(1)})"><rect x="${bx}" y="${gy - bh}" width="${bw}" height="${bh}" rx="4" fill="#9AA3B5" stroke="${INK}" stroke-width="2.5"/><path d="M${bx + 12} ${gy - bh + 14} h26 M${bx + 40} ${gy - 22} l14 -8" stroke="${INK}" stroke-width="1.5" opacity=".4"/></g>
    ${lift > 0.5 ? `<path d="M${bx + bw + 4} ${gy - 4} v${(-lift).toFixed(1)}" stroke="#3CC27A" stroke-width="3" marker-end="url(#mh-3CC27A)"/>` : ''}
    ${ghost}${wedge}${bump}${dims}
    ${kneel(back, gy, s, hand, o.strain)}
    ${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function wedgeAnim(svg, p, choice, out, redraw) {
  const { bx, k } = WG;
  const l = choice * k;
  if (out.why === 'nofit') {
    // the tip runs under the block and hits the wall before the wedge is all the way in
    const stop = p.space * k;
    return { T: 1800, frame: (q) => redraw({ push: stop * ease(c01(q / 0.6)), bump: q > 0.6 }) };
  }
  if (!out.ok) return { T: 1500, strain: true, frame: (q) => redraw({ push: q > 0.15 && q < 0.85 ? Math.abs(Math.sin(q * 50)) * 2 : 0 }) };
  return { T: 2800, frame: (q) => redraw({ push: l * ease(c01((q - 0.1) / 0.8)) }) };
}
function wedgeIcon(p, c) {
  const L = Math.min(46, c * 0.55 + 6);
  const h = 14;
  return `<svg viewBox="0 0 60 40" width="58" height="40" aria-hidden="true"><path d="M${30 - L / 2} 32 L${30 + L / 2} 32 L${30 - L / 2} ${32 - h}z" fill="#D9A66B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
MACHINES.wedge = { scene: wedgeScene, animate: wedgeAnim, end: (p, c) => ({ push: c * WG.k }), icon: wedgeIcon };

// ------------------------------------------------------------------ ramp and pulley block together: the slipway
// A boat is pulled up a slipway (a ramp) with a pulley block. The ramp divides the load by L : h, the
// pulley block divides it again by the number of strands n: pull = weight × h : L : n.
// 1 m = 34 px. The top of the ramp stays in one place; the boat is 3 m long.
const SL = { m: 34, wy: 232, topX: 300, boat: 3 };
function slipGeom(p) {
  const { m, wy, topX } = SL;
  const run = Math.sqrt(p.length * p.length - p.height * p.height) * m;
  const top = { x: topX, y: wy - p.height * m };
  const foot = { x: topX - run, y: wy };
  const ang = Math.atan2(top.y - foot.y, top.x - foot.x); // negative: uphill to the right
  return { top, foot, ang, run };
}
function slipScene(p, g, o) {
  const { m, wy, topX, boat } = SL;
  const { top, foot, ang } = slipGeom(p);
  const n = g.choice;
  const at = o.at ?? 0; // metres the boat's stern has gone up the ramp
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const along = (d) => ({ x: foot.x + ux * d * m, y: foot.y + uy * d * m });
  const stern = along(at);
  const bow = along(at + boat);
  const deg = (ang * 180) / Math.PI;
  const boatSvg = `<g transform="translate(${stern.x.toFixed(1)} ${stern.y.toFixed(1)}) rotate(${deg.toFixed(2)})"><path d="M0 -4 L${boat * m} -4 L${boat * m - 10} -26 L8 -26z" transform="scale(1 -1) translate(0 0)" fill="none"/><path d="M0 0 Q${boat * m * 0.5} 6 ${boat * m} 0 L${boat * m + 8} -24 H-4z" fill="#E86A4A" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 -12 H${boat * m}" stroke="#fff" stroke-width="3" opacity=".7"/></g>`;
  const post = { x: top.x + 14, y: top.y - 30 };
  let rig = '';
  const hand = o.hand || { x: topX + 44, y: top.y - 52 };
  if (n != null) {
    // strands run parallel to the ramp, from the block at the post to the block on the bow
    const nx = -uy;
    const ny = ux;
    const gap = 4;
    const offs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap);
    const blk = { x: bow.x + nx * -14, y: bow.y + ny * -14 };
    const fix = { x: post.x - 6, y: post.y + 10 };
    rig = offs.map((d) => `<path d="M${(fix.x + nx * d).toFixed(1)} ${(fix.y + ny * d).toFixed(1)} L${(blk.x + nx * d).toFixed(1)} ${(blk.y + ny * d).toFixed(1)}" stroke="#6E4422" stroke-width="2"/>`).join('');
    const bw = Math.max(10, n * gap + 6);
    rig += n > 1 ? `<rect x="${(blk.x - bw / 2).toFixed(1)}" y="${(blk.y - 6).toFixed(1)}" width="${bw}" height="12" rx="4" fill="#D9A66B" stroke="${INK}" stroke-width="2" transform="rotate(${deg.toFixed(2)} ${blk.x.toFixed(1)} ${blk.y.toFixed(1)})"/>` : '';
    rig += `<rect x="${(fix.x - bw / 2).toFixed(1)}" y="${(fix.y - 6).toFixed(1)}" width="${bw}" height="12" rx="4" fill="#D9A66B" stroke="${INK}" stroke-width="2" transform="rotate(${deg.toFixed(2)} ${fix.x.toFixed(1)} ${fix.y.toFixed(1)})"/>`;
    rig += `<path d="M${fix.x.toFixed(1)} ${fix.y.toFixed(1)} L${hand.x.toFixed(1)} ${hand.y.toFixed(1)}" stroke="#6E4422" stroke-width="2.5"/>`;
  }
  const k = kid(topX + 62, top.y, 100);
  const ropeLeft = Math.max(0, p.rope - (o.used ?? 0));
  const coil = `<ellipse cx="${topX + 40}" cy="${top.y - 4}" rx="${6 + ropeLeft * 0.5}" ry="${2 + ropeLeft * 0.15}" fill="none" stroke="#6E4422" stroke-width="3"/>`;
  const ropeTxt = p.concept ? (o.short ? `<text class="sp-dim bad" x="${W - 12}" y="${H - 14}" text-anchor="end">Das Seil ist zu Ende!</text>` : '') : `<text class="sp-dim ${o.short ? 'bad' : ''}" x="${W - 12}" y="${H - 14}" text-anchor="end">Seil: ${Math.round(o.used ?? 0)} m von ${p.rope} m gezogen</text>`;
  const dims = p.concept ? '' : `<text x="${((foot.x + top.x) / 2 + 6).toFixed(1)}" y="${((foot.y + top.y) / 2 + 26).toFixed(1)}" class="sp-dim" text-anchor="middle" transform="rotate(${deg.toFixed(2)} ${((foot.x + top.x) / 2 + 6).toFixed(1)} ${((foot.y + top.y) / 2 + 26).toFixed(1)})">Rampe ${p.length} m</text><path d="M${top.x + 6} ${wy} V${top.y + 4}" stroke="${INK}" stroke-width="1.5" marker-end="url(#mh-1B2140)"/><text x="${top.x + 10}" y="${(wy + top.y) / 2 + 4}" class="sp-dim">${p.height} m</text>`;
  return `<svg class="simple slip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Werft"><defs>${arrowDefs()}</defs>
    <rect x="-400" y="-600" width="${W + 800}" height="${wy + 600}" fill="#CDEBFA"/><rect x="-400" y="${wy - 10}" width="${W + 800}" height="${H - wy + 610}" fill="#8FD3F4"/>
    <path d="M${foot.x - 30} ${wy + 6} L${top.x} ${top.y} H${W + 400} V${H + 400} H${foot.x - 30}z" fill="#C9A27A" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${foot.x} ${foot.y} L${top.x} ${top.y}" stroke="#8A5A2B" stroke-width="5"/>
    <rect x="${post.x - 4}" y="${post.y}" width="8" height="${top.y - post.y}" fill="#8A5A2B" stroke="${INK}" stroke-width="2"/>
    ${boatSvg}${rig}${coil}${dims}
    <g class="mw-kid ${o.strain ? 'strain' : ''}">${k.body}<path d="${armPath(k.shoulder, hand)}" stroke="${INK}" stroke-width="${k.sw}" stroke-linecap="round" fill="none"/></g>
    ${ropeTxt}${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function slipAnim(svg, p, n, out, redraw) {
  const full = p.length - SL.boat;
  if (out.why === 'nofit') return { T: 1400, frame: () => redraw({ at: 0, used: 0 }) };
  if (out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ at: q > 0.2 && q < 0.85 ? Math.abs(Math.sin(q * 50)) * 0.05 : 0, used: 0 }) };
  const maxAt = out.why === 'short' ? Math.min(full, p.rope / n) : full;
  return { T: out.why === 'short' ? 2800 : 3200, frame: (q) => {
    const at = maxAt * ease(c01((q - 0.1) / 0.8));
    const stroke = (at * n * 0.8) % 1;
    redraw({ at, used: at * n, hand: { x: SL.topX + 44 + stroke * 6, y: 232 - p.height * SL.m - 52 + stroke * 20 }, short: out.why === 'short' && q > 0.9 });
  } };
}
function slipIcon(p, n) {
  const offs = Array.from({ length: n }, (_, i) => 20 + i * (n > 1 ? 16 / (n - 1) : 0) - (n > 1 ? 0 : -8));
  return `<svg viewBox="0 0 60 40" width="58" height="40" aria-hidden="true"><path d="M4 36 L52 12" stroke="#8A5A2B" stroke-width="3"/><path d="M10 30 L26 22 L28 16 L12 24z" fill="#E86A4A" stroke="${INK}" stroke-width="1.5"/>${offs.map((y) => `<path d="M27 ${y - 2} L52 ${y - 14}" stroke="#6E4422" stroke-width="1.4"/>`).join('')}<text x="44" y="38" font-size="10" font-weight="800" fill="${INK}">${n}×</text></svg>`;
}
MACHINES.slip = { scene: slipScene, animate: slipAnim, end: (p, n) => ({ at: p.length - SL.boat, used: (p.length - SL.boat) * n }), icon: slipIcon };

// ------------------------------------------------------------------ chain: gears, then a belt, lifting the anchor at the shipyard
// The crank turns gear A, A drives gear B. A small pulley sits on B's axle, a belt runs to the big drum pulley D.
const CH = { y: 112, xa: 62, kg: 1.5, kb: 1.4, xd: 300, gy: 250 };
function anchorShape() {
  return `<path d="M0 0 V34 M-14 8 H14 M-20 26 Q0 50 20 26 M-20 26 l-5 -6 M20 26 l5 -6" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><circle r="5" fill="#9AA3B5" stroke="${INK}" stroke-width="2"/>`;
}
function chainScene(p, g, o) {
  const combo = g.choice != null ? p.combos[g.choice] : null;
  const { y, xa, kg, kb, xd, gy } = CH;
  const rots = o.rots || [0, 0, 0];
  const lift = o.lift || 0;
  let rig = `<text x="${W / 2}" y="${y}" text-anchor="middle" class="sp-dim">${p.calc ? 'Rechne und tippe die Zahl an.' : p.cards || p.pick ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>`;
  if (combo) {
    const [a, b, c, d] = combo;
    const ra = a * kg;
    const rb = b * kg;
    const rc = c * kb;
    const rd = d * kb;
    const xb = xa + ra + rb + 3;
    const ropeX = xd + 12;
    const anchorY = gy - 46 - lift;
    const dims = p.calc ? `<text x="${xa}" y="${y + ra + 18}" text-anchor="middle" class="sp-dim">${a} Zähne</text><text x="${xb}" y="${y + Math.max(rb, rc) + 18}" text-anchor="middle" class="sp-dim">${b} Zähne · ${c} cm</text><text x="${xd}" y="${y - rd - 8}" text-anchor="middle" class="sp-dim">${d} cm</text>` : '';
    rig = `<path d="${beltPath(xb, rc, xd, rd, y, false)}" stroke="#3A2A1E" stroke-width="4" fill="none"/>
      <path d="M${ropeX} ${y} V${anchorY}" stroke="#6E4422" stroke-width="2.5"/>
      <g transform="translate(${xb} ${y})">${pulleyWheel(rc, '#FFE08A', rots[1])}</g>
      <g transform="translate(${xb} ${y}) rotate(${rots[1].toFixed(1)})" opacity=".92">${gear(rb, b, '#F7A9C4')}</g>
      <g transform="translate(${xb} ${y})"><circle r="${Math.min(rc, rb) * 0.55}" fill="#FFE08A" stroke="${INK}" stroke-width="2"/><circle r="3" fill="${INK}"/></g>
      <g transform="translate(${xa} ${y}) rotate(${rots[0].toFixed(1)})">${gear(ra, a, '#7FD3C4')}<path d="M0 0 L0 ${-ra - 24}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="${-ra - 24}" r="6" fill="#C98B4E" stroke="${INK}" stroke-width="2"/></g>
      <g transform="translate(${xd} ${y})">${pulleyWheel(rd, '#F7A9C4', rots[2])}<circle r="12" fill="#C98B4E" stroke="${INK}" stroke-width="2"/></g>
      ${dims}
      <g transform="translate(${ropeX} ${anchorY})">${anchorShape()}${p.concept ? '' : `<text x="26" y="20" font-size="11" font-weight="800">${p.weight} kg</text>`}</g>`;
  }
  return `<svg class="simple chain" viewBox="0 0 ${W} ${H}" role="img" aria-label="Anker an der Werft"><defs>${arrowDefs()}</defs>
    <rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#CFE8F6"/><rect x="-400" y="${gy - 30}" width="${W + 800}" height="600" fill="#8FD0EE"/>
    <rect x="-400" y="${gy - 34}" width="${xd - 30 + 400}" height="14" fill="#B07A45" stroke="${INK}" stroke-width="2"/>
    <rect x="${xa - 8}" y="${y}" width="16" height="${gy - 34 - y}" fill="#8A5A2B" stroke="${INK}" stroke-width="2"/><rect x="${xd - 8}" y="${y}" width="16" height="${gy - 70 - y}" fill="#8A5A2B" stroke="${INK}" stroke-width="2"/><path d="M${xd} ${gy - 70} L${xd - 30} ${gy - 34}" stroke="#8A5A2B" stroke-width="8"/>
    ${rig}<text x="12" y="${gy + 22}" class="sp-dim">Du drehst die Kurbel ↻</text>${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function chainAnim(svg, p, choice, out, redraw) {
  const [a, b, c, d] = p.combos[choice];
  if (out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ rots: [Math.sin(q * 60) * 3, 0, 0], lift: 0 }) };
  return { T: 3200, frame: (q) => {
    const e = ease(c01((q - 0.1) / 0.85));
    const ta = 360 * 3 * e;
    const tb = (-ta * a) / b;
    redraw({ rots: [ta, tb, (tb * c) / d], lift: 90 * e });
  } };
}
function chainIcon(p, ch) {
  const [a, b, c, d] = p.combos[ch];
  const ra = a * 0.42;
  const rb = b * 0.42;
  const rc = c * 0.4;
  const rd = d * 0.4;
  const xb = 4 + ra + rb + 1;
  return `<svg viewBox="0 0 66 40" width="56" height="34" aria-hidden="true"><path d="${beltPath(xb, rc, 52, rd, 20, false)}" stroke="#3A2A1E" stroke-width="2" fill="none"/><circle cx="${4 + ra}" cy="20" r="${ra}" fill="#7FD3C4" stroke="${INK}" stroke-width="2"/><circle cx="${xb}" cy="20" r="${rb}" fill="#F7A9C4" stroke="${INK}" stroke-width="2"/><circle cx="${xb}" cy="20" r="${rc}" fill="#FFE08A" stroke="${INK}" stroke-width="1.5"/><circle cx="52" cy="20" r="${rd}" fill="#F7A9C4" stroke="${INK}" stroke-width="2"/></svg>`;
}
MACHINES.chain = { scene: chainScene, animate: chainAnim, end: () => ({ lift: 90 }), icon: chainIcon };

// ------------------------------------------------------------------ rack and pinion: the gate in the clock tower
// The crank turns a small gear. Its teeth push a toothed bar fixed to the gate, so the gate slides up.
const RK = { px: 170, py: 92, kR: 2, kr: 3, gy: 250, gx: 214, gw: 120, gh: 118, wallX: 100 };
function rackGeom(p, combo) {
  const [R, r] = combo;
  return { R, r, Rp: R * RK.kR, rp: r * RK.kr };
}
function rackScene(p, g, o) {
  const combo = g.choice != null ? p.combos[g.choice] : null;
  const { px, py, gy, gw, gh, wallX } = RK;
  const lift = o.lift || 0;
  const rot = o.rot || 0;
  const tower = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#E8DCC8"/>
    <rect x="-400" y="${gy}" width="${W + 800}" height="600" fill="#9C8F7A" stroke="${INK}" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M-400 ${gy - 30 - i * 40} H${W + 400}" stroke="#CDBFA6" stroke-width="2"/>`).join('')}`;
  const wall = p.wall ? `<rect x="-400" y="20" width="${wallX + 400}" height="${gy - 20}" fill="#B9A98C" stroke="${INK}" stroke-width="2.5"/><text x="${wallX - 8}" y="40" text-anchor="end" class="sp-dim">Mauer</text>` : '';
  let rig = `<text x="${W / 2}" y="${py}" text-anchor="middle" class="sp-dim">${p.calc ? 'Rechne und tippe die Zahl an.' : p.cards || p.pick ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>`;
  let gate = '';
  if (combo) {
    const { R, r, Rp, rp } = rackGeom(p, combo);
    const rx = px + rp; // the toothed bar touches the gear on its right side
    const gx = rx + 6;
    const top = gy - gh - lift;
    const barTop = top - 70;
    const teeth = [];
    for (let y = barTop + 4; y < top + gh - 6; y += 7) teeth.push(`<path d="M${rx + 1} ${y} l-5 3.5 l5 3.5" fill="#9AA3B5" stroke="${INK}" stroke-width="1"/>`);
    gate = `<g><rect x="${gx}" y="${top}" width="${gw}" height="${gh}" fill="#8A5A2B" stroke="${INK}" stroke-width="3"/>
      ${[1, 2, 3].map((i) => `<path d="M${gx + (i * gw) / 4} ${top} V${top + gh}" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`).join('')}
      <path d="M${gx} ${top + 30} H${gx + gw} M${gx} ${top + gh - 30} H${gx + gw}" stroke="#4A3020" stroke-width="5"/>
      ${p.concept ? '' : `<text x="${gx + gw / 2}" y="${top + gh / 2 + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#FFF6E5">${p.weight} kg</text>`}</g>
      <rect x="${rx}" y="${barTop}" width="8" height="${top + gh - barTop}" fill="#9AA3B5" stroke="${INK}" stroke-width="2"/>${teeth.join('')}`;
    const bump = o.wrong ? `<text x="${wallX + 8}" y="${py - 30}" font-size="26" font-weight="900" fill="#FF5A36">✗</text>` : '';
    rig = `<g transform="translate(${px} ${py}) rotate(${rot.toFixed(1)})">${gear(rp, Math.max(8, Math.round(r * 2)), '#FFE08A')}<path d="M0 0 L${-Rp} 0" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="${-Rp}" cy="0" r="7" fill="#C98B4E" stroke="${INK}" stroke-width="2"/></g>
      <circle cx="${px}" cy="${py}" r="4" fill="${INK}"/>${bump}
      ${p.calc ? `<text x="${px - Rp / 2 - 8}" y="${py + 22}" text-anchor="middle" class="sp-dim">Kurbel ${R} cm</text><text x="${px - rp - 6}" y="${py - rp - 6}" text-anchor="end" class="sp-dim">Zahnrad ${r} cm</text>` : ''}`;
  }
  return `<svg class="simple rack" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tor im Uhrturm"><defs>${arrowDefs()}</defs>
    ${tower}${wall}<rect x="${px - 6}" y="${py}" width="12" height="${gy - py}" fill="#6E4422" stroke="${INK}" stroke-width="2"/>${gate}${rig}
    <text x="${W - 12}" y="${gy + 22}" text-anchor="end" class="sp-dim">Du drehst die Kurbel ↺</text>${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function rackAnim(svg, p, choice, out, redraw) {
  const { Rp, rp } = rackGeom(p, p.combos[choice]);
  if (out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ rot: Math.sin(q * 60) * 3, lift: 0 }) };
  if (out.why === 'nofit' && !p.wall) return { T: 1400, frame: (q) => redraw({ rot: 0, lift: 0, wrong: q > 0.6 }) };
  if (out.why === 'nofit') {
    // the long crank swings round until it hits the wall on the left
    const stop = -Math.acos(Math.min(1, (RK.px - RK.wallX) / Rp)) * (180 / Math.PI);
    return { T: 1800, frame: (q) => redraw({ rot: stop * ease(c01(q / 0.6)) + (q > 0.6 ? Math.sin(q * 70) * 1.5 : 0), lift: 0, wrong: q > 0.65 }) };
  }
  const goal = 92;
  const turn = (goal / rp) * (180 / Math.PI); // degrees the gear turns while the bar moves goal px
  return { T: 3200, frame: (q) => {
    const e = ease(c01((q - 0.1) / 0.85));
    redraw({ rot: -turn * e, lift: goal * e });
  } };
}
function rackIcon(p, c) {
  const [R, r] = p.combos[c];
  const rp = r * 1.1;
  const Rp = R * 0.55;
  const cx = 6 + Rp;
  return `<svg viewBox="0 0 64 40" width="58" height="36" aria-hidden="true"><path d="M${cx} 20 H${cx - Rp}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="20" r="${rp}" fill="#FFE08A" stroke="${INK}" stroke-width="2"/><rect x="${cx + rp}" y="3" width="5" height="34" fill="#9AA3B5" stroke="${INK}" stroke-width="1.5"/><rect x="${cx + rp + 7}" y="14" width="${Math.max(4, 50 - cx - rp)}" height="22" fill="#8A5A2B" stroke="${INK}" stroke-width="1.5"/></svg>`;
}
MACHINES.rack = { scene: rackScene, animate: rackAnim, end: () => ({ lift: 92, rot: 0 }), icon: rackIcon };

// ------------------------------------------------------------------ bevel gears: round the corner in the clock tower
// Side view. The crank turns a lying shaft; a bevel gear on it drives a bevel gear on a standing shaft.
// The standing shaft winds the rope on a drum; the rope runs over a pulley and lifts the bell.
const BV = { Ox: 180, Oy: 214, k: 1.4, cx: 36, drumY: 58, pulX: 334, gy: 252 };
function bevelGeom(p, combo) {
  const [a, b, how] = combo;
  // as big as the scene allows, the same scale for every choice of one station so sizes compare
  const k = Math.min(2.2, 140 / Math.max(...Object.values(p.combos).map((c) => c[1])));
  return { a, b, how, ra: a * k, rb: b * k };
}
function bellShape(w) {
  return `<path d="M${-w / 2} 46 Q${-w / 2 + 4} 8 0 4 Q${w / 2 - 4} 8 ${w / 2} 46 Z" fill="#E7B93C" stroke="${INK}" stroke-width="2.5"/><path d="M${-w / 2 - 4} 46 H${w / 2 + 4}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cy="50" r="5" fill="#B8862A" stroke="${INK}" stroke-width="2"/><path d="M0 4 V-2" stroke="${INK}" stroke-width="3"/>`;
}
function bevelScene(p, g, o) {
  const combo = g.choice != null ? p.combos[g.choice] : null;
  const { Ox, Oy, cx, drumY, pulX, gy } = BV;
  const lift = o.lift || 0;
  const ta = o.ta || 0;
  const back = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#E8DCC8"/>
    <rect x="-400" y="${gy}" width="${W + 800}" height="600" fill="#9C8F7A" stroke="${INK}" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M-400 ${gy - 30 - i * 40} H${W + 400}" stroke="#CDBFA6" stroke-width="2"/>`).join('')}
    <rect x="-400" y="${drumY - 30}" width="${W + 800}" height="10" fill="#8A5A2B" stroke="${INK}" stroke-width="2"/>`;
  let rig = `<text x="${W / 2}" y="${Oy - 60}" text-anchor="middle" class="sp-dim">${p.calc ? 'Rechne und tippe die Zahl an.' : p.cards || p.pick ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>`;
  if (combo) {
    const { a, b, how, ra, rb } = bevelGeom(p, combo);
    const tb = how === 'spur' ? 0 : (ta * a) / b;
    const side = how === 'R' ? 1 : -1; // where the lying gear sits: left of the corner (right way) or right of it
    const t = Math.min(24, rb * 0.6, ra * 0.9);
    const fx = Ox + side * rb; // face of the lying gear
    const fy = Oy - ra; // face of the standing gear
    let gears;
    if (how === 'spur') {
      // flat gears: the edges point past each other and never mesh
      gears = `<rect x="${fx - 5}" y="${Oy - ra}" width="10" height="${2 * ra}" fill="#7FD3C4" stroke="${INK}" stroke-width="2"/>
        ${Array.from({ length: 5 }, (_, i) => `<path d="M${fx - 5} ${Oy - ra + ((i + 0.5) * 2 * ra) / 5} h10" stroke="${INK}" stroke-width="1"/>`).join('')}
        <rect x="${Ox - rb}" y="${fy - 22}" width="${2 * rb}" height="10" fill="#F7A9C4" stroke="${INK}" stroke-width="2"/>
        ${Array.from({ length: 7 }, (_, i) => `<path d="M${Ox - rb + ((i + 0.5) * 2 * rb) / 7} ${fy - 22} v10" stroke="${INK}" stroke-width="1"/>`).join('')}`;
    } else {
      const ix = fx - side * t; // inner face of the lying gear
      const ih = (ra * (rb - t)) / rb;
      const iy = fy + t;
      const iw = (rb * (ra - t)) / ra;
      const mA = Oy - ra * 0.65 * Math.cos(rad(ta));
      const mB = Ox + rb * 0.65 * Math.cos(rad(tb + 90)) * -side;
      gears = `<path d="M${fx} ${Oy - ra} L${ix} ${Oy - ih} L${ix} ${Oy + ih} L${fx} ${Oy + ra} Z" fill="#7FD3C4" stroke="${INK}" stroke-width="2.5"/>
        <path d="M${Ox - rb} ${fy} L${Ox + rb} ${fy} L${Ox + iw} ${iy} L${Ox - iw} ${iy} Z" fill="#F7A9C4" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="${fx - side * 3}" cy="${mA.toFixed(1)}" r="4" fill="${INK}"/><circle cx="${mB.toFixed(1)}" cy="${fy + 3}" r="4" fill="${INK}"/>`;
    }
    const shaftEnd = how === 'spur' ? fx : fx;
    const crankY = Oy - 34 * Math.cos(rad(ta));
    const ropeTop = drumY;
    const bellTop = gy - 58 - lift;
    const slack = o.wrong;
    const dims = p.calc ? `<text x="${fx - side * 8}" y="${Oy + ra + 16}" text-anchor="middle" class="sp-dim">${a} Zähne</text><text x="${Ox - rb}" y="${fy - 6}" class="sp-dim">${b} Zähne</text>` : '';
    rig = `<rect x="${Math.min(cx, shaftEnd)}" y="${Oy - 4}" width="${Math.abs(shaftEnd - cx)}" height="8" fill="#6E6E6E" stroke="${INK}" stroke-width="1.5"/>
      <rect x="${Ox - 4}" y="${drumY}" width="8" height="${fy - (how === 'spur' ? 22 : 0) - drumY}" fill="#6E6E6E" stroke="${INK}" stroke-width="1.5"/>
      <rect x="${Ox - 13}" y="${drumY - 18}" width="26" height="22" rx="3" fill="#C98B4E" stroke="${INK}" stroke-width="2"/>
      <path d="M${Ox + 13} ${drumY - 8} H${pulX}" stroke="#6E4422" stroke-width="2.5"/>
      <circle cx="${pulX}" cy="${drumY}" r="9" fill="#FFE08A" stroke="${INK}" stroke-width="2"/>
      <path d="M${pulX + 9} ${drumY} ${slack ? `Q${pulX + 22} ${(drumY + bellTop) / 2} ${pulX + 9} ${bellTop}` : `V${bellTop}`}" stroke="#6E4422" stroke-width="2.5" fill="none"/>
      <g transform="translate(${pulX + 9} ${bellTop})">${bellShape(48)}${p.concept ? '' : `<text x="-30" y="34" text-anchor="end" font-size="11" font-weight="800">${p.weight} kg</text>`}</g>
      ${gears}
      <path d="M${cx} ${Oy} V${crankY.toFixed(1)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${crankY.toFixed(1)}" r="7" fill="#C98B4E" stroke="${INK}" stroke-width="2"/>
      ${dims}${o.wrong ? `<text x="${Ox - 10}" y="${fy - 30}" font-size="28" font-weight="900" fill="#FF5A36">✗</text>` : ''}`;
  }
  return `<svg class="simple bevel" viewBox="0 0 ${W} ${H}" role="img" aria-label="Glocke im Uhrturm"><defs>${arrowDefs()}</defs>
    ${back}${rig}<text x="12" y="${gy + 22}" class="sp-dim">Du drehst die Kurbel</text>${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function bevelAnim(svg, p, choice, out, redraw) {
  if (out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ ta: Math.sin(q * 60) * 6, lift: 0 }) };
  if (out.why === 'nofit') return { T: 1800, frame: (q) => redraw({ ta: 360 * ease(c01(q / 0.7)), lift: 0, wrong: q > 0.7 }) };
  if (out.why === 'wrongway') return { T: 2200, frame: (q) => redraw({ ta: 540 * ease(c01(q / 0.8)), lift: 0, wrong: q > 0.4 }) };
  return { T: 3200, frame: (q) => {
    const e = ease(c01((q - 0.1) / 0.85));
    redraw({ ta: 360 * 4 * e, lift: 96 * e });
  } };
}
function bevelIcon(p, c) {
  const [a, b, how] = p.combos[c];
  const ra = Math.max(4, a * 0.4);
  const rb = Math.max(5, b * 0.4);
  const Ox = 34;
  const Oy = 34;
  const side = how === 'R' ? 1 : -1;
  const fx = Ox + side * rb;
  const fy = Oy - ra;
  if (how === 'spur') return `<svg viewBox="0 0 64 40" width="58" height="36" aria-hidden="true"><rect x="${fx - 2}" y="${Oy - ra}" width="4" height="${2 * ra}" fill="#7FD3C4" stroke="${INK}" stroke-width="1.5"/><rect x="${Ox - rb}" y="${fy - 8}" width="${2 * rb}" height="4" fill="#F7A9C4" stroke="${INK}" stroke-width="1.5"/></svg>`;
  const t = Math.min(5, rb * 0.5, ra * 0.8);
  return `<svg viewBox="0 0 64 40" width="58" height="36" aria-hidden="true"><path d="M${fx} ${Oy - ra} L${fx - side * t} ${Oy - (ra * (rb - t)) / rb} L${fx - side * t} ${Oy + (ra * (rb - t)) / rb} L${fx} ${Oy + ra}Z" fill="#7FD3C4" stroke="${INK}" stroke-width="1.5"/><path d="M${Ox - rb} ${fy} L${Ox + rb} ${fy} L${Ox + (rb * (ra - t)) / ra} ${fy + t} L${Ox - (rb * (ra - t)) / ra} ${fy + t}Z" fill="#F7A9C4" stroke="${INK}" stroke-width="1.5"/><path d="M${Ox} ${fy} V2" stroke="${INK}" stroke-width="2"/></svg>`;
}
MACHINES.bevel = { scene: bevelScene, animate: bevelAnim, end: () => ({ lift: 96, ta: 0 }), icon: bevelIcon };

// ------------------------------------------------------------------ power pulley: loose pulleys one after another at the harbour crane
// Each loose pulley hangs in its own rope. One end is tied to the beam, the other end holds the next pulley.
// The last rope runs over a fixed pulley down to your hands. Pulley i rises 2^i times as far as the load.
const PZ = { r: 12, beam: 22, y0: 206, x0: 96, gy: 252, gap: 26, top: 36 };
function potenzGeom(n) {
  const D = PZ.top / 2 ** (n - 1); // how far the load rises in the picture, so the top pulley rises PZ.top
  const ys = [PZ.y0];
  for (let i = 1; i < n; i += 1) ys.push(ys[i - 1] - (D * 2 ** (i - 1) + PZ.gap));
  const xs = Array.from({ length: n }, (_, i) => PZ.x0 + i * PZ.r);
  return { D, ys, xs };
}
function potenzScene(p, g, o) {
  const n = g.choice != null ? g.choice : null;
  const { r, beam, gy } = PZ;
  const at = o.at || 0; // 0..1 of the full lift
  const back = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#CFE8F6"/>
    <rect x="-400" y="${gy}" width="${W + 800}" height="600" fill="#B9BFCC" stroke="${INK}" stroke-width="2"/>
    <rect x="-400" y="${beam - 12}" width="${W + 800}" height="12" fill="#E86A4A" stroke="${INK}" stroke-width="2"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 36} ${beam - 12} l18 12 l18 -12" stroke="${INK}" stroke-width="1.2" fill="none" opacity=".5"/>`).join('')}`;
  let rig = `<text x="${W / 2}" y="140" text-anchor="middle" class="sp-dim">${p.calc ? 'Rechne und tippe die Zahl an.' : p.cards || p.pick ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>`;
  if (n) {
    const { D, ys, xs } = potenzGeom(n);
    const y = ys.map((v, i) => v - at * D * 2 ** i);
    const fx = xs[n - 1] + r + 16; // fixed pulley on the beam
    const fy = beam + 14;
    const handTop = 150 + at * D * 2 ** n * 0.5;
    let ropes = '';
    for (let i = 0; i < n; i += 1) {
      // left end up to the beam, right end up to the hook of the next pulley (or over the fixed pulley)
      ropes += `<path d="M${xs[i] - r} ${y[i]} V${beam}" stroke="#6E4422" stroke-width="2.2"/>`;
      ropes += i < n - 1 ? `<path d="M${xs[i] + r} ${y[i]} V${y[i + 1] + r + 6}" stroke="#6E4422" stroke-width="2.2"/>` : `<path d="M${xs[i] + r} ${y[i]} V${fy}" stroke="#6E4422" stroke-width="2.2"/>`;
    }
    const pulleys = y.map((v, i) => `<path d="M${xs[i]} ${v} V${v + r + 6}" stroke="${INK}" stroke-width="2.5"/><circle cx="${xs[i]}" cy="${v}" r="${r}" fill="${i === 0 ? '#7FD3C4' : '#FFE08A'}" stroke="${INK}" stroke-width="2.5"/><circle cx="${xs[i]}" cy="${v}" r="2.5" fill="${INK}"/>`).join('');
    const crateTop = y[0] + r + 6;
    const used = p.height * 2 ** n * at;
    const ropeTxt = p.rope && !p.concept ? `<text x="${W - 12}" y="${gy + 22}" text-anchor="end" class="sp-dim ${o.short ? 'bad' : ''}">Seil: ${Math.round(used)} m von ${p.rope} m gezogen</text>` : o.short ? `<text x="${W - 12}" y="${gy + 22}" text-anchor="end" class="sp-dim bad">Das Seil ist zu Ende!</text>` : '';
    rig = `${ropes}${pulleys}
      <rect x="${xs[0] - 26}" y="${crateTop}" width="52" height="40" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/><path d="M${xs[0] - 26} ${crateTop} l52 40 M${xs[0] + 26} ${crateTop} l-52 40" stroke="${INK}" stroke-width="1.2" opacity=".5"/>
      ${p.concept ? '' : `<text x="${xs[0]}" y="${crateTop + 25}" text-anchor="middle" font-size="11" font-weight="800">${p.weight} kg</text>`}
      <circle cx="${fx}" cy="${fy}" r="10" fill="#9AA3B5" stroke="${INK}" stroke-width="2"/><path d="M${fx} ${beam} V${fy}" stroke="${INK}" stroke-width="2"/>
      <path d="M${fx + 10} ${fy} V${handTop}" stroke="#6E4422" stroke-width="2.2"/>
      ${o.letgo ? `<text x="${fx + 24}" y="${handTop + 6}" font-size="13" font-weight="800">loslassen!</text>` : person(fx + 10, handTop, gy)}${ropeTxt}${o.wrong ? `<text x="${xs[0] + 36}" y="${crateTop + 10}" font-size="28" font-weight="900" fill="#FF5A36">✗</text>` : ''}
      ${p.calc ? `<text x="${xs[0] - 34}" y="${crateTop + 25}" text-anchor="end" class="sp-dim">${p.height} m hoch</text>` : ''}`;
  }
  return `<svg class="simple potenz" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hafenkran"><defs>${arrowDefs()}</defs>
    ${back}${rig}${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function person(hx, hy, gy) {
  // a child pulling the rope down with both hands, feet on the ground
  const x = hx + 22;
  return `<path d="M${hx} ${hy} L${x} ${hy + 14} M${hx} ${hy + 8} L${x} ${hy + 18}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${x + 4}" cy="${hy - 2}" r="11" fill="#F1C7A0" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${x - 6} ${hy + 10} h20 l2 ${Math.max(30, gy - hy - 46)} h-24 z" fill="#FF8A3D" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${x} ${hy + 10 + Math.max(30, gy - hy - 46)} L${x - 4} ${gy} M${x + 10} ${hy + 10 + Math.max(30, gy - hy - 46)} L${x + 14} ${gy}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
}
function potenzAnim(svg, p, n, out, redraw) {
  if (out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ at: q > 0.2 && q < 0.85 ? Math.abs(Math.sin(q * 50)) * 0.04 : 0 }) };
  if (out.why === 'nofit') {
    // lifted, then let go: nothing holds the rope, the load falls back down
    return { T: 2600, frame: (q) => redraw({ at: q < 0.55 ? 0.7 * ease(c01(q / 0.5)) : 0.7 * (1 - c01((q - 0.6) / 0.15)) ** 2, letgo: q > 0.55, wrong: q > 0.8 }) };
  }
  const max = out.why === 'short' ? Math.min(1, p.rope / (p.height * 2 ** n)) : 1;
  return { T: out.why === 'short' ? 2600 : 3000, frame: (q) => redraw({ at: max * ease(c01((q - 0.1) / 0.8)), short: out.why === 'short' && q > 0.9 }) };
}
function potenzIcon(p, n) {
  const pts = Array.from({ length: n }, (_, i) => [12 + i * 7, 30 - i * 8]);
  return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><path d="M2 2 H58" stroke="#E86A4A" stroke-width="3"/>${pts.map(([x, y]) => `<path d="M${x - 4} ${y} V2" stroke="#6E4422" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="4" fill="#FFE08A" stroke="${INK}" stroke-width="1.5"/>`).join('')}<text x="44" y="36" font-size="11" font-weight="800" fill="${INK}">${n}×</text></svg>`;
}
MACHINES.potenz = { scene: potenzScene, animate: potenzAnim, end: () => ({ at: 1 }), icon: potenzIcon };

// ------------------------------------------------------------------ differential pulley (chain hoist) at the harbour crane
// Two wheels of different size sit fixed on one axle under the beam. An endless chain runs from the big wheel
// down round a loose pulley and back up to the small wheel; the rest of the chain hangs as a loop to pull on.
const DF = { cx: 214, cy: 64, k: 2.4, gy: 252, low: 190 };
function engineBlock(w, h) {
  return `<rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="4" fill="#7C8597" stroke="${INK}" stroke-width="2.5"/>
    ${[0, 1, 2].map((i) => `<rect x="${-w / 2 + 6 + i * (w - 12) / 3}" y="-8" width="${(w - 12) / 3 - 4}" height="10" fill="#9AA3B5" stroke="${INK}" stroke-width="1.5"/>`).join('')}
    <circle cx="${w / 2 - 10}" cy="${h / 2}" r="6" fill="#B6BFCF" stroke="${INK}" stroke-width="1.5"/>`;
}
function diffScene(p, g, o) {
  const combo = g.choice != null ? p.combos[g.choice] : null;
  const { cx, cy, k, gy, low } = DF;
  const lift = o.lift || 0;
  const back = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#CFE8F6"/>
    <rect x="-400" y="${gy}" width="${W + 800}" height="600" fill="#B9BFCC" stroke="${INK}" stroke-width="2"/>
    <rect x="-400" y="10" width="${W + 800}" height="12" fill="#E86A4A" stroke="${INK}" stroke-width="2"/>`;
  let rig = `<text x="${W / 2}" y="140" text-anchor="middle" class="sp-dim">${p.calc ? 'Rechne und tippe die Zahl an.' : p.cards || p.pick ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>`;
  if (combo) {
    const [R, r] = combo;
    const Rp = R * k;
    const rp = r * k;
    const lx = cx + (rp - Rp) / 2; // loose pulley hangs between the big wheel's left side and the small wheel's right side
    const lr = (Rp + rp) / 2;
    const ly = low - lift;
    const pull = o.pull || 0;
    const loopY = 214 + pull * 0.4;
    const dash = `stroke-dasharray="5 3" stroke-dashoffset="${(-pull * 2).toFixed(1)}"`;
    rig = `<path d="M${cx} 22 V${cy}" stroke="${INK}" stroke-width="3"/>
      <path d="M${cx + rp + 2} ${cy} V${loopY - 8} Q${cx + rp + 2} ${loopY + 10} ${cx + (Rp + rp) / 2 + 2} ${loopY + 10} Q${cx + Rp} ${loopY + 10} ${cx + Rp} ${loopY - 8} V${cy}" stroke="#555" stroke-width="2.5" fill="none" ${dash} opacity=".55"/>
      <path d="M${cx - Rp} ${cy} V${ly}" stroke="#555" stroke-width="3" ${dash}/><path d="M${cx + rp} ${cy} V${ly}" stroke="#555" stroke-width="3" ${dash}/>
      <circle cx="${cx}" cy="${cy}" r="${Rp}" fill="#F7A9C4" stroke="${INK}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="${rp}" fill="#FFE08A" stroke="${INK}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="3" fill="${INK}"/>
      <circle cx="${lx}" cy="${ly}" r="${lr}" fill="#7FD3C4" stroke="${INK}" stroke-width="2.5"/><circle cx="${lx}" cy="${ly}" r="3" fill="${INK}"/>
      <path d="M${lx} ${ly} V${ly + lr + 10}" stroke="${INK}" stroke-width="3"/>
      <g transform="translate(${lx} ${ly + lr + 18})">${engineBlock(70, 36)}${p.concept ? '' : `<text y="23" text-anchor="middle" font-size="11" font-weight="800" fill="#FFF6E5">${p.weight} kg</text>`}</g>
      ${person(cx + Rp, loopY - 24 + pull * 0.2, gy)}
      ${p.calc || (!p.concept && !p.cards) ? `<text x="${cx + Rp + 6}" y="${cy - Rp * 0.5}" class="sp-dim">groß ${R} cm</text><text x="${cx}" y="${cy - Rp - 4 > 26 ? cy - Rp - 4 : cy + 4}" text-anchor="middle" class="sp-dim" font-size="9">klein ${r} cm</text>` : ''}
      ${o.short ? `<text x="${W - 12}" y="${gy + 22}" text-anchor="end" class="sp-dim bad">Keine Zeit mehr, das Schiff legt ab!</text>` : ''}`;
  }
  return `<svg class="simple diff" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kettenzug am Hafenkran"><defs>${arrowDefs()}</defs>
    ${back}${rig}${gaugeSVG(p.strength, o.need, p.concept)}</svg>`;
}
function diffAnim(svg, p, choice, out, redraw) {
  if (out.why === 'heavy') return { T: 1500, strain: true, frame: (q) => redraw({ lift: 0, pull: Math.abs(Math.sin(q * 40)) * 3 }) };
  const max = out.why === 'short' ? Math.min(1, p.chain / out.chain) : 1;
  return { T: out.why === 'short' ? 2600 : 3200, frame: (q) => {
    const e = max * ease(c01((q - 0.1) / 0.8));
    redraw({ lift: 60 * e, pull: 120 * e, short: out.why === 'short' && q > 0.9 });
  } };
}
function diffIcon(p, c) {
  const [R, r] = p.combos[c];
  const Rp = R * 1.3;
  const rp = r * 1.3;
  return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><circle cx="24" cy="16" r="${Rp}" fill="#F7A9C4" stroke="${INK}" stroke-width="1.5"/><circle cx="24" cy="16" r="${rp}" fill="#FFE08A" stroke="${INK}" stroke-width="1.5"/><path d="M${24 - Rp} 16 V36 M${24 + rp} 16 V36" stroke="#555" stroke-width="1.5"/></svg>`;
}
MACHINES.diff = { scene: diffScene, animate: diffAnim, end: () => ({ lift: 60, pull: 120 }), icon: diffIcon };

// ------------------------------------------------------------------ steam piston: the steam hammer on the steam island
// A boiler on a fire makes steam. The steam goes through a pipe into a standing cylinder and pushes the piston up.
// The piston rod carries the hammer head. Force = pressure × piston area.
const PS = { cx: 250, gy: 252, cylTop: 150, cylH: 80, bx: 70, by: 170 };
function steamGauge(p, force, concept) {
  // own bar: the steam force against the load (here the machine must be strong enough, not the child)
  const w = 150;
  const max = Math.max(p.weight * 1.6, force || 0);
  const fw = force ? (w * Math.min(force, max)) / max : 0;
  const lw = (w * p.weight) / max;
  const good = force != null && force >= p.weight - 1e-9;
  const txt = force == null ? '' : concept ? (good ? 'Dampfkraft reicht!' : 'Dampfkraft zu klein') : `Dampfkraft: ${Math.round(force)} kg`;
  return `<g class="steam-gauge"><rect x="8" y="12" width="${w + 20}" height="50" rx="8" fill="#fff" stroke="${INK}" stroke-width="2" opacity=".95"/>
    <rect x="18" y="20" width="${w}" height="12" rx="6" fill="#E6E9F0" stroke="${INK}" stroke-width="1.5"/>
    ${force != null ? `<rect x="18" y="20" width="${fw.toFixed(1)}" height="12" rx="6" fill="${good ? '#3CC27A' : '#FF5A36'}"/>` : ''}
    <path d="M${18 + lw} 16 V36" stroke="${INK}" stroke-width="3"/>
    <text x="${18 + lw}" y="47" text-anchor="middle" font-size="9" font-weight="800">🔨 Last</text>
    <text x="${w + 18}" y="58" text-anchor="end" font-size="9" font-weight="800">${txt}</text></g>`;
}
function pistonScene(p, g, o) {
  const combo = g.choice != null ? p.combos[g.choice] : null;
  const { cx, gy, cylTop, cylH, bx, by } = PS;
  const lift = o.lift || 0;
  const back = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#F3E3C7"/>
    <rect x="-400" y="${gy}" width="${W + 800}" height="600" fill="#8C7B66" stroke="${INK}" stroke-width="2"/>`;
  let rig = `<text x="${W / 2}" y="110" text-anchor="middle" class="sp-dim">${p.calc ? 'Rechne und tippe die Zahl an.' : p.cards || p.pick ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>`;
  let force = null;
  if (combo) {
    const [A, pr] = combo;
    force = A * pr;
    const d = Math.sqrt(A) * 7; // cylinder width grows with the square root of the area
    const fire = 8 + pr * 2.2;
    const needle = -120 + (240 * Math.min(pr, 12)) / 12;
    const pistonY = cylTop + cylH - 20 - lift;
    const headY = pistonY - 70;
    const shake = o.shake || 0;
    const puff = o.puff ? `<g opacity="${o.puff.toFixed(2)}">${[0, 1, 2].map((i) => `<circle cx="${bx + 30 + i * 9}" cy="${by - 58 - i * 12 - o.puff * 20}" r="${10 + i * 4}" fill="#fff" stroke="#BFC5D2" stroke-width="2"/>`).join('')}</g>` : '';
    rig = `<path d="M${bx - 34} ${gy} q8 -${fire} 16 0 q8 -${fire * 1.3} 16 0 q8 -${fire} 16 0 q8 -${fire * 1.2} 16 0" fill="#FF8A3D" stroke="#E2531B" stroke-width="2"/>
      <rect x="${bx - 44}" y="${by - 36}" width="88" height="56" rx="26" fill="#9AA3B5" stroke="${INK}" stroke-width="2.5"/>
      <path d="M${bx - 30} ${by + 20} V${gy - 4} M${bx + 30} ${by + 20} V${gy - 4}" stroke="${INK}" stroke-width="4"/>
      <circle cx="${bx}" cy="${by - 8}" r="15" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${bx} ${by - 8} l${(11 * Math.sin(rad(needle))).toFixed(1)} ${(-11 * Math.cos(rad(needle))).toFixed(1)}" stroke="#FF5A36" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M${bx + 30} ${by - 36} V${by - 48}" stroke="${INK}" stroke-width="5"/><rect x="${bx + 24}" y="${by - 54}" width="12" height="7" fill="#E7B93C" stroke="${INK}" stroke-width="1.5"/>${puff}
      <path d="M${bx + 44} ${by - 10} H${cx - d / 2 - 10} V${cylTop + cylH - 10} H${cx - d / 2}" stroke="#8A8F9C" stroke-width="7" fill="none"/>
      <rect x="${cx - d / 2 - 6}" y="${cylTop}" width="${d + 12}" height="${cylH}" fill="#C7CDD8" stroke="${INK}" stroke-width="2.5"/>
      <rect x="${cx - d / 2}" y="${pistonY}" width="${d}" height="14" fill="#7C8597" stroke="${INK}" stroke-width="2"/>
      <rect x="${cx - d / 2}" y="${pistonY + 14}" width="${d}" height="${Math.max(0, cylTop + cylH - pistonY - 16)}" fill="#FFFFFF" opacity=".7"/>
      <path d="M${cx} ${pistonY} V${headY + 30}" stroke="${INK}" stroke-width="6"/>
      <path d="M${cx - 56} ${gy} V${headY - 40} M${cx + 56} ${gy} V${headY - 40}" stroke="#6E4422" stroke-width="6"/>
      <g transform="translate(${cx + shake} ${headY})"><rect x="-44" y="0" width="88" height="30" rx="3" fill="#4A4F5C" stroke="${INK}" stroke-width="2.5"/>${p.concept ? '' : `<text y="20" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${p.weight} kg</text>`}</g>
      <rect x="${cx - 50}" y="${gy - 18}" width="100" height="18" fill="#6E6E6E" stroke="${INK}" stroke-width="2"/>
      ${p.calc || (!p.concept && !p.cards) ? `<text x="${cx}" y="${cylTop + cylH + 14}" text-anchor="middle" class="sp-dim">Kolben ${A} cm²</text><text x="${bx}" y="${by + 36}" text-anchor="middle" class="sp-dim">${pr} kg pro cm²</text>` : ''}
      ${o.wrong ? `<text x="${bx + 52}" y="${by - 60}" font-size="28" font-weight="900" fill="#FF5A36">✗</text>` : ''}`;
  }
  return `<svg class="simple piston" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dampfhammer"><defs>${arrowDefs()}</defs>
    ${back}${rig}${steamGauge(p, o.need != null ? force : null, p.concept)}</svg>`;
}
function pistonAnim(svg, p, choice, out, redraw) {
  if (out.why === 'heavy') return { T: 1600, frame: (q) => redraw({ lift: q > 0.2 && q < 0.9 ? Math.abs(Math.sin(q * 50)) * 3 : 0 }) };
  if (out.why === 'nofit') return { T: 2000, frame: (q) => redraw({ lift: 0, puff: c01((q - 0.2) / 0.3) * (1 - c01((q - 0.85) / 0.15)), wrong: q > 0.6 }) };
  return { T: 3000, frame: (q) => redraw({ lift: 60 * ease(c01((q - 0.1) / 0.8)) }) };
}
function pistonIcon(p, c) {
  const [A, pr] = p.combos[c];
  const d = Math.sqrt(A) * 2.6;
  return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><rect x="${30 - d / 2 - 2}" y="12" width="${d + 4}" height="26" fill="#C7CDD8" stroke="${INK}" stroke-width="1.5"/><rect x="${30 - d / 2}" y="22" width="${d}" height="5" fill="#7C8597" stroke="${INK}" stroke-width="1"/><path d="M30 22 V4" stroke="${INK}" stroke-width="2.5"/>${p.combos[c] && p.kind === 'piston' && Object.values(p.combos).some((x) => x[1] !== pr) ? `<path d="M4 38 q3 -${4 + pr} 6 0 q3 -${5 + pr} 6 0" fill="#FF8A3D" stroke="#E2531B" stroke-width="1"/>` : ''}</svg>`;
}
MACHINES.piston = { scene: pistonScene, animate: pistonAnim, end: () => ({ lift: 60 }), icon: pistonIcon };

// ------------------------------------------------------------------ crank drive: back-and-forth becomes turning
const CK = { cx: 290, cy: 150, rod: 140, prod: 46, gy: 252 };
function crankGeom(p) {
  const maxR = Math.max(p.stroke / 2, ...Object.values(p.combos).map((c) => c[0]));
  return { k: Math.min(2.2, 70 / maxR) };
}
// crosshead x for pin angle th (radians, 0 = pin points right, towards the wheel side away from the cylinder)
function crossX(R, th) {
  return CK.cx + R * Math.cos(th) - Math.sqrt(CK.rod * CK.rod - (R * Math.sin(th)) ** 2);
}
function crankScene(p, g, o) {
  const combo = g.choice != null ? p.combos[g.choice] : null;
  const { cx, cy, rod, prod, gy } = CK;
  const { k } = crankGeom(p);
  const S0 = (p.stroke / 2) * k; // half stroke in px
  const back = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#F3E3C7"/>
    <rect x="-400" y="${gy}" width="${W + 800}" height="600" fill="#8C7B66" stroke="${INK}" stroke-width="2"/>`;
  // cylinder fits the stroke exactly: the piston goes from wall to wall when R = S0
  const xMin = cx - rod - S0 - prod; // piston face at the far end
  const xMax = cx - rod + S0 - prod; // piston face at the near end
  const cylL = xMin - 18;
  const cylR = xMax + 14;
  const cyl = `<rect x="${cylL - 6}" y="${cy - 22}" width="${cylR - cylL + 12}" height="44" fill="#C7CDD8" stroke="${INK}" stroke-width="2.5"/>
    <rect x="${cylL - 10}" y="${cy - 26}" width="8" height="52" fill="#7C8597" stroke="${INK}" stroke-width="2"/>
    <rect x="${cylR + 2}" y="${cy - 26}" width="8" height="52" fill="#7C8597" stroke="${INK}" stroke-width="2"/>
    <path d="M${(cylL + cylR) / 2} ${cy - 22} V${cy - 44} H${cylL - 40}" stroke="#8A8F9C" stroke-width="7" fill="none"/>
    <text x="${cylL - 36}" y="${cy - 52}" class="sp-dim">Dampf</text>
    <path d="M${cylL - 10} ${gy} V${cy + 26} M${cylR + 10} ${gy} V${cy + 26}" stroke="${INK}" stroke-width="4"/>
    <path d="M${cx} ${gy} L${cx - 26} ${gy - 1} L${cx} ${cy} L${cx + 26} ${gy - 1}Z" fill="#B08A5C" stroke="${INK}" stroke-width="2"/>`;
  const saw = (th) => {
    const n = 16;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a1 = th * 2 + (i / n) * 2 * Math.PI;
      const a2 = a1 + Math.PI / n;
      d += `${i ? 'L' : 'M'}${(cx + 30 * Math.cos(a1)).toFixed(1)} ${(cy + 30 * Math.sin(a1)).toFixed(1)} L${(cx + 38 * Math.cos(a2)).toFixed(1)} ${(cy + 38 * Math.sin(a2)).toFixed(1)} `;
    }
    return `<path d="${d}Z" fill="#DDE2EA" stroke="${INK}" stroke-width="1.5"/>`;
  };
  let rig = `<text x="${W / 2}" y="70" text-anchor="middle" class="sp-dim">${p.calc ? 'Rechne und tippe die Zahl an.' : p.cards ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>`;
  let parts = `${cyl}<rect x="${xMin}" y="${cy - 18}" width="12" height="36" fill="#7C8597" stroke="${INK}" stroke-width="2"/>${saw(0)}`;
  if (combo) {
    const [r, fly] = combo;
    const R = r * k;
    const th = o.th != null ? o.th : Math.PI / 2;
    const shake = o.shake || 0;
    const px = cx + R * Math.cos(th);
    const py = cy - R * Math.sin(th);
    let hx = crossX(R, th);
    if (o.hx != null) hx = o.hx; // stopped against the cylinder end
    const face = hx - prod + shake;
    const fw = fly ? `<circle cx="${cx}" cy="${cy}" r="76" fill="none" stroke="#4A4F5C" stroke-width="14"/><circle cx="${cx}" cy="${cy}" r="76" fill="none" stroke="${INK}" stroke-width="1.5"/>
      ${[0, 1, 2, 3].map((i) => { const a = th + (i * Math.PI) / 2; return `<path d="M${cx} ${cy} L${(cx + 70 * Math.cos(a)).toFixed(1)} ${(cy - 70 * Math.sin(a)).toFixed(1)}" stroke="#4A4F5C" stroke-width="6"/>`; }).join('')}` : '';
    parts = `${cyl}${fw}${saw(th)}
      <path d="M${cx} ${cy} L${px.toFixed(1)} ${py.toFixed(1)}" stroke="#6E4422" stroke-width="10" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="6" fill="${INK}"/>
      <rect x="${(face).toFixed(1)}" y="${cy - 18}" width="12" height="36" fill="#7C8597" stroke="${INK}" stroke-width="2"/>
      <path d="M${(face + 12).toFixed(1)} ${cy} H${(hx + shake).toFixed(1)}" stroke="${INK}" stroke-width="6"/>
      <rect x="${(hx + shake - 7).toFixed(1)}" y="${cy - 8}" width="14" height="16" fill="#E7B93C" stroke="${INK}" stroke-width="2"/>
      <path d="M${(hx + shake).toFixed(1)} ${cy} L${px.toFixed(1)} ${py.toFixed(1)}" stroke="#3B6EA8" stroke-width="7" stroke-linecap="round"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="#FF8A3D" stroke="${INK}" stroke-width="2"/>
      ${p.calc || (!p.concept && !p.cards) ? `<text x="${cx}" y="${cy + 100}" text-anchor="middle" class="sp-dim">Zapfen ${r} cm von der Mitte</text>` : ''}
      ${o.wrong ? `<text x="${cx + 60}" y="${cy - 80}" font-size="28" font-weight="900" fill="#FF5A36">✗</text>` : ''}`;
    rig = '';
  }
  const dim = p.calc || (!p.concept && !p.cards)
    ? `<path d="M${xMin} ${cy + 40} H${xMax}" stroke="${INK}" stroke-width="1.5" marker-start="url(#mh-1B2140)" marker-end="url(#mh-1B2140)"/><text x="${(xMin + xMax) / 2}" y="${cy + 54}" text-anchor="middle" class="sp-dim">${p.calc ? `Weg des Kolbens ${p.stroke} cm` : 'Weg des Kolbens'}</text>`
    : '';
  return `<svg class="simple crank" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kurbeltrieb"><defs>${arrowDefs()}</defs>
    ${back}${parts}${dim}${rig}</svg>`;
}
function crankAnim(svg, p, choice, out, redraw) {
  const [r] = p.combos[choice];
  const { k } = crankGeom(p);
  const R = r * k;
  const S0 = (p.stroke / 2) * k;
  const start = Math.PI / 2;
  if (out.why === 'heavy' && r === 0) return { T: 1600, frame: (q) => redraw({ th: start, shake: q > 0.2 && q < 0.85 ? Math.sin(q * 70) * 3 : 0, wrong: q > 0.7 }) };
  if (out.why === 'heavy') {
    // half a turn, then stuck at dead centre (pin, rod and piston in one line)
    return { T: 2400, frame: (q) => redraw({ th: start + (Math.PI / 2) * ease(c01(q / 0.5)), shake: q > 0.55 && q < 0.85 ? Math.sin(q * 70) * 2 : 0, wrong: q > 0.8 }) };
  }
  if (out.why === 'nofit') {
    // turn until the piston hits the far end of the cylinder
    const limit = CK.cx - CK.rod - S0; // crosshead position when the piston face meets the end wall
    let thHit = start;
    for (let t = start; t < start + Math.PI; t += 0.01) { if (crossX(R, t) <= limit) { thHit = t; break; } }
    return { T: 2200, frame: (q) => { const th = start + (thHit - start) * ease(c01(q / 0.5)); redraw({ th, hx: Math.max(crossX(R, th), limit), shake: q > 0.5 && q < 0.7 ? Math.sin(q * 90) * 2 : 0, wrong: q > 0.65 }); } };
  }
  const turns = out.why === 'slow' ? 1.5 : 3;
  return { T: 3600, frame: (q) => redraw({ th: start + turns * 2 * Math.PI * q }) };
}
function crankIcon(p, c) {
  const [r, fly] = p.combos[c];
  const { k } = crankGeom(p);
  const R = (r * k) / 4;
  return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true">${fly ? `<circle cx="40" cy="20" r="17" fill="none" stroke="#4A4F5C" stroke-width="4"/>` : ''}<circle cx="40" cy="20" r="2.5" fill="${INK}"/>
    <path d="M40 20 V${(20 - R).toFixed(1)}" stroke="#6E4422" stroke-width="3"/><path d="M6 20 H${(40 - Math.sqrt(Math.max(0, 900 - R * R)) + 6).toFixed(1)} L40 ${(20 - R).toFixed(1)}" stroke="#3B6EA8" stroke-width="2.5" fill="none"/>
    <circle cx="40" cy="${(20 - R).toFixed(1)}" r="2.5" fill="#FF8A3D" stroke="${INK}" stroke-width="1"/><rect x="2" y="13" width="10" height="14" fill="#C7CDD8" stroke="${INK}" stroke-width="1.2"/></svg>`;
}
MACHINES.crank = { scene: crankScene, animate: crankAnim, end: () => ({ th: Math.PI / 2 }), icon: crankIcon };

// ------------------------------------------------------------------ four-stroke engine
const OT = { cx: 170, top: 46, bore: 72, cylH: 120, ky: 222, r: 26, rod: 78, gy: 262 };
const STROKE_NAME = { A: 'Ansaugen', V: 'Verdichten', P: 'Arbeiten', X: 'Ausstoßen' };
// piston crown y for crank angle th (0 = top dead centre)
function ottoPistonY(th) {
  const { ky, r, rod } = OT;
  return ky - (r * Math.cos(th) + Math.sqrt(rod * rod - (r * Math.sin(th)) ** 2)) - 22;
}
function ottoCyl(o) {
  const { cx, top, bore, cylH, ky, r, gy } = OT;
  const th = o.th || 0;
  const step = o.step || null; // A V P X
  const py = ottoPistonY(th);
  const L = cx - bore / 2;
  const inOpen = step === 'A' ? 8 : 0;
  const exOpen = step === 'X' ? 8 : 0;
  const gas = step === 'A' ? '#BFE3F7' : step === 'V' ? '#8FC8EE' : step === 'P' ? (o.flash ? '#FFB03B' : '#FFD9A0') : step === 'X' ? '#B8B8B8' : '#EEF2F7';
  const dots = step === 'A' || step === 'V' ? [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${(L + 10 + ((i * 23) % (bore - 18))).toFixed(1)}" cy="${(top + 12 + ((i * 17) % Math.max(8, py - top - 20))).toFixed(1)}" r="3" fill="#2F7BC0"/>`).join('') : '';
  const pinX = cx + r * Math.sin(th);
  const pinY = ky - r * Math.cos(th);
  const pistonMid = py + 14;
  const fw = `<circle cx="${cx}" cy="${ky}" r="${r + 22}" fill="none" stroke="#4A4F5C" stroke-width="10"/>${[0, 1, 2].map((i) => { const a = th + (i * 2 * Math.PI) / 3; return `<path d="M${cx} ${ky} L${(cx + (r + 18) * Math.sin(a)).toFixed(1)} ${(ky - (r + 18) * Math.cos(a)).toFixed(1)}" stroke="#4A4F5C" stroke-width="5"/>`; }).join('')}`;
  return `<rect x="${L - 10}" y="${top - 14}" width="${bore + 20}" height="${cylH + 14}" fill="#C7CDD8" stroke="${INK}" stroke-width="2.5"/>
    <rect x="${L}" y="${top}" width="${bore}" height="${Math.max(0, py - top)}" fill="${gas}"/>${dots}
    ${o.flash ? `<path d="M${cx} ${top + 4} l6 14 l12 -4 l-8 12 l10 8 l-14 0 l-6 14 l-4 -14 l-14 0 l10 -8 l-8 -12 l12 4z" fill="#FFE14D" stroke="#E2531B" stroke-width="1.5"/>` : ''}
    <path d="M${L + 14} ${top - 14} V${top - 2 + inOpen}" stroke="${INK}" stroke-width="3"/><rect x="${L + 6}" y="${top - 4 + inOpen}" width="16" height="4" fill="#3B6EA8" stroke="${INK}" stroke-width="1"/>
    <path d="M${L + bore - 14} ${top - 14} V${top - 2 + exOpen}" stroke="${INK}" stroke-width="3"/><rect x="${L + bore - 22}" y="${top - 4 + exOpen}" width="16" height="4" fill="#7C8597" stroke="${INK}" stroke-width="1"/>
    <path d="M${L + 14} ${top - 14} V${top - 30} H${L - 40}" stroke="#3B6EA8" stroke-width="8" fill="none"/>
    <path d="M${L + bore - 14} ${top - 14} V${top - 30} H${L + bore + 40}" stroke="#7C8597" stroke-width="8" fill="none"/>
    <text x="${L - 40}" y="${top - 38}" class="sp-dim">Luft + Benzin</text><text x="${L + bore + 40}" y="${top - 38}" text-anchor="end" class="sp-dim">Abgas</text>
    <rect x="${cx - 4}" y="${top - 22}" width="8" height="16" fill="#E7B93C" stroke="${INK}" stroke-width="1.5"/>
    <rect x="${L + 2}" y="${py}" width="${bore - 4}" height="28" rx="2" fill="#7C8597" stroke="${INK}" stroke-width="2"/>
    ${fw}
    <path d="M${cx} ${pistonMid} L${pinX.toFixed(1)} ${pinY.toFixed(1)}" stroke="#3B6EA8" stroke-width="8" stroke-linecap="round"/>
    <path d="M${cx} ${ky} L${pinX.toFixed(1)} ${pinY.toFixed(1)}" stroke="#6E4422" stroke-width="10" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${ky}" r="5" fill="${INK}"/><circle cx="${pinX.toFixed(1)}" cy="${pinY.toFixed(1)}" r="5" fill="#FF8A3D" stroke="${INK}" stroke-width="1.5"/>
    <path d="M${cx - 60} ${gy} L${cx - 40} ${ky + 10} H${cx + 40} L${cx + 60} ${gy}Z" fill="#9AA3B5" stroke="${INK}" stroke-width="2" opacity=".5"/>`;
}
function ottoScene(p, g, o) {
  const back = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#EDEFF4"/>
    <rect x="-400" y="${OT.gy}" width="${W + 800}" height="600" fill="#8C7B66" stroke="${INK}" stroke-width="2"/>`;
  const seq = p.calc ? 'AVPX' : g.choice != null ? p.combos[g.choice] : null;
  const cur = o.i != null ? o.i : -1;
  const chips = seq && !p.target && !p.calc ? seq.split('').map((c, i) => `<g transform="translate(262 ${48 + i * 40})"><rect x="0" y="0" width="108" height="30" rx="8" fill="${i === cur ? (o.bad && i === o.badAt ? '#FFD1C7' : '#FFE9A8') : '#fff'}" stroke="${INK}" stroke-width="${i === cur ? 2.5 : 1.5}"/><text x="54" y="20" text-anchor="middle" font-size="12" font-weight="800">${i + 1}. ${STROKE_NAME[c]}</text></g>`).join('') : '';
  const label = p.target && o.step ? `<text x="316" y="70" text-anchor="middle" font-size="14" font-weight="900">${STROKE_NAME[o.step]}</text>` : '';
  const count = p.calc ? `<g transform="translate(262 60)"><rect width="108" height="70" rx="10" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="54" y="22" text-anchor="middle" font-size="11" font-weight="800">Umdrehungen</text><text x="54" y="40" text-anchor="middle" font-size="16" font-weight="900">${o.turns != null ? o.turns : 0} / ${p.turns}</text><text x="54" y="60" text-anchor="middle" font-size="11" font-weight="800">💥 Zündungen: ${o.fires != null ? o.fires : '?'}</text></g>` : '';
  const hint = g.choice == null && !p.calc ? `<text x="316" y="140" text-anchor="middle" class="sp-dim">${p.cards ? 'Tippe auf ein Bild.' : 'Wähle eine Reihenfolge.'}</text>` : '';
  const wrong = o.wrong ? `<text x="300" y="${p.target ? 120 : 228}" font-size="30" font-weight="900" fill="#FF5A36">✗</text>` : '';
  return `<svg class="simple otto" viewBox="0 0 ${W} ${H}" role="img" aria-label="Viertaktmotor"><defs>${arrowDefs()}</defs>
    ${back}${ottoCyl(o)}${chips}${label}${count}${hint}${wrong}</svg>`;
}
function ottoAnim(svg, p, choice, out, redraw) {
  if (p.calc) {
    const T = 3800;
    return { T, frame: (q) => { const th = q * p.turns * 2 * Math.PI; const k = Math.floor(th / Math.PI) % 4; const step = 'AVPX'[k]; const half = th / Math.PI; const fires = Math.floor((half + 2) / 4); const flash = step === 'P' && half % 1 < 0.25; redraw({ th, step, flash, turns: Math.min(p.turns, Math.floor(q * p.turns + 1e-6)), fires: q >= 1 ? p.turns / 2 : fires }); } };
  }
  const seq = p.combos[choice];
  if (p.target) {
    // one stroke: down for A and P, up for V and X
    const down = seq === 'A' || seq === 'P';
    const from = down ? 0 : Math.PI;
    const spin = seq === 'P' && out.ok ? 3 : 1;
    return { T: 2600, frame: (q) => { const e = ease(c01(q / 0.7)); redraw({ th: from + Math.PI * spin * e, step: seq === 'P' && spin > 1 && e > 0.34 ? 'P' : seq, flash: seq === 'P' && q < 0.25, wrong: !out.ok && q > 0.8 }); } };
  }
  const badAt = out.ok ? -1 : seq === 'AVPX' ? -1 : seq.indexOf('P');
  const steps = out.ok ? 4 : badAt + 1;
  const T = 800 * steps + 400;
  return { T, frame: (q) => {
    const t = Math.min(steps, (q * T) / 800);
    const i = Math.min(steps - 1, Math.floor(t));
    const c = seq[i % 4];
    const flash = c === 'P' && t - i < 0.3 && (out.ok || out.why === 'weak');
    redraw({ th: t * Math.PI, step: c, i: i % 4, flash, bad: !out.ok && i === badAt, badAt, wrong: !out.ok && t >= steps - 0.2 });
  } };
}
function ottoIcon(p, c) {
  const seq = p.combos[c];
  if (p.target) {
    const down = seq === 'A' || seq === 'P';
    const gas = seq === 'A' ? '#BFE3F7' : seq === 'V' ? '#8FC8EE' : seq === 'P' ? '#FFB03B' : '#B8B8B8';
    const py = down ? 26 : 12;
    return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><rect x="16" y="4" width="28" height="34" fill="#C7CDD8" stroke="${INK}" stroke-width="1.5"/><rect x="18" y="6" width="24" height="${py - 6}" fill="${gas}"/>${seq === 'P' ? '<path d="M30 6 l3 6 l5 -2 l-3 5 l4 3 l-6 0 l-3 6 l-2 -6 l-6 0 l4 -3 l-3 -5 l5 2z" fill="#FFE14D" stroke="#E2531B" stroke-width=".8"/>' : ''}<rect x="18" y="${py}" width="24" height="7" fill="#7C8597" stroke="${INK}" stroke-width="1"/><path d="M50 ${down ? 10 : 30} V${down ? 30 : 10}" stroke="${INK}" stroke-width="2" marker-end="url(#mh-1B2140)"/><defs>${arrowDefs()}</defs>${seq === 'A' ? '<rect x="20" y="2" width="6" height="3" fill="#3B6EA8"/>' : ''}${seq === 'X' ? '<rect x="34" y="2" width="6" height="3" fill="#7C8597"/>' : ''}</svg>`;
  }
  const col = { A: '#BFE3F7', V: '#8FC8EE', P: '#FFB03B', X: '#B8B8B8' };
  return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true">${seq.split('').map((ch, i) => `<rect x="${2 + i * 14.5}" y="10" width="12" height="20" rx="3" fill="${col[ch]}" stroke="${INK}" stroke-width="1.2"/><text x="${8 + i * 14.5}" y="24" text-anchor="middle" font-size="9">${{ A: '💨', V: '🗜️', P: '💥', X: '🌫️' }[ch]}</text>`).join('')}</svg>`;
}
MACHINES.otto = { scene: ottoScene, animate: ottoAnim, end: (p) => (p.calc ? { th: 0, turns: p.turns, fires: p.turns / 2 } : { th: 0, step: 'P' }), icon: ottoIcon };

// ------------------------------------------------------------------ differential: a car in a left curve, seen from above
const DC = { ox: 30, oy: 282, R: 180, half: 26, a0: 8, a1: 72 };
function dcStart() {
  const a = rad(DC.a0);
  return { x: DC.ox + DC.R * Math.cos(a), y: DC.oy - DC.R * Math.sin(a), rot: -DC.a0 };
}
function dcCar(pos, combo, o) {
  const { half } = DC;
  const wheel = (x, d) => `<g transform="translate(${x} 0)"><rect x="-6" y="-12" width="12" height="24" rx="3" fill="#2B2F3A" stroke="${INK}" stroke-width="1.5"/>${[0, 1, 2, 3, 4].map((i) => { const yy = -12 + (((i * 6 - (d || 0)) % 30) + 30) % 30 * 0.8; return `<path d="M-6 ${yy.toFixed(1)} H6" stroke="#8A8F9C" stroke-width="1.5"/>`; }).join('')}</g>`;
  const rigid = combo && combo[0] === combo[1];
  const axle = combo == null ? `<path d="M${-half} 0 H${half}" stroke="${INK}" stroke-width="4"/><rect x="-8" y="-8" width="16" height="16" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/><text y="5" text-anchor="middle" font-size="12" font-weight="900">?</text>`
    : rigid ? `<path d="M${-half} 0 H${half}" stroke="${INK}" stroke-width="6"/>`
    : `<path d="M${-half} 0 H${half}" stroke="${INK}" stroke-width="4"/><circle r="9" fill="#E7B93C" stroke="${INK}" stroke-width="2"/><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="${INK}" stroke-width="1.5"/>`;
  return `<g transform="translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) rotate(${pos.rot.toFixed(1)})">
    <rect x="-20" y="-74" width="40" height="86" rx="10" fill="#FF8A3D" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-14" y="-46" width="28" height="22" rx="4" fill="#BFE3F7" stroke="${INK}" stroke-width="1.5"/>
    <rect x="-12" y="-70" width="24" height="16" rx="3" fill="#7C8597" stroke="${INK}" stroke-width="1.5"/>
    <path d="M0 -54 V-8" stroke="${INK}" stroke-width="3"/>
    <g transform="translate(${-half} -60)"><rect x="-5" y="-10" width="10" height="20" rx="3" fill="#2B2F3A"/></g><g transform="translate(${half} -60)"><rect x="-5" y="-10" width="10" height="20" rx="3" fill="#2B2F3A"/></g>
    ${axle}${wheel(-half, o.dl)}${wheel(half, o.dr)}
    ${o.smoke ? `<g opacity="${o.smoke.toFixed(2)}">${[0, 1, 2].map((i) => `<circle cx="${-half - 8 - i * 6}" cy="${10 + i * 8}" r="${6 + i * 3}" fill="#E6E9F0" stroke="#BFC5D2" stroke-width="1.5"/>`).join('')}</g>` : ''}</g>`;
}
function differScene(p, g, o) {
  const { ox, oy, R } = DC;
  const back = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#9CCB6B"/>
    <circle cx="${ox}" cy="${oy}" r="${R + 50}" fill="#8A8F9C"/><circle cx="${ox}" cy="${oy}" r="${R - 50}" fill="#9CCB6B"/>
    <circle cx="${ox}" cy="${oy}" r="${R}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="14 12"/>`;
  const combo = p.calc ? [p.inner, 2 * p.cage - p.inner] : g.choice != null ? p.combos[g.choice] : null;
  const pos = o.pos || dcStart();
  const skid = o.skid && o.skid.length > 1 ? `<path d="M${o.skid.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L')}" stroke="#2B2F3A" stroke-width="6" fill="none" opacity=".45"/>` : '';
  const panel = p.calc ? `<g transform="translate(250 14)"><rect width="122" height="74" rx="10" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <text x="10" y="22" font-size="11" font-weight="800">⚙️ Differential: ${p.cage}×</text>
      <text x="10" y="42" font-size="11" font-weight="800">↩️ innen: ${p.inner}×</text>
      <text x="10" y="62" font-size="11" font-weight="800">↪️ außen: ${g.choice != null ? g.choice : '?'}×</text></g>` : '';
  const hint = g.choice == null && !p.calc ? `<text x="${W - 12}" y="30" text-anchor="end" class="sp-dim">${p.cards ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>` : '';
  const wrong = o.wrong ? `<text x="${W - 50}" y="140" font-size="32" font-weight="900" fill="#FF5A36">✗</text>` : '';
  return `<svg class="simple differ" viewBox="0 0 ${W} ${H}" role="img" aria-label="Auto in der Kurve"><defs>${arrowDefs()}</defs>
    ${back}${skid}${dcCar(pos, p.calc && g.choice == null ? null : combo, o)}${panel}${hint}${wrong}</svg>`;
}
function differAnim(svg, p, choice, out, redraw) {
  const { ox, oy, R, half, a0, a1 } = DC;
  const s0 = dcStart();
  const T = 3000;
  const along = (q) => {
    const a = rad(a0 + (a1 - a0) * q);
    return { pos: { x: ox + R * Math.cos(a), y: oy - R * Math.sin(a), rot: -(a0 + (a1 - a0) * q) }, da: a - rad(a0) };
  };
  if (out.why === 'veer') {
    const r2 = 150;
    const cx = s0.x + r2;
    return { T, frame: (q) => { const b = rad(180 - 55 * ease(q)); const d = rad(55 * ease(q)); redraw({ pos: { x: cx + r2 * Math.cos(b), y: s0.y - r2 * Math.sin(b), rot: 55 * ease(q) }, dl: (r2 + half) * d, dr: (r2 - half) * d, wrong: q > 0.8 }); } };
  }
  if (out.why === 'tight') {
    const cx = s0.x - half;
    return { T, frame: (q) => { const a = rad(150 * ease(q)); redraw({ pos: { x: cx + half * Math.cos(a), y: s0.y - half * Math.sin(a), rot: -150 * ease(q) }, dl: 0, dr: 2 * half * a, wrong: q > 0.8 }); } };
  }
  if (out.why === 'scrape') {
    return { T, frame: (q) => {
      const e = ease(q);
      const { pos, da } = along(e);
      const skid = [];
      for (let k = 0; k <= 20; k++) { const a = rad(a0 + (a1 - a0) * e * (k / 20)); skid.push([ox + (R - half) * Math.cos(a), oy - (R - half) * Math.sin(a)]); }
      redraw({ pos, dl: R * da, dr: R * da, skid, smoke: e > 0.1 ? 0.5 + 0.4 * Math.sin(q * 30) : 0, wrong: q > 0.8 });
    } };
  }
  return { T, frame: (q) => { const { pos, da } = along(ease(q)); redraw({ pos, dl: (R - half) * da, dr: (R + half) * da }); } };
}
function differIcon(p, c) {
  const [i, o] = p.combos[c];
  const rigid = i === o && !p.speedIcons;
  if (!p.speedIcons) {
    return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><rect x="22" y="2" width="16" height="30" rx="4" fill="#FF8A3D" stroke="${INK}" stroke-width="1.2"/><path d="M14 28 H46" stroke="${INK}" stroke-width="${rigid ? 4 : 2}"/><rect x="10" y="22" width="6" height="12" rx="2" fill="#2B2F3A"/><rect x="44" y="22" width="6" height="12" rx="2" fill="#2B2F3A"/>${rigid ? '' : `<circle cx="30" cy="28" r="5" fill="#E7B93C" stroke="${INK}" stroke-width="1.2"/>`}</svg>`;
  }
  const bar = (x, v) => v === 0 ? `<text x="${x}" y="26" text-anchor="middle" font-size="12">⏸</text>` : `<path d="M${x} 34 V${34 - v * 2.4}" stroke="#3B6EA8" stroke-width="4" marker-end="url(#mh-1B2140)"/>`;
  return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><defs>${arrowDefs()}</defs><rect x="22" y="8" width="16" height="28" rx="4" fill="#FF8A3D" stroke="${INK}" stroke-width="1.2"/>${bar(12, i)}${bar(48, o)}<text x="12" y="40" text-anchor="middle" font-size="7" font-weight="800">innen</text><text x="48" y="40" text-anchor="middle" font-size="7" font-weight="800">außen</text></svg>`;
}
MACHINES.differ = { scene: differScene, animate: differAnim, end: () => { const a = rad(DC.a1); return { pos: { x: DC.ox + DC.R * Math.cos(a), y: DC.oy - DC.R * Math.sin(a), rot: -DC.a1 } }; }, icon: differIcon };

// ------------------------------------------------------------------ recoil: balloon car, water rocket, skateboard
const RC = { gy: 250 };
function balloonCar(x, dir, o) {
  const gy = RC.gy;
  const bx = x + 35;
  const by = gy - 64;
  const noz = dir === 'back' ? { x: bx - 30, y: by, dx: -1, dy: 0 } : dir === 'front' ? { x: bx + 30, y: by, dx: 1, dy: 0 } : { x: bx, y: by - 24, dx: 0, dy: -1 };
  const puffs = o.puff ? [0, 1, 2].map((i) => `<circle cx="${(noz.x + noz.dx * (10 + i * 14)).toFixed(1)}" cy="${(noz.y + noz.dy * (10 + i * 14)).toFixed(1)}" r="${5 + i * 3}" fill="#fff" stroke="#BFC5D2" stroke-width="1.5" opacity="${(0.9 - i * 0.25).toFixed(2)}"/>`).join('') : '';
  const sq = o.shrink || 0;
  return `<rect x="${x}" y="${gy - 34}" width="70" height="20" rx="4" fill="#3CC27A" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="${x + 14}" cy="${gy - 9}" r="9" fill="#2B2F3A"/><circle cx="${x + 56}" cy="${gy - 9}" r="9" fill="#2B2F3A"/>
    <path d="M${bx} ${gy - 34} V${by + 10}" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="${bx}" cy="${by}" rx="${(28 - sq * 8).toFixed(1)}" ry="${(22 - sq * 6).toFixed(1)}" fill="#FF5A7A" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${noz.x} ${noz.y} l${noz.dx * 8 - noz.dy * 4} ${noz.dy * 8 - noz.dx * 4} l${noz.dy * 8} ${noz.dx * 8}z" fill="#FF5A7A" stroke="${INK}" stroke-width="1.5"/>${puffs}`;
}
function waterRocket(cx, h, fill, o) {
  const gy = RC.gy;
  const bot = gy - 20 - h;
  const top = bot - 80;
  const wh = 70 * fill;
  const jet = o.jet ? `<path d="M${cx - 5} ${bot + 6} L${cx - 14} ${bot + 6 + 40 * o.jet} L${cx + 14} ${bot + 6 + 40 * o.jet} L${cx + 5} ${bot + 6}Z" fill="#8FC8EE" opacity=".8"/>` : '';
  return `${jet}<path d="M${cx - 15} ${bot - 6} L${cx - 28} ${bot + 6} H${cx - 15}Z M${cx + 15} ${bot - 6} L${cx + 28} ${bot + 6} H${cx + 15}Z" fill="#FF5A36" stroke="${INK}" stroke-width="1.5"/>
    <rect x="${cx - 15}" y="${top}" width="30" height="80" rx="10" fill="#E8F4FC" stroke="${INK}" stroke-width="2.5"/>
    ${wh > 0 ? `<rect x="${cx - 13}" y="${bot - 4 - wh}" width="26" height="${wh}" rx="6" fill="#5BA8E0"/>` : ''}
    <path d="M${cx - 15} ${top + 12} Q${cx} ${top - 18} ${cx + 15} ${top + 12}" fill="#FF5A36" stroke="${INK}" stroke-width="2"/>
    <rect x="${cx - 5}" y="${bot}" width="10" height="7" fill="#7C8597" stroke="${INK}" stroke-width="1.5"/>`;
}
function skateKid(x, o) {
  const gy = RC.gy;
  return `<rect x="${x - 26}" y="${gy - 14}" width="52" height="6" rx="3" fill="#B08A5C" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="${x - 16}" cy="${gy - 5}" r="5" fill="#2B2F3A"/><circle cx="${x + 16}" cy="${gy - 5}" r="5" fill="#2B2F3A"/>
    <path d="M${x - 6} ${gy - 14} L${x - 2} ${gy - 54} M${x + 8} ${gy - 14} L${x + 2} ${gy - 54}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M${x - 10} ${gy - 54} h20 l-2 -36 h-16z" fill="#3B6EA8" stroke="${INK}" stroke-width="2"/>
    <circle cx="${x}" cy="${gy - 102}" r="12" fill="#F1C7A0" stroke="${INK}" stroke-width="2"/>
    <path d="M${x + 6} ${gy - 84} L${x + 26} ${gy - 78 - (o.throwArm || 0) * 10}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
}
// the balloon lab: one car, one change per test. o.x distance, o.size 0..1 how full, o.puff air streaming
const LAB_SET = {
  zu: { tied: true, air: 1, noz: 5 }, offen: { air: 1, noz: 5 },
  wenig: { air: 0.45, noz: 5 }, viel: { air: 1, noz: 5 },
  winzig: { air: 1, noz: 1.5 }, eng: { air: 1, noz: 5 }, weit: { air: 1, noz: 12 },
};
const LAB_RUN = { zu: [0, 1], offen: [170, 1], wenig: [55, 0.45], viel: [170, 1], winzig: [10, 1], eng: [170, 1], weit: [80, 0.3] };
function labCar(x, set, o) {
  const gy = RC.gy;
  const bx = x + 40;
  const by = gy - 62;
  const size = Math.max(0.2, (o.size ?? 1) * set.air);
  const rx = 10 + 22 * size;
  const ry = 8 + 16 * size;
  const nx = bx - rx;
  const w = set.noz;
  const neck = set.tied
    ? `<path d="M${nx + 2} ${by} l-8 0" stroke="${INK}" stroke-width="3"/><circle cx="${nx - 8}" cy="${by}" r="3.5" fill="#FF5A7A" stroke="${INK}" stroke-width="1.5"/><path d="M${nx - 10} ${by - 5} l-6 -4 M${nx - 10} ${by + 5} l-6 4" stroke="${INK}" stroke-width="1.5"/>`
    : `<path d="M${nx + 3} ${by - w / 2 - 2} L${nx - 12} ${by - w / 2} L${nx - 12} ${by + w / 2} L${nx + 3} ${by + w / 2 + 2}z" fill="#FF5A7A" stroke="${INK}" stroke-width="1.5"/>`;
  const puffs = o.puff && !set.tied ? [0, 1, 2].map((i) => `<circle cx="${(nx - 22 - i * 15).toFixed(1)}" cy="${by}" r="${(2 + w * 0.35 + i * (1 + w * 0.12)).toFixed(1)}" fill="#fff" stroke="#BFC5D2" stroke-width="1.5" opacity="${(0.9 - i * 0.25).toFixed(2)}"/>`).join('') : '';
  const arrows = o.arrows && !set.tied ? `<path d="M${nx - 14} ${by - 26} h-44" stroke="#3B6EA8" stroke-width="4" marker-end="url(#mh-3B6EA8)"/><text x="${nx - 36}" y="${by - 34}" text-anchor="middle" font-size="11" font-weight="800" fill="#3B6EA8">Luft nach hinten</text>
    <path d="M${x + 76} ${gy - 24} h44" stroke="#3CC27A" stroke-width="4" marker-end="url(#mh-3CC27A)"/><text x="${x + 98}" y="${gy - 44}" text-anchor="middle" font-size="11" font-weight="800" fill="#2E9A60">Auto nach vorne</text>` : '';
  return `<rect x="${x}" y="${gy - 34}" width="74" height="20" rx="4" fill="#3CC27A" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="${x + 15}" cy="${gy - 9}" r="9" fill="#2B2F3A"/><circle cx="${x + 59}" cy="${gy - 9}" r="9" fill="#2B2F3A"/>
    <path d="M${bx} ${gy - 34} V${by + ry - 4}" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="${bx}" cy="${by}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#FF5A7A" stroke="${INK}" stroke-width="2.5"/>${neck}${puffs}${arrows}`;
}
function labRig(p, c, o) {
  const gy = RC.gy;
  const track = `<path d="M20 ${gy - 2} H360" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/><path d="M330 ${gy} V${gy - 60}" stroke="${INK}" stroke-width="2"/><path d="M330 ${gy - 60} l22 7 l-22 7z" fill="#FF5A36" stroke="${INK}" stroke-width="1.5"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${90 + i * 50} ${gy + 2} v8" stroke="${INK}" stroke-width="1.5"/>`).join('')}`;
  const set = LAB_SET[c] || (p.test === 'rule' ? LAB_SET.eng : null);
  if (!set) {
    const ghost = labCar(60, p.test === 'knot' ? LAB_SET.offen : p.test === 'air' ? LAB_SET.wenig : LAB_SET.eng, {}).replace('<ellipse', '<ellipse opacity=".35"');
    return track + ghost;
  }
  return track + labCar(60 + (o.x || 0), set, o);
}
function recoilScene(p, g, o) {
  const gy = RC.gy;
  const back = `<rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#DCEFFB"/>
    <rect x="-400" y="${gy}" width="${W + 800}" height="600" fill="#C9B48A" stroke="${INK}" stroke-width="2"/>`;
  const c = p.calc ? null : g.choice != null ? p.combos[g.choice] : null;
  let rig = '';
  if (p.mode === 'lab') {
    rig = labRig(p, g.choice, o);
  } else if (p.mode === 'balloon') {
    rig = `<path d="M20 ${gy - 2} H360" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/><text x="360" y="${gy + 18}" text-anchor="end" class="sp-dim">Ziel →</text>${balloonCar(150 + (o.x || 0), c || 'back', o)}`;
    if (!c) rig = rig.replace('<ellipse', '<ellipse opacity=".35"');
  } else if (p.mode === 'water') {
    const fill = { leer: 0, drittel: 0.33, halb: 0.5, voll: 0.95 }[c] ?? 0.33;
    const marks = [0, 1, 2, 3].map((i) => `<path d="M40 ${gy - 20 - i * 60} H56" stroke="${INK}" stroke-width="2"/><text x="36" y="${gy - 16 - i * 60}" text-anchor="end" font-size="10" font-weight="800">${i * 10} m</text>`).join('');
    rig = `<path d="M48 ${gy} V${gy - 210}" stroke="${INK}" stroke-width="2"/>${marks}
      <path d="M${190 - 30} ${gy} L190 ${gy - 20} L${190 + 30} ${gy}" fill="none" stroke="${INK}" stroke-width="3"/>
      <rect x="${190 - 40}" y="${gy - 4}" width="80" height="6" fill="#7C8597"/>
      <path d="M${190 + 30} ${gy - 2} H300" stroke="#3B6EA8" stroke-width="3"/><rect x="298" y="${gy - 34}" width="14" height="32" fill="#FF8A3D" stroke="${INK}" stroke-width="1.5"/><text x="305" y="${gy - 40}" text-anchor="middle" class="sp-dim">Pumpe</text>
      ${c ? waterRocket(190, o.h || 0, fill, o) : waterRocket(190, 0, 0.33, o).replace('<rect x="177"', '<rect opacity=".4" x="177"')}`;
  } else {
    const kx = 170 + (o.kid || 0);
    const sx = o.sack != null ? kx + 34 + o.sack : kx + 34;
    rig = `${skateKid(kx, o)}<rect x="${sx}" y="${gy - (o.sack != null ? 96 : 96)}" width="24" height="22" rx="5" fill="#A07A4C" stroke="${INK}" stroke-width="2"/>
      <text x="${sx + 12}" y="${gy - 80}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${p.sack}</text>
      <text x="${kx}" y="${gy + 22}" text-anchor="middle" class="sp-dim">${p.mass} kg</text>
      ${o.sack != null ? `<path d="M${sx + 30} ${gy - 86} h24" stroke="#3CC27A" stroke-width="3" marker-end="url(#mh-3CC27A)"/><text x="${sx + 42}" y="${gy - 92}" text-anchor="middle" font-size="10" font-weight="800">${p.v} m/s</text>
      <path d="M${kx - 30} ${gy - 30} h-24" stroke="#FF5A36" stroke-width="3" marker-end="url(#mh-FF5A36)"/><text x="${kx - 42}" y="${gy - 36}" text-anchor="middle" font-size="10" font-weight="800">${g.choice != null ? g.choice : '?'} m/s</text>` : ''}`;
  }
  const hint = g.choice == null && !p.calc ? `<text x="${W / 2}" y="40" text-anchor="middle" class="sp-dim">${p.cards ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>` : '';
  const wrong = o.wrong ? `<text x="${W - 50}" y="80" font-size="32" font-weight="900" fill="#FF5A36">✗</text>` : '';
  return `<svg class="simple recoil" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rückstoß"><defs>${arrowDefs()}</defs>${back}${rig}${hint}${wrong}</svg>`;
}
function recoilAnim(svg, p, choice, out, redraw) {
  if (p.mode === 'lab') {
    const key = p.test === 'rule' ? 'eng' : choice;
    const [dist, burn] = LAB_RUN[key];
    const tied = LAB_SET[key].tied;
    // the car speeds up while air streams out (burn = share of the time), then rolls out and stops
    return { T: 3000, frame: (q) => {
      const b = Math.min(1, q / Math.max(0.05, burn * 0.85));
      const roll = burn >= 1 ? ease(Math.min(1, q / 0.85)) : q < burn * 0.85 ? 0.6 * b * b : 0.6 + 0.4 * ease(Math.min(1, (q - burn * 0.85) / 0.35));
      const wob = key === 'winzig' && q < 0.85 ? Math.sin(q * 70) * 1.5 : 0;
      redraw({ x: tied ? 0 : dist * roll + wob, size: tied ? 1 : 1 - Math.min(1, b) * 0.8, puff: !tied && b < 1, arrows: !tied && b < 1 && dist > 20, wrong: !out.ok && q > 0.85 });
    } };
  }
  if (p.mode === 'balloon') {
    const c = p.combos[choice];
    const dx = c === 'back' ? 170 : c === 'front' ? -140 : 0;
    return { T: 2600, frame: (q) => { const e = ease(q); redraw({ x: dx * e + (c === 'up' && q < 0.8 ? Math.sin(q * 60) * 2 : 0), puff: q < 0.85, shrink: e, wrong: !out.ok && q > 0.8 }); } };
  }
  if (p.mode === 'water') {
    const c = p.combos[choice];
    const peak = { leer: 40, drittel: 320, halb: 130, voll: 10 }[c];
    return { T: 3000, frame: (q) => redraw({ h: Math.max(0, peak * 4 * q * (1 - q)), jet: q < 0.3 ? 1 - q / 0.3 : 0, wrong: !out.ok && q > 0.85 }) };
  }
  // skateboard: the sack flies forward at 5 m/s, the child rolls back at 1 m/s
  const k = 26; // px per m/s over the throw
  return { T: 2600, frame: (q) => { const e = c01(q / 0.9); redraw({ sack: p.v * k * e, kid: -((p.sack * p.v) / p.mass) * k * e, throwArm: Math.min(1, q * 4), wrong: !out.ok && q > 0.85 }); } };
}
function labIcon(p, c) {
  const svg = (inner) => `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true">${inner}</svg>`;
  const car = '<rect x="14" y="26" width="34" height="7" rx="2" fill="#3CC27A" stroke="#1B2140" stroke-width="1"/><circle cx="20" cy="35" r="3.5" fill="#2B2F3A"/><circle cx="42" cy="35" r="3.5" fill="#2B2F3A"/>';
  if (p.test === 'rule') {
    const pic = {
      zieht: '<ellipse cx="34" cy="14" rx="11" ry="8" fill="#FF5A7A" stroke="#1B2140" stroke-width="1"/><path d="M45 14 h10" stroke="#FF5A36" stroke-width="2.5"/><path d="M52 10 l4 4 l-4 4" fill="none" stroke="#FF5A36" stroke-width="2"/><path d="M45 14 l-1 -0" stroke="#1B2140"/>',
      wand: '<path d="M4 2 v34" stroke="#7C8597" stroke-width="4"/><ellipse cx="34" cy="14" rx="11" ry="8" fill="#FF5A7A" stroke="#1B2140" stroke-width="1"/><path d="M22 14 h-14" stroke="#3B6EA8" stroke-width="2.5"/><path d="M10 9 l-3 5 l3 5" fill="none" stroke="#3B6EA8" stroke-width="2"/>',
      drueckt: '<ellipse cx="34" cy="14" rx="11" ry="8" fill="#FF5A7A" stroke="#1B2140" stroke-width="1"/><path d="M22 14 h-14" stroke="#3B6EA8" stroke-width="2.5"/><path d="M11 10 l-4 4 l4 4" fill="none" stroke="#3B6EA8" stroke-width="2"/><path d="M48 30 h8" stroke="#3CC27A" stroke-width="2.5"/><path d="M53 26 l4 4 l-4 4" fill="none" stroke="#3CC27A" stroke-width="2"/>',
    }[c];
    return svg(car + pic);
  }
  const set = LAB_SET[c];
  const rx = 6 + 8 * set.air;
  const ry = 4 + 6 * set.air;
  const neck = set.tied ? `<circle cx="${30 - rx - 3}" cy="14" r="2.5" fill="#FF5A7A" stroke="#1B2140" stroke-width="1"/>` : `<rect x="${30 - rx - 7}" y="${14 - set.noz / 3}" width="8" height="${(set.noz / 1.5).toFixed(1)}" fill="#FF5A7A" stroke="#1B2140" stroke-width="1"/>`;
  return svg(`${car}<ellipse cx="30" cy="14" rx="${rx}" ry="${ry}" fill="#FF5A7A" stroke="#1B2140" stroke-width="1.2"/>${neck}`);
}
function recoilIcon(p, c) {
  if (p.mode === 'lab') return labIcon(p, c);
  const v = p.combos[c];
  if (p.mode === 'balloon') {
    const noz = v === 'back' ? 'M14 14 l-6 -3 v6z' : v === 'front' ? 'M46 14 l6 -3 v6z' : 'M30 3 l-3 -6 h6z';
    return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><ellipse cx="30" cy="14" rx="16" ry="10" fill="#FF5A7A" stroke="${INK}" stroke-width="1.2"/><path d="${noz}" fill="#FF5A7A" stroke="${INK}" stroke-width="1"/><rect x="12" y="26" width="36" height="8" rx="2" fill="#3CC27A" stroke="${INK}" stroke-width="1"/><circle cx="18" cy="36" r="3.5" fill="#2B2F3A"/><circle cx="42" cy="36" r="3.5" fill="#2B2F3A"/></svg>`;
  }
  const fill = { leer: 0, drittel: 0.33, halb: 0.5, voll: 0.95 }[v];
  return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><rect x="22" y="2" width="16" height="34" rx="5" fill="#E8F4FC" stroke="${INK}" stroke-width="1.2"/>${fill ? `<rect x="23" y="${(35 - 32 * fill).toFixed(1)}" width="14" height="${(32 * fill).toFixed(1)}" rx="4" fill="#5BA8E0"/>` : ''}</svg>`;
}
MACHINES.recoil = { scene: recoilScene, animate: recoilAnim, end: (p) => (p.mode === 'lab' ? { x: 170, size: 0.2 } : p.mode === 'balloon' ? { x: 170 } : p.mode === 'water' ? { h: 0 } : { sack: p.v * 26, kid: -((p.sack * p.v) / p.mass) * 26, throwArm: 1 }), icon: recoilIcon };

// ------------------------------------------------------------------ jet or rocket
const JT = { gy: 250 };
const altY = (a) => JT.gy - 220 * Math.sqrt(Math.max(0, a) / 100); // km → y, squeezed upwards
function flame(x, y, len, dir = 1) {
  if (len <= 0) return '';
  return `<path d="M${x - 8} ${y} Q${x} ${y + dir * len * 1.2} ${x + 8} ${y}Z" fill="#FF8A3D" stroke="#E2531B" stroke-width="1.5"/><path d="M${x - 4} ${y} Q${x} ${y + dir * len * 0.7} ${x + 4} ${y}Z" fill="#FFE14D"/>`;
}
function rocketShape(x, y, o) {
  return `${flame(x, y + 4, o.fl || 0)}<path d="M${x - 12} ${y} L${x - 20} ${y + 6} V${y - 14} L${x - 12} ${y - 24}Z M${x + 12} ${y} L${x + 20} ${y + 6} V${y - 14} L${x + 12} ${y - 24}Z" fill="#FF5A36" stroke="${INK}" stroke-width="1.5"/>
    <rect x="${x - 12}" y="${y - 64}" width="24" height="64" fill="#F2F4F8" stroke="${INK}" stroke-width="2"/>
    <path d="M${x - 12} ${y - 64} Q${x} ${y - 92} ${x + 12} ${y - 64}Z" fill="#FF5A36" stroke="${INK}" stroke-width="2"/>
    <circle cx="${x}" cy="${y - 46}" r="5" fill="#8FC8EE" stroke="${INK}" stroke-width="1.5"/>`;
}
function planeShape(x, y, o) {
  return `${flame(x, y + 4, o.fl || 0)}<path d="M${x - 34} ${y - 26} L${x} ${y - 40} L${x + 34} ${y - 26} L${x + 34} ${y - 20} L${x} ${y - 28} L${x - 34} ${y - 20}Z" fill="#9AA3B5" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="${x}" cy="${y - 32}" rx="9" ry="36" fill="#F2F4F8" stroke="${INK}" stroke-width="2"/>
    <path d="M${x - 14} ${y} L${x} ${y - 8} L${x + 14} ${y}Z" fill="#9AA3B5" stroke="${INK}" stroke-width="1.5"/>
    <rect x="${x - 20}" y="${y - 34}" width="8" height="14" rx="3" fill="#7C8597" stroke="${INK}" stroke-width="1"/><rect x="${x + 12}" y="${y - 34}" width="8" height="14" rx="3" fill="#7C8597" stroke="${INK}" stroke-width="1"/>`;
}
function jetScene(p, g, o) {
  const gy = JT.gy;
  const hint = g.choice == null && !p.calc ? `<text x="${W / 2}" y="30" text-anchor="middle" class="sp-dim" fill="#fff">${p.cards ? 'Tippe auf ein Bild.' : 'Wähle aus der Kiste.'}</text>` : '';
  const wrong = o.wrong ? `<text x="${W - 50}" y="90" font-size="32" font-weight="900" fill="#FF5A36">✗</text>` : '';
  if (p.mode === 'fire') {
    const c = g.choice != null ? p.combos[g.choice] : '';
    const fuel = c.includes('F');
    const air = c.includes('A');
    const t = o.t || 0;
    const fire = fuel && air ? 14 + 10 * t : fuel && o.run ? 4 * (1 - t) : 0;
    const airDots = air && o.run ? [0, 1, 2, 3, 4].map((i) => `<circle cx="${(40 + ((i * 30 + t * 200) % 150)).toFixed(1)}" cy="${140 + (i % 2 ? 8 : -8)}" r="3" fill="#8FC8EE"/>`).join('') : '';
    const gas = fuel && air && o.run ? [0, 1, 2].map((i) => `<circle cx="${(300 + i * 18 + t * 30).toFixed(1)}" cy="140" r="${8 + i * 4}" fill="#FFB03B" opacity="${(0.7 - i * 0.2).toFixed(2)}"/>`).join('') : '';
    return `<svg class="simple jet" viewBox="0 0 ${W} ${H}" role="img" aria-label="Brennkammer"><defs>${arrowDefs()}</defs>
      <rect x="-400" y="-600" width="${W + 800}" height="${H + 1200}" fill="#EDEFF4"/>
      <path d="M40 110 H90 L130 118 H250 L290 104 V176 L250 162 H130 L90 170 H40Z" fill="#C7CDD8" stroke="${INK}" stroke-width="2.5"/>
      <text x="64" y="100" text-anchor="middle" class="sp-dim">${air ? 'Luft →' : 'zu'}</text>${air ? '' : `<rect x="38" y="112" width="8" height="56" fill="#7C8597" stroke="${INK}" stroke-width="1.5"/>`}
      <rect x="160" y="50" width="40" height="34" rx="6" fill="${fuel ? '#E7B93C' : '#fff'}" stroke="${INK}" stroke-width="2"/><text x="180" y="72" text-anchor="middle" font-size="14">⛽</text>
      <path d="M180 84 V118" stroke="${INK}" stroke-width="3"/>
      ${fire > 0 ? `<path d="M${190 - fire * 2} 140 Q190 ${140 - fire} ${190 + fire * 2} 140 Q190 ${140 + fire} ${190 - fire * 2} 140Z" fill="#FF8A3D" stroke="#E2531B" stroke-width="1.5"/><circle cx="190" cy="140" r="${(fire / 3).toFixed(1)}" fill="#FFE14D"/>` : ''}
      ${airDots}${gas}
      ${fuel && air && o.run && t > 0.5 ? `<text x="330" y="110" text-anchor="middle" font-size="16" font-weight="900">Schub!</text>` : ''}
      ${hint}${wrong}</svg>`;
  }
  const sky = `<defs>${arrowDefs()}<linearGradient id="jt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1430"/><stop offset=".35" stop-color="#2A4A8C"/><stop offset=".75" stop-color="#8FC8EE"/><stop offset="1" stop-color="#DCEFFB"/></linearGradient></defs>
    <rect x="-400" y="-600" width="${W + 800}" height="${gy + 600}" fill="url(#jt-sky)"/>
    ${[[20, 40], [300, 70], [340, 20], [90, 15], [210, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join('')}
    <rect x="-400" y="${gy}" width="${W + 800}" height="600" fill="#9CCB6B" stroke="${INK}" stroke-width="2"/>
    <path d="M40 ${gy} V${altY(100)}" stroke="#fff" stroke-width="2"/>
    ${[0, 10, 50, 100].map((a) => `<path d="M34 ${altY(a)} H46" stroke="#fff" stroke-width="2"/><text x="30" y="${altY(a) + 4}" text-anchor="end" font-size="10" font-weight="800" fill="${a > 20 ? '#fff' : INK}">${a} km</text>`).join('')}
    <text x="52" y="${altY(100) + 4}" font-size="10" font-weight="800" fill="#fff">Weltraum, keine Luft</text>
    <text x="52" y="${altY(10) + 4}" font-size="10" font-weight="800" fill="${INK}">Flugzeuge</text>`;
  let craft = '';
  let side = '';
  if (p.calc) {
    const ox = g.choice != null ? g.choice : '?';
    craft = rocketShape(220, gy - 4 - (o.h || 0), o);
    side = `<g transform="translate(262 120)"><rect width="110" height="58" rx="10" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="10" y="22" font-size="11" font-weight="800">⛽ Brennstoff: ${p.fuel} kg</text><text x="10" y="42" font-size="11" font-weight="800">🫧 Sauerstoff: ${ox} kg</text></g>`;
  } else {
    const c = g.choice != null ? p.combos[g.choice] : 'FO';
    const y = altY(o.alt || 0) - 4 + (o.alt ? 0 : 0);
    craft = c === 'jet' ? planeShape(200, y, o) : rocketShape(200, y, o);
    if (g.choice == null) craft = `<g opacity=".4">${craft}</g>`;
    if (c !== 'jet' && g.choice != null) side = `<g transform="translate(262 170)"><rect width="110" height="58" rx="10" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="10" y="22" font-size="11" font-weight="800">⛽ Brennstoff: ${c.includes('F') ? 'ja' : 'nein'}</text><text x="10" y="42" font-size="11" font-weight="800">🫧 Sauerstoff: ${c.includes('O') ? 'ja' : 'nein'}</text></g>`;
  }
  return `<svg class="simple jet" viewBox="0 0 ${W} ${H}" role="img" aria-label="Flug in die Höhe">${sky}${craft}${side}${o.puff ? `<circle cx="200" cy="${gy - 10}" r="${(10 + o.puff * 10).toFixed(1)}" fill="#fff" opacity="${(1 - o.puff).toFixed(2)}"/>` : ''}${hint}${wrong}</svg>`;
}
function jetAnim(svg, p, choice, out, redraw) {
  if (p.mode === 'fire') return { T: 2400, frame: (q) => redraw({ run: true, t: q, wrong: !out.ok && q > 0.75 }) };
  if (p.calc) {
    if (out.ok) return { T: 3000, frame: (q) => redraw({ h: 240 * ease(q), fl: 16 }) };
    if (out.why === 'few') return { T: 3000, frame: (q) => redraw({ h: q < 0.5 ? 120 * ease(q / 0.5) : 120 - 120 * ((q - 0.5) / 0.5) ** 2, fl: q < 0.5 ? 14 : 0, wrong: q > 0.8 }) };
    return { T: 3000, frame: (q) => redraw({ h: 30 * Math.sin(Math.PI * q), fl: 8, wrong: q > 0.8 }) };
  }
  if (out.ok) return { T: 3200, frame: (q) => redraw({ alt: 110 * ease(q), fl: 18 }) };
  if (out.why === 'thin') return { T: 3200, frame: (q) => { const up = c01(q / 0.6); const alt = q < 0.6 ? 15 * ease(up) : 15 - 4 * ((q - 0.6) / 0.4) ** 2; redraw({ alt, fl: q < 0.45 ? 12 : q < 0.6 ? 12 * (1 - (q - 0.45) / 0.15) : 0, wrong: q > 0.8 }); } };
  return { T: 2000, frame: (q) => redraw({ alt: 0, puff: q < 0.5 ? q * 2 : 0, wrong: q > 0.6 }) };
}
function jetIcon(p, c) {
  const v = p.combos[c];
  if (p.mode === 'fire') {
    return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><rect x="8" y="14" width="44" height="16" rx="4" fill="#C7CDD8" stroke="${INK}" stroke-width="1.2"/>${v.includes('F') ? '<text x="22" y="12" font-size="11">⛽</text>' : ''}${v.includes('A') ? '<text x="2" y="38" font-size="10">💨</text>' : ''}${v === 'FA' ? '<path d="M30 22 q4 -8 8 0 q-4 6 -8 0z" fill="#FF8A3D"/>' : ''}</svg>`;
  }
  if (v === 'jet') return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><path d="M8 22 L30 14 L52 22 V25 L30 19 L8 25Z" fill="#9AA3B5" stroke="${INK}" stroke-width="1"/><ellipse cx="30" cy="20" rx="5" ry="17" fill="#F2F4F8" stroke="${INK}" stroke-width="1.2"/><path d="M22 37 L30 33 L38 37Z" fill="#9AA3B5" stroke="${INK}" stroke-width="1"/></svg>`;
  return `<svg viewBox="0 0 60 40" width="56" height="38" aria-hidden="true"><rect x="22" y="8" width="16" height="28" fill="#F2F4F8" stroke="${INK}" stroke-width="1.2"/><path d="M22 8 Q30 -2 38 8Z" fill="#FF5A36" stroke="${INK}" stroke-width="1"/>${v.includes('F') ? '<text x="2" y="18" font-size="10">⛽</text>' : ''}${v.includes('O') ? '<text x="42" y="18" font-size="10">🫧</text>' : ''}</svg>`;
}
MACHINES.jet = { scene: jetScene, animate: jetAnim, end: (p) => (p.mode === 'fire' ? { run: true, t: 1 } : p.calc ? { h: 240 } : { alt: 110 }), icon: jetIcon };
