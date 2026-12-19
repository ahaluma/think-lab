// The workbench: a wall with axles. On each axle the child may put one gear and one belt
// pulley (behind the gear). Two gears grip only when they really touch: the distance of their
// axles equals the sum of their radii. Closer, and they bump into each other. A belt joins two
// pulleys on any two axles. The crank turns, the drum winds the rope and lifts the load.
//
// Physics without friction: a gear chain trades speed for force. When the drum turns r times
// per turn of the crank, the rope pulls with (arm strength / |r|). The load rises when that
// is at least its weight, and climbs |r| rope lengths per crank turn.
import { frac, mul, neg, eq, toNumber } from './fraction.js';

export const GEAR_R = { gs: 1, gm: 2, gl: 3 }; // radius in units; teeth = 8 × radius
export const PULLEY_R = { ps: 1, pl: 3 };
export const TEETH = (k) => GEAR_R[k] * 8;
export const isGear = (k) => k in GEAR_R;
export const isPulley = (k) => k in PULLEY_R;

/** A fresh bench from a puzzle: axles with what is fixed on them, no belts yet. */
export function benchFromPuzzle(p) {
  const axles = p.axles.map((a) => ({ ...a, gear: a.gear || null, pulley: a.pulley || null }));
  return { axles, belts: (p.belts || []).map((b) => ({ ...b, fixed: true })) };
}

const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

/** Every pair of gears: 'mesh' (touching), 'bump' (overlapping) or nothing. */
export function gearContacts(bench) {
  const out = [];
  const ax = bench.axles;
  for (let i = 0; i < ax.length; i++)
    for (let j = i + 1; j < ax.length; j++) {
      if (!ax[i].gear || !ax[j].gear) continue;
      const s = GEAR_R[ax[i].gear] + GEAR_R[ax[j].gear];
      const d2 = dist2(ax[i], ax[j]);
      if (d2 === s * s) out.push({ a: i, b: j, kind: 'mesh' });
      else if (d2 < s * s) out.push({ a: i, b: j, kind: 'bump' });
    }
  return out;
}

/**
 * Turn the crank once. Returns rates per axle (fractions, + = clockwise), the drum's rate,
 * bumps (gears that collide) and jam (an axle asked to turn two ways at once).
 */
export function simulate(bench) {
  const contacts = gearContacts(bench);
  const bumps = contacts.filter((c) => c.kind === 'bump');
  const links = [];
  for (const c of contacts)
    if (c.kind === 'mesh') {
      const ra = GEAR_R[bench.axles[c.a].gear];
      const rb = GEAR_R[bench.axles[c.b].gear];
      links.push([c.a, c.b, neg(frac(ra, rb))], [c.b, c.a, neg(frac(rb, ra))]);
    }
  for (const b of bench.belts) {
    const A = bench.axles[b.a];
    const B = bench.axles[b.b];
    if (!A.pulley || !B.pulley) continue;
    const f = frac(PULLEY_R[A.pulley], PULLEY_R[B.pulley]);
    const g = frac(PULLEY_R[B.pulley], PULLEY_R[A.pulley]);
    links.push([b.a, b.b, b.crossed ? neg(f) : f], [b.b, b.a, b.crossed ? neg(g) : g]);
  }
  const crank = bench.axles.findIndex((a) => a.kind === 'crank');
  const drum = bench.axles.findIndex((a) => a.kind === 'drum');
  const rates = { [crank]: frac(1) };
  const parent = {};
  const queue = [crank];
  let jam = null;
  if (bumps.length) return { rates: {}, drum: null, bumps, jam: null, parent };
  while (queue.length) {
    const i = queue.shift();
    for (const [a, b, f] of links) {
      if (a !== i) continue;
      const r = mul(rates[i], f);
      if (rates[b] === undefined) {
        rates[b] = r;
        parent[b] = i;
        queue.push(b);
      } else if (!eq(rates[b], r) && !jam) jam = { at: b, from: i };
    }
  }
  if (jam) return { rates: {}, drum: null, bumps, jam, parent };
  return { rates, drum: rates[drum] || null, bumps, jam, parent };
}

/** The axles from the crank to the drum, for marking the path. */
export function pathToDrum(bench, res) {
  const drum = bench.axles.findIndex((a) => a.kind === 'drum');
  const out = [];
  let k = drum;
  while (k !== undefined && res.rates[k]) {
    out.unshift(k);
    k = res.parent[k];
  }
  return out;
}

/**
 * What happens to the load. p: { strength, weight, needRate? } (needRate: drum turns per crank
 * turn the job needs, e.g. "up in one turn").
 * why: 'bump' | 'jam' | 'still' (drum not connected) | 'heavy' | 'slow' | null (it works).
 */
export function outcome(p, res) {
  if (res.bumps.length) return { ok: false, why: 'bump' };
  if (res.jam) return { ok: false, why: 'jam' };
  if (!res.drum) return { ok: false, why: 'still' };
  const r = Math.abs(toNumber(res.drum));
  const force = p.strength / r; // kg the rope can hold
  if (force + 1e-9 < p.weight) return { ok: false, why: 'heavy', force, r };
  if (p.needRate && r + 1e-9 < p.needRate) return { ok: false, why: 'slow', force, r };
  return { ok: true, why: null, force, r };
}
