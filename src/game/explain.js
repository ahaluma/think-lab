// After a workbench puzzle: explain the method behind the solution with the real numbers.
// Each step of the solution is a pair "driver -> driven" (two gears that grip, or two pulleys on
// one belt). The ratio of a step is size(driven) / size(driver): gears by their teeth, pulleys by
// their size. Small drives big: force × ratio, speed ÷ ratio. Big drives small: the other way.
import { GEAR_R, PULLEY_R } from '../sim/bench.js';

const teeth = (k) => GEAR_R[k] * 8;

/** The steps of the reference solution, from the crank to the drum. */
export function explainSteps(p) {
  const s = p.solution;
  const gearAt = Object.fromEntries((s.gears || []).map(([i, k]) => [i, k]));
  const pulleyAt = Object.fromEntries((s.pulleys || []).map(([i, k]) => [i, k]));
  const steps = [];
  let at = p.axles.findIndex((a) => a.kind === 'crank');
  const drum = p.axles.findIndex((a) => a.kind === 'drum');
  const seen = new Set([at]);
  while (at !== drum && steps.length < 6) {
    const belt = (s.belts || []).find(([a, b]) => (a === at && !seen.has(b)) || (b === at && !seen.has(a)));
    if (belt && pulleyAt[at]) {
      const to = belt[0] === at ? belt[1] : belt[0];
      steps.push({ kind: 'belt', from: pulleyAt[at], to: pulleyAt[to], a: PULLEY_R[pulleyAt[at]], b: PULLEY_R[pulleyAt[to]] });
      seen.add(to);
      at = to;
      continue;
    }
    const next = Object.keys(gearAt).map(Number).find((j) => j !== at && !seen.has(j) && gearAt[at]);
    if (next === undefined) break;
    steps.push({ kind: 'gear', from: gearAt[at], to: gearAt[next], a: teeth(gearAt[at]), b: teeth(gearAt[next]) });
    seen.add(next);
    at = next;
  }
  return steps;
}

/** { mode: 'force' | 'speed', steps, k (overall ratio, ≥ 1), strength, force } */
export function explain(p) {
  const steps = explainSteps(p).map((st) => ({ ...st, k: st.b >= st.a ? st.b / st.a : st.a / st.b, up: st.b >= st.a }));
  const mode = p.needRate ? 'speed' : 'force';
  const k = steps.reduce((m, st) => m * st.k, 1);
  return { mode, steps, k, strength: p.strength, force: p.strength * k, weight: p.weight };
}
