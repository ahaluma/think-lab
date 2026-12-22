// Practice until mastered: new variants of a machine (other weights, lengths and stories),
// a mixed practice round (the Werkstatt), and mastery counted over different days.
import { rampRun } from '../sim/simple.js';

export const MASTER_DAYS = 3; // solved without help on this many different days = mastered

/** Which machine line a puzzle trains, or null (final tasks train the choice, not one machine). */
export const machineOf = (p) => (p.kind === 'choose' || p.mode === 'lab' ? null : p.line || p.kind);

export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Count a solve without help towards mastery: at most one per day. Returns true if this made it mastered. */
export function recordMastery(save, p, noHelp, day = today()) {
  const m = machineOf(p);
  if (!m || !noHelp) return false;
  save.mastery = save.mastery || {};
  const days = save.mastery[m] || [];
  if (days.includes(day) || days.length >= MASTER_DAYS) return false;
  save.mastery[m] = [...days, day];
  return save.mastery[m].length === MASTER_DAYS;
}
export const masteryLevel = (save, m) => Math.min(MASTER_DAYS, (save.mastery?.[m] || []).length);
export const mastered = (save, m) => masteryLevel(save, m) >= MASTER_DAYS;

const pick = (rnd, xs) => xs[Math.floor(rnd() * xs.length)];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/**
 * A lever with numbers: the plank has f pieces, the wooden block lies x pieces from the load.
 * The child pushes with s kg; the load weighs s × (f − x) : x, always a whole number up to 100 kg.
 */
export function leverVariant(rnd, n = 0) {
  const opts = [];
  for (const f of [10, 12]) for (let x = 1; x < f / 2; x++) {
    if ((f - x) % x) continue;
    const r = (f - x) / x;
    for (const s of [10, 15, 20]) if (s * r <= 100 && r >= 2) opts.push({ f, x, s, w: s * r });
  }
  const o = pick(rnd, opts);
  return {
    id: `pv-lever-${n}`,
    variant: true,
    story: Math.floor(rnd() * 4),
    stage: 3,
    kind: 'lever',
    load: 'rock',
    weight: o.w,
    strength: o.s,
    fields: o.f,
    calc: true,
    choices: range(1, o.f - 1),
    solution: o.x,
  };
}

/**
 * A ramp with numbers: the jetty is h m high, the board L m long, the child pushes s kg,
 * so the load weighs s × L : h. The sand between rocks and jetty is L m, so a longer board does not fit.
 */
export function rampVariant(rnd, n = 0) {
  const opts = [];
  for (const h of [1, 2]) for (const L of [2, 3, 4, 5, 6]) {
    if (L <= h || (L * 1) % h) continue;
    for (const s of [10, 15, 20]) {
      const w = (s * L) / h;
      if (w <= 100 && Number.isInteger(w) && L / h >= 2) opts.push({ h, L, s, w });
    }
  }
  const o = pick(rnd, opts);
  const lo = Math.max(o.h + 1, o.L - 2);
  const choices = range(lo, o.L + 2);
  // every longer board must stick out past the sand
  if (choices.some((c) => c > o.L && rampRun(c, o.h) <= o.L)) throw new Error('ramp variant: longer board fits');
  return {
    id: `pv-ramp-${n}`,
    variant: true,
    story: Math.floor(rnd() * 4),
    stage: 3,
    kind: 'ramp',
    load: 'barrel',
    weight: o.w,
    strength: o.s,
    height: o.h,
    space: o.L,
    calc: true,
    choices,
    solution: o.L,
  };
}

/** A crank on a well: axle radius 10 cm, the crank L cm long; the wall stands L + 5 cm away. */
export function wheelVariant(rnd, n = 0) {
  const opts = [];
  for (const L of [30, 40, 50]) for (const s of [10, 15, 20]) if ((s * L) / 10 <= 100) opts.push({ L, s, w: (s * L) / 10 });
  const o = pick(rnd, opts);
  return {
    id: `pv-wheel-${n}`, variant: true, story: Math.floor(rnd() * 4), stage: 3, kind: 'wheel', load: 'bucket',
    weight: o.w, strength: o.s, axle: 10, room: o.L + 5, calc: true,
    choices: [o.L - 20, o.L - 10, o.L, o.L + 10, o.L + 20], solution: o.L,
  };
}

