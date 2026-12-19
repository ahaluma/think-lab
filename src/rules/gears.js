// Zahnrad-Brücke: how turning passes along a row of wheels. The rule is real physics:
// wheels that touch turn the other way, a belt keeps the direction, a crossed belt turns it round.
// The child does not know that yet; the hypotheses are every combination of "same" and "flip".

import { outKey, separable } from '../core/hypotheses.js';

export const CONN = {
  mesh: { label: 'Zahnräder berühren sich', short: 'Zahnrad' },
  belt: { label: 'Riemen', short: 'Riemen' },
  cross: { label: 'Gekreuzter Riemen', short: 'Kreuzriemen' },
};
export const CW = 1;
export const CCW = -1;
export const dirName = (d) => (d === CW ? 'im Uhrzeigersinn' : 'gegen den Uhrzeigersinn');

const PHYSICS = { mesh: 'flip', belt: 'same', cross: 'flip' };
const connsFor = (level) => (level <= 1 ? ['mesh'] : level === 2 ? ['mesh', 'belt'] : ['mesh', 'belt', 'cross']);

function run(spec, rig, dir) {
  const dirs = [dir];
  for (const c of rig) dirs.push(spec[c] === 'flip' ? -dirs[dirs.length - 1] : dirs[dirs.length - 1]);
  return dirs;
}

function randomRig(rng, level, len) {
  const kinds = connsFor(level);
  return Array.from({ length: len }, () => rng.pick(kinds));
}

export const gears = {
  id: 'gears',
  name: 'Zahnrad-Brücke',

  generate: () => ({ ...PHYSICS }),

  hypotheses(level) {
    const kinds = connsFor(level);
    let out = [{ ...PHYSICS }];
    for (const k of kinds) out = out.flatMap((h) => [{ ...h, [k]: 'same' }, { ...h, [k]: 'flip' }]);
    const seen = new Set();
    return out.filter((h) => !seen.has(JSON.stringify(h)) && seen.add(JSON.stringify(h)));
  },

  /** Inputs are a rig (the connections between neighbouring wheels) and the direction of the first wheel. */
  domain(level) {
    const kinds = connsFor(level);
    const out = [];
    for (const a of kinds) for (const b of kinds) for (const dir of [CW, CCW]) out.push({ rig: [a, b], dir });
    return out;
  },

  apply: (spec, x) => run(spec, x.rig, x.dir),

  describe(spec, level = 3) {
    return connsFor(level)
      .map((k) => `${CONN[k].label}: ${spec[k] === 'flip' ? 'dreht andersrum' : 'dreht gleich'}.`)
      .join(' ');
  },

  parts: (level) => connsFor(level).map((k) => ({ id: k, label: CONN[k].label })),
  partOf: (spec, part) => spec[part],
  withPart: (spec, part, value) => ({ ...spec, [part]: value }),
  partOptions: () => ['same', 'flip'],
  partText: (part, value) => (value === 'flip' ? 'Das nächste Rad dreht andersrum.' : 'Das nächste Rad dreht gleich.'),
  partKey: (value) => value,

  hint: () => 'Schau immer nur zwei Räder nebeneinander an: Drehen sie gleich oder andersrum?',
  interesting: () => true,

  randomRig,
  run,

  /** Three test rigs; each can be started either way round. */
  lab(spec, level, rng) {
    const hyps = this.hypotheses(level);
    const domain = this.domain(level);
    for (let i = 0; i < 400; i++) {
      const rigs = [0, 1, 2].map(() => randomRig(rng, level, 3));
      const inputs = rigs.flatMap((rig) => [CW, CCW].map((dir) => ({ rig, dir })));
      if (!separable(this, spec, hyps, inputs, domain)) continue;
      return { inputs, rigs, demo: { rig: rigs[0], dir: CW } };
    }
    throw new Error('no gear lab');
  },

  /** A longer rig: which way does the last wheel turn? */
  predict(spec, level, tests, rng) {
    const rig = randomRig(rng, level, 4 + rng.int(2));
    const dir = rng.pick([CW, CCW]);
    const right = run(spec, rig, dir).at(-1);
    return { input: { rig, dir }, options: [CW, CCW], answer: outKey(right), last: true };
  },

  /**
   * The bridge puzzle: the motor turns the first wheel; the child fills the gaps between the wheels
   * with the parts in the crate. The winch on the last wheel must turn the given way, and on level 2+
   * the lock on a wheel in the middle too. Built from a solution, so it always has one.
   */
  makeApply(spec, level, rng) {
    const kinds = connsFor(level);
    const slots = level <= 1 ? 4 : 5;
    for (let i = 0; i < 100; i++) {
      const solution = randomRig(rng, level, slots);
      const motor = rng.pick([CW, CCW]);
      const dirs = run(spec, solution, motor);
      const parts = {};
      for (const k of kinds) parts[k] = solution.filter((c) => c === k).length + (kinds.length > 1 ? 1 : 0);
      if (kinds.length === 1) parts.mesh = slots;
      const lock = level <= 1 ? null : 1 + rng.int(slots - 1);
      const targets = { [slots]: dirs[slots] };
      if (lock) targets[lock] = dirs[lock];
      const puzzle = { level, motor, slots, parts, targets };
      // Level 1 has only one kind of part, so the puzzle is about the motor: let the child choose it.
      if (kinds.length === 1) puzzle.chooseMotor = true;
      if (this.countSolutions(spec, puzzle) >= 1 && this.countFailures(spec, puzzle) >= 1) return puzzle;
    }
    throw new Error('no gear puzzle');
  },

  check(spec, puzzle, answer) {
    const { rig, motor } = answer;
    if (rig.length !== puzzle.slots || rig.some((c) => !c)) return { ok: false, incomplete: true };
    const used = {};
    for (const c of rig) used[c] = (used[c] || 0) + 1;
    if (Object.entries(used).some(([k, n]) => n > (puzzle.parts[k] || 0))) return { ok: false, tooMany: true };
    const dirs = run(spec, rig, puzzle.chooseMotor ? motor : puzzle.motor);
    const wrong = Object.entries(puzzle.targets).filter(([i, d]) => dirs[+i] !== d).map(([i]) => +i);
    return { ok: wrong.length === 0, dirs, wrong };
  },

  allAnswers(puzzle) {
    const kinds = connsFor(puzzle.level);
    let rigs = [[]];
    for (let i = 0; i < puzzle.slots; i++) rigs = rigs.flatMap((r) => kinds.map((k) => [...r, k]));
    const motors = puzzle.chooseMotor ? [CW, CCW] : [puzzle.motor];
    return rigs.flatMap((rig) => motors.map((motor) => ({ rig, motor })));
  },
  countSolutions(spec, puzzle) {
    return this.allAnswers(puzzle).filter((a) => this.check(spec, puzzle, a).ok).length;
  },
  countFailures(spec, puzzle) {
    return this.allAnswers(puzzle).filter((a) => {
      const r = this.check(spec, puzzle, a);
      return !r.ok && !r.tooMany;
    }).length;
  },
};
