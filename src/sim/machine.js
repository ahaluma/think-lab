// The gear simulation. A machine is a grid of axles: the crank, gears, pulleys and devices.
// Axles with teeth that sit side by side mesh: the neighbour turns the other way, at
// (my teeth / its teeth) times my speed. A belt joins two pulleys: same way and speed
// (a crossed belt: the other way). The crank turns once. If an axle would have to turn
// two ways at once, the machine jams. Pure logic, deterministic: same machine, same result.
import { frac, mul, neg, eq } from './fraction.js';

export const PARTS = {
  crank: { teeth: 16, label: 'Kurbel' },
  gear8: { teeth: 8, label: 'Kleines Zahnrad' },
  gear16: { teeth: 16, label: 'Mittleres Zahnrad' },
  gear24: { teeth: 24, label: 'Großes Zahnrad' },
  // Devices sit on an axle; the gear on that axle (built in or placed by the child) gives the teeth.
  crane: { teeth: 0, device: true, label: 'Kran' },
  clock: { teeth: 0, device: true, label: 'Uhr' },
  meter: { teeth: 0, device: true, label: 'Anzeige' },
  rock: { teeth: 0, solid: true, label: 'Fels' },
};
export const GEARS = ['gear8', 'gear16', 'gear24'];

/** Teeth of what sits in a cell: a gear, the crank, or the gear on a device's axle. */
export function teethOf(c) {
  if (!c) return 0;
  if (PARTS[c.kind].device) return c.gear ? PARTS[c.gear].teeth : 0;
  if (c.kind === 'crank') return c.teeth || 16;
  return PARTS[c.kind].teeth;
}
export const isAxle = (kind) => kind && kind !== 'rock';
export const key = (x, y) => `${x},${y}`;
export const parseKey = (k) => k.split(',').map(Number);

/** A fresh machine from a puzzle: fixed parts and fixed belts. */
export function machineFromPuzzle(p) {
  const cells = {};
  for (const f of p.fixed)
    cells[key(f.x, f.y)] = {
      kind: f.kind,
      fixed: !!f.locked,
      dir: f.dir,
      teeth: f.teeth,
      gear: f.gear || null,
      gearLocked: !!f.gearLocked,
      dirFree: !!f.dirFree,
      hidden: !!f.hidden,
    };
  const belts = (p.belts || []).map(([x1, y1, x2, y2, crossed]) => ({ a: key(x1, y1), b: key(x2, y2), crossed: !!crossed, fixed: true }));
  return { w: p.w, h: p.h, cells, belts };
}

export const cloneMachine = (m) => ({ ...m, cells: Object.fromEntries(Object.entries(m.cells).map(([k, v]) => [k, { ...v }])), belts: m.belts.map((b) => ({ ...b })) });

/** Every link of the machine: meshing neighbours and belts. */
export function links(m) {
  const out = [];
  for (const [k, c] of Object.entries(m.cells)) {
    if (!teethOf(c)) continue;
    const [x, y] = parseKey(k);
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const nk = key(x + dx, y + dy);
      const n = m.cells[nk];
      if (n && teethOf(n)) out.push({ a: k, b: nk, type: 'mesh' });
    }
  }
  // A belt runs on the axles themselves, so it also turns devices without a gear.
  for (const b of m.belts) if (isAxle(m.cells[b.a]?.kind) && isAxle(m.cells[b.b]?.kind)) out.push({ a: b.a, b: b.b, type: b.crossed ? 'cross' : 'belt' });
  return out;
}

/**
 * Turn the crank once. Returns the rate of every axle that turns (turns per crank turn, signed:
 * +1 = clockwise), the parent of each axle on the way from the crank, and a jam if there is one.
 */
export function simulate(m) {
  const rates = {};
  const parent = {};
  const adj = {};
  for (const l of links(m)) {
    (adj[l.a] ||= []).push({ to: l.b, type: l.type });
    (adj[l.b] ||= []).push({ to: l.a, type: l.type });
  }
  const queue = [];
  for (const [k, c] of Object.entries(m.cells))
    if (c.kind === 'crank') {
      rates[k] = frac(c.dir === -1 ? -1 : 1);
      queue.push(k);
    }
  let jam = null;
  const order = [];
  while (queue.length && !jam) {
    const k = queue.shift();
    order.push(k);
    for (const { to, type } of adj[k] || []) {
      let r;
      if (type === 'mesh') r = neg(mul(rates[k], frac(teethOf(m.cells[k]), teethOf(m.cells[to]))));
      else r = type === 'cross' ? neg(rates[k]) : rates[k];
      if (rates[to]) {
        if (!eq(rates[to], r)) jam = { at: to, from: k };
        continue;
      }
      rates[to] = r;
      parent[to] = k;
      queue.push(to);
    }
  }
  if (jam) return { jam, rates: {}, parent, order };
  return { jam: null, rates, parent, order };
}

/** The chain of axles from the crank to an axle, for showing where a plan went wrong. */
export function pathTo(res, k) {
  const out = [k];
  while (res.parent[out[0]]) out.unshift(res.parent[out[0]]);
  return out;
}

/**
 * Check the puzzle's targets. Each target wants a direction and/or an exact number of turns.
 * Returns ok, and for every target what happened.
 */
export function checkTargets(m, targets, res = simulate(m)) {
  const results = targets.map((t) => {
    const k = key(t.x, t.y);
    if (res.jam) return { ...t, ok: false, why: 'jam' };
    const r = res.rates[k];
    if (!r) return { ...t, ok: false, why: 'still' };
    if (t.dir && Math.sign(r.n) !== t.dir) return { ...t, ok: false, why: 'dir', rate: r };
    if (t.turns && !(Math.abs(r.n) * t.turns.d === t.turns.n * r.d)) return { ...t, ok: false, why: 'turns', rate: r };
    return { ...t, ok: true, rate: r };
  });
  return { ok: results.every((r) => r.ok), results, res };
}