/** Rope and pulleys: 1, 2 or 4 rope strands. The rope is just long enough for the right answer. */
export function pulleyVariant(rnd, n = 0) {
  const opts = [];
  for (const k of [2, 4]) for (const w of [40, 60, 80, 100]) for (const h of [2, 3]) {
    if (w % k) continue;
    opts.push({ k, w, s: w / k, h, rope: k * h + 2 });
  }
  const o = pick(rnd, opts);
  return {
    id: `pv-pulley-${n}`, variant: true, story: Math.floor(rnd() * 4), stage: 3, kind: 'pulley', load: 'sack',
    weight: o.w, strength: o.s, height: o.h, rope: o.rope, calc: true, choices: [1, 2, 4], solution: o.k,
  };
}

/** Gears for strength: an 8-tooth gear at the crank drives a big gear at the drum; take the smallest that is enough. */
export function kraftVariant(rnd, n = 0) {
  const opts = [];
  for (const b of [16, 24, 32, 40]) for (const s of [10, 15, 20]) if ((s * b) / 8 <= 100) opts.push({ b, s, w: (s * b) / 8 });
  const o = pick(rnd, opts);
  return {
    id: `pv-kraft-${n}`, variant: true, story: Math.floor(rnd() * 4), stage: 3, line: 'kraft', kind: 'geardiff', load: 'flour',
    weight: o.w, strength: o.s, calc: true,
    pairs: { 16: [8, 16], 24: [8, 24], 32: [8, 32], 40: [8, 40] }, choices: [16, 24, 32, 40], solution: o.b,
  };
}

/** Gears for speed: a 24-tooth gear at the crank, the drum must turn exactly v times per crank turn. */
export function tempoVariant(rnd, n = 0) {
  const b = pick(rnd, [6, 8, 12]);
  return {
    id: `pv-tempo-${n}`, variant: true, story: Math.floor(rnd() * 4), stage: 3, line: 'tempo', kind: 'geardiff', load: 'flour',
    weight: 3, strength: 12, speed: 24 / b, calc: true,
    pairs: { 6: [24, 6], 8: [24, 8], 12: [24, 12], 24: [24, 24] }, choices: [6, 8, 12, 24], solution: b,
  };
}

const story = (rnd) => Math.floor(rnd() * 4);
const sorted = (xs) => [...new Set(xs)].sort((a, b) => a - b);

/** Steam piston: the steam presses pr kg on every cm². Take the smallest piston that lifts the hammer. */
export const AREAS = [20, 30, 40, 50, 60, 80, 100, 120];
export function pistonVariant(rnd, n = 0) {
  const opts = [];
  for (let i = 1; i < AREAS.length - 1; i++) for (const pr of [4, 5, 6, 8]) {
    const w = AREAS[i] * pr;
    if (w <= 600) opts.push({ i, pr, w });
  }
  const o = pick(rnd, opts);
  const lo = Math.max(0, Math.min(o.i - 2 + Math.floor(rnd() * 2), AREAS.length - 4));
  const choices = AREAS.slice(lo, lo + 4);
  return {
    id: `pv-piston-${n}`, variant: true, story: story(rnd), stage: 3, kind: 'piston', load: 'hammer', calc: true,
    weight: o.w, pressure: o.pr, choices, solution: AREAS[o.i],
    combos: Object.fromEntries(choices.map((a) => [a, [a, o.pr]])),
  };
}

/** Crank drive: the piston travels `stroke` cm, so the pin sits stroke : 2 from the middle. */
export function crankVariant(rnd, n = 0) {
  const stroke = pick(rnd, [40, 50, 60, 70, 80, 90]);
  const r = stroke / 2;
  const choices = sorted([r - 10, r, r + 10, stroke]);
  return {
    id: `pv-crank-${n}`, variant: true, story: story(rnd), stage: 3, kind: 'crank', load: 'saw', calc: true, stroke,
    choices, solution: r, combos: Object.fromEntries(choices.map((c) => [c, [c, true]])),
  };
}

