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

export const VARIANTS = { lever: leverVariant, ramp: rampVariant };

/**
 * The machines the Werkstatt can practise: those whose number step the child has solved.
 * `calcOf` maps a machine to the id of its number station.
 */
export const CALC_OF = { lever: 'c1', ramp: 'c2' };
export function practiceMachines(solvedIds) {
  return Object.keys(CALC_OF).filter((m) => solvedIds.includes(CALC_OF[m]));
}

/** A round of `size` tasks, machines not yet mastered first, never the same machine twice in a row if avoidable. */
export function practiceRound(save, rnd, size = 3) {
  const ms = practiceMachines(save.solved || []);
  if (!ms.length) return [];
  const weight = (m) => (mastered(save, m) ? 1 : 3);
  const bag = ms.flatMap((m) => Array(weight(m)).fill(m));
  const round = [];
  for (let i = 0; i < size; i++) {
    let m = pick(rnd, bag);
    if (round.length && ms.length > 1) for (let k = 0; k < 8 && m === round[round.length - 1].kind; k++) m = pick(rnd, bag);
    round.push(VARIANTS[m](rnd, i));
  }
  return round;
}
