// What the child may do on a puzzle's board: place and take away parts, lay belts, turn the
// crank the other way. Every move goes through here, so the rules are the same in the UI and in tests.
import { machineFromPuzzle, cloneMachine, key, parseKey, PARTS, GEARS, simulate, checkTargets, links, teethOf } from '../sim/machine.js';
import { parseFrac, lessAbs } from '../sim/fraction.js';

/** A playable round of a puzzle. For a detective puzzle the hidden content is picked here. */
export function startPuzzle(p, rng) {
  const puzzle = { ...p, targets: p.targets.map((t) => ({ ...t, turns: t.turns ? parseFrac(t.turns) : undefined })) };
  let answer = null;
  if (p.type === 'detective') {
    answer = rng.int(p.options.length);
    const o = p.options[answer];
    puzzle.fixed = [...p.fixed, ...o.fixed];
    puzzle.belts = [...(p.belts || []), ...o.belts];
  }
  return { puzzle, answer, machine: machineFromPuzzle(puzzle), removals: 0, history: [], runs: 0 };
}

/** Parts left in the crate: the puzzle's crate minus what the child has placed. */
export function inventory(g) {
  const left = { ...g.puzzle.crate };
  const fixedAt = new Set(g.puzzle.fixed.map((f) => key(f.x, f.y)));
  for (const [k, c] of Object.entries(g.machine.cells)) {
    if (GEARS.includes(c.kind) && !fixedAt.has(k)) left[c.kind] = (left[c.kind] || 0) - 1;
    if (PARTS[c.kind].device && c.gear && !c.gearLocked && !fixedGearAt(g, k)) left[c.gear] = (left[c.gear] || 0) - 1;
  }
  // A part that stood there from the start and was taken away does not go into the crate.
  for (const b of g.machine.belts) if (!b.fixed) left[b.crossed ? 'cross' : 'belt'] = (left[b.crossed ? 'cross' : 'belt'] || 0) - 1;
  return left;
}
const fixedGearAt = (g, k) => {
  const f = g.puzzle.fixed.find((x) => key(x.x, x.y) === k);
  return f && f.gear;
};

function remember(g) {
  g.history.push({ machine: cloneMachine(g.machine), removals: g.removals });
  if (g.history.length > 60) g.history.shift();
}
export function undo(g) {
  const h = g.history.pop();
  if (!h) return false;
  g.machine = h.machine;
  g.removals = h.removals;
  return true;
}

const inside = (g, x, y) => x >= 0 && y >= 0 && x < g.machine.w && y < g.machine.h;
const startedWith = (g, k) => g.puzzle.fixed.some((f) => key(f.x, f.y) === k);

/** Put a gear on an empty cell or on a device's free axle. */
export function place(g, x, y, part) {
  if (!inside(g, x, y) || !GEARS.includes(part)) return { ok: false, why: 'part' };
  if ((inventory(g)[part] || 0) <= 0) return { ok: false, why: 'empty' };
  const k = key(x, y);
  const c = g.machine.cells[k];
  if (c && PARTS[c.kind].device && !c.gear) {
    remember(g);
    c.gear = part;
    return { ok: true };
  }
  if (c) return { ok: false, why: 'taken' };
  remember(g);
  g.machine.cells[k] = { kind: part, fixed: false };
  return { ok: true };
}

/** Take a part away. Locked parts stay; a debug puzzle allows only so many removals. */
export function remove(g, x, y) {
  const k = key(x, y);
  const c = g.machine.cells[k];
  if (!c) return { ok: false, why: 'none' };
  const counts = startedWith(g, k) && GEARS.includes(c.kind);
  if (PARTS[c.kind].device) {
    if (!c.gear || c.gearLocked) return { ok: false, why: 'locked' };
    remember(g);
    c.gear = null;
    return { ok: true };
  }
  if (c.fixed) return { ok: false, why: 'locked' };
  if (counts && g.puzzle.maxRemovals !== undefined && g.removals >= g.puzzle.maxRemovals) return { ok: false, why: 'maxRemovals' };
  remember(g);
  delete g.machine.cells[k];
  g.machine.belts = g.machine.belts.filter((b) => b.fixed || (b.a !== k && b.b !== k));
  if (counts) g.removals++;
  return { ok: true };
}

/** Lay a belt between two axles in the same row or column. */
export function addBelt(g, a, b, crossed = false) {
  const type = crossed ? 'cross' : 'belt';
  if ((inventory(g)[type] || 0) <= 0) return { ok: false, why: 'empty' };
  const [ax, ay] = parseKey(a);
  const [bx, by] = parseKey(b);
  if (a === b || (ax !== bx && ay !== by)) return { ok: false, why: 'line' };
  const ca = g.machine.cells[a];
  const cb = g.machine.cells[b];
  if (!ca || !cb || PARTS[ca.kind].solid || PARTS[cb.kind].solid) return { ok: false, why: 'axle' };
  if (g.machine.belts.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))) return { ok: false, why: 'double' };
  remember(g);
  g.machine.belts.push({ a, b, crossed, fixed: false });
  return { ok: true };
}

export function removeBeltsAt(g, k) {
  const before = g.machine.belts.length;
  const keep = g.machine.belts.filter((b) => b.fixed || (b.a !== k && b.b !== k));
  if (keep.length === before) return false;
  remember(g);
  g.machine.belts = keep;
  return true;
}

/** Turn the crank the other way, where the puzzle allows it. */
export function flipCrank(g, x, y) {
  const c = g.machine.cells[key(x, y)];
  if (!c || c.kind !== 'crank' || !c.dirFree) return false;
  remember(g);
  c.dir = c.dir === -1 ? 1 : -1;
  return true;
}

/** Run the machine and check the puzzle. */
export function run(g) {
  g.runs++;
  const res = simulate(g.machine);
  if (g.puzzle.type === 'proof') return { ...proof(g.machine, res, g.puzzle.claim), res };
  if (g.puzzle.type === 'detective') return { ok: false, observe: true, res, results: [] };
  return checkTargets(g.machine, g.puzzle.targets, res);
}

/** Rix's claims and what disproves them. */
export function proof(m, res, claim) {
  if (claim === 'bigFaster') {
    if (res.jam) return { ok: false, results: [] };
    for (const l of links(m)) {
      if (l.type !== 'mesh') continue;
      const ra = res.rates[l.a];
      const rb = res.rates[l.b];
      if (!ra || !rb) continue;
      const ta = teethOf(m.cells[l.a]);
      const tb = teethOf(m.cells[l.b]);
      if (ta === tb) continue;
      const [big, small] = ta > tb ? [ra, rb] : [rb, ra];
      if (lessAbs(big, small)) return { ok: true, results: [], evidence: l };
    }
  }
  return { ok: false, results: [] };
}

/** Apply a reference solution (used by tests and the debug panel). */
export function applySolution(g, s) {
  for (const [x, y] of s.remove || []) remove(g, x, y);
  if (s.crank) {
    const k = Object.keys(g.machine.cells).find((k2) => g.machine.cells[k2].kind === 'crank');
    const [x, y] = parseKey(k);
    if ((g.machine.cells[k].dir || 1) !== s.crank) flipCrank(g, x, y);
  }
  for (const [x, y, part] of s.place || []) place(g, x, y, part);
  for (const [x1, y1, x2, y2, crossed] of s.belts || []) addBelt(g, key(x1, y1), key(x2, y2), !!crossed);
}