/** Four-stroke engine: one ignition every 2 crank turns. */
export function ottoVariant(rnd, n = 0) {
  const turns = pick(rnd, [4, 6, 8, 12, 14, 16, 20]);
  const k = turns / 2;
  return {
    id: `pv-otto-${n}`, variant: true, story: story(rnd), stage: 3, kind: 'otto', load: 'engine', calc: true, turns,
    choices: sorted([k - 1, k, k + 1, turns]), solution: k,
  };
}

/** Differential: the cage turns as often as the average of both wheels, so outer = 2 × cage − inner. */
export function differVariant(rnd, n = 0) {
  const cage = pick(rnd, [6, 8, 10, 12, 15]);
  const inner = cage - pick(rnd, [1, 2, 3, 4]);
  const outer = 2 * cage - inner;
  return {
    id: `pv-differ-${n}`, variant: true, story: story(rnd), stage: 3, kind: 'differ', load: 'car', calc: true, cage, inner,
    choices: sorted([inner, cage, outer, outer + 2]), solution: outer,
  };
}

/** Recoil on a skateboard: sack × speed = you × your speed. Always a whole answer. */
export function recoilVariant(rnd, n = 0) {
  const opts = [];
  for (const mass of [30, 40, 50, 60]) for (const sack of [5, 6, 8, 10, 12]) for (const u of [1, 2, 3]) {
    const v = (u * mass) / sack;
    if (Number.isInteger(v) && v <= 12 && v > u + 1) opts.push({ mass, sack, u, v });
  }
  const o = pick(rnd, opts);
  return {
    id: `pv-recoil-${n}`, variant: true, story: story(rnd), stage: 3, kind: 'recoil', mode: 'skate', load: 'rocket', calc: true,
    mass: o.mass, sack: o.sack, v: o.v, choices: sorted([o.u - 1, o.u, o.u + 1, o.v].filter((x) => x >= 1)), solution: o.u,
  };
}

/** Rocket: for every kg of fuel it needs `ratio` kg of oxygen. */
export function jetVariant(rnd, n = 0) {
  const fuel = pick(rnd, [10, 15, 20, 25, 30, 40]);
  const ratio = pick(rnd, [2, 3]);
  const o = fuel * ratio;
  return {
    id: `pv-jet-${n}`, variant: true, story: story(rnd), stage: 3, kind: 'jet', mode: 'fly', load: 'rocket', calc: true, fuel, ratio,
    choices: sorted([fuel, o, o + fuel, 2 * o]), solution: o,
  };
}

export const VARIANTS = { lever: leverVariant, ramp: rampVariant, wheel: wheelVariant, pulley: pulleyVariant, kraft: kraftVariant, tempo: tempoVariant,
  piston: pistonVariant, crank: crankVariant, otto: ottoVariant, differ: differVariant, recoil: recoilVariant, jet: jetVariant };
const lineOf = (p) => p.line || p.kind;

/**
 * The machines the Werkstatt can practise: those whose number step the child has solved.
 */
export const CALC_OF = { lever: 'c1', ramp: 'c2', wheel: 'c3', pulley: 'c4', kraft: 'c5', tempo: 'c6',
  piston: 'c17', crank: 'c18', otto: 'c19', differ: 'c20', recoil: 'c21', jet: 'c22' };
export function practiceMachines(solvedIds) {
  return Object.keys(CALC_OF).filter((m) => solvedIds.includes(CALC_OF[m]));
}

/**
 * A round of `size` tasks. Machines not yet mastered come more often, and so do machines not
 * practised for a long time (spaced repetition). The same machine never twice in a row if avoidable.
 */
export function practiceRound(save, rnd, size = 3, day = today()) {
  const ms = practiceMachines(save.solved || []);
  if (!ms.length) return [];
  const last = (m) => (save.mastery?.[m] || []).slice(-1)[0];
  const weight = (m) => (mastered(save, m) ? 1 : 3) + (last(m) !== day ? 2 : 0);
  const bag = ms.flatMap((m) => Array(weight(m)).fill(m));
  const round = [];
  for (let i = 0; i < size; i++) {
    let m = pick(rnd, bag);
    if (round.length && ms.length > 1) for (let k = 0; k < 12 && m === lineOf(round[round.length - 1]); k++) m = pick(rnd, bag);
    round.push(VARIANTS[m](rnd, i));
  }
  return round;
}
