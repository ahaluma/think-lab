// Practice until mastered: new variants of a machine (other weights, lengths and stories),
// a mixed practice round (the Werkstatt), and mastery counted over different days.
import { rampRun } from '../sim/simple.js';

export const MASTER_DAYS = 3; // solved without help on this many different days = mastered

/** Which machine line a puzzle trains, or null (final tasks train the choice, not one machine). */
export const machineOf = (p) => (p.kind === 'choose' ? null : p.line || p.kind);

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

export const VARIANTS = { lever: leverVariant, ramp: rampVariant, wheel: wheelVariant, pulley: pulleyVariant, kraft: kraftVariant, tempo: tempoVariant };
const lineOf = (p) => p.line || p.kind;

/**
 * The machines the Werkstatt can practise: those whose number step the child has solved.
 */
export const CALC_OF = { lever: 'c1', ramp: 'c2', wheel: 'c3', pulley: 'c4', kraft: 'c5', tempo: 'c6' };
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
