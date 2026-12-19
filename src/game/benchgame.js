// What the child may do at the workbench: put gears and pulleys on axles, take them off, belt two
// pulleys together, undo. Parts come from the crate and go back into it.
import { benchFromPuzzle, isGear, isPulley, simulate, outcome } from '../sim/bench.js';

const clone = (b) => ({ axles: b.axles.map((a) => ({ ...a })), belts: b.belts.map((x) => ({ ...x })) });

export function startBench(p) {
  return { puzzle: p, bench: benchFromPuzzle(p), history: [], runs: 0, fails: 0, asked: 0, shown: false };
}

export function inventory(g) {
  const inv = { ...g.puzzle.crate };
  for (const a of g.bench.axles) {
    if (a.gear && !a.fixedGear) inv[a.gear] = (inv[a.gear] || 0) - 1;
    if (a.pulley && !a.fixedPulley) inv[a.pulley] = (inv[a.pulley] || 0) - 1;
  }
  for (const b of g.bench.belts) if (!b.fixed) inv.belt = (inv.belt || 0) - 1;
  return inv;
}

const remember = (g) => {
  g.history.push(clone(g.bench));
  if (g.history.length > 60) g.history.shift();
};

/** Put a part on an axle. Returns { ok, why }. */
export function put(g, i, part) {
  const a = g.bench.axles[i];
  if ((inventory(g)[part] || 0) <= 0) return { ok: false, why: 'empty' };
  if (isGear(part) && a.gear) return { ok: false, why: 'taken' };
  if (isPulley(part) && a.pulley) return { ok: false, why: 'takenPulley' };
  remember(g);
  if (isGear(part)) a.gear = part;
  else a.pulley = part;
  return { ok: true };
}

/** Take the front part off an axle: belts first, then the gear, then the pulley. */
export function takeOff(g, i) {
  const a = g.bench.axles[i];
  const belts = g.bench.belts.filter((b) => !b.fixed && (b.a === i || b.b === i));
  if (belts.length) {
    remember(g);
    g.bench.belts = g.bench.belts.filter((b) => !belts.includes(b));
    return { ok: true, what: 'belt' };
  }
  if (a.gear && !a.fixedGear) {
    remember(g);
    a.gear = null;
    return { ok: true, what: 'gear' };
  }
  if (a.pulley && !a.fixedPulley) {
    remember(g);
    a.pulley = null;
    return { ok: true, what: 'pulley' };
  }
  return { ok: false };
}

export function belt(g, i, j) {
  if (i === j) return { ok: false, why: 'same' };
  const A = g.bench.axles[i];
  const B = g.bench.axles[j];
  if (!A.pulley || !B.pulley) return { ok: false, why: 'beltNeed' };
  if ((inventory(g).belt || 0) <= 0) return { ok: false, why: 'empty' };
  if (g.bench.belts.some((b) => (b.a === i && b.b === j) || (b.a === j && b.b === i))) return { ok: false, why: 'same' };
  remember(g);
  g.bench.belts.push({ a: i, b: j });
  return { ok: true };
}

export function undo(g) {
  const prev = g.history.pop();
  if (prev) g.bench = prev;
}

export function crank(g) {
  g.runs++;
  const res = simulate(g.bench);
  const out = outcome(g.puzzle, res);
  if (!out.ok) g.fails++;
  return { res, out };
}

/** The four possible predictions and which one is right. */
export function predictionKey(out) {
  if (!out.r || out.why === 'heavy') return 'heavy';
  if (out.why === 'bump' || out.why === 'jam' || out.why === 'still') return 'none';
  return out.r < 1 - 1e-9 ? 'slow' : out.r > 1 + 1e-9 ? 'fast' : 'same';
}
