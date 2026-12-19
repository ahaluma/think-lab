// Lab trays, predictions and puzzles for the machines that take items
// (Farbmaschine, Türsteher-Frosch, Maschinen-Kette).
import { outKey, separable, consistent } from '../core/hypotheses.js';

/**
 * A random sample that holds every colour and every shape at least once (when the pool has them),
 * so a careful child can always find out what happens to each.
 */
export function coveringSample(rng, pool, size) {
  const shapes = rng.shuffle([0, 1, 2, 3]);
  const z = pool.some((x) => x.z === 1) ? 1 : 0;
  const base = [0, 1, 2, 3].map((c) => pool.find((x) => x.c === c && x.s === shapes[c] && (x.z === z || rng.chance(0.5)))).filter(Boolean);
  const rest = rng.sample(pool.filter((x) => !base.includes(x)), Math.max(0, size - base.length));
  return rng.shuffle([...base, ...rest]);
}

/** A tray of inputs that is enough to find the rule, plus a demo the machine plays first. */
export function itemLab(rule, spec, level, rng, { pool, size, accept = () => true, interesting }) {
  const hyps = rule.hypotheses(level);
  const domain = rule.domain(level);
  for (let i = 0; i < 400; i++) {
    const inputs = i % 2 ? rng.sample(pool, size) : coveringSample(rng, pool, size);
    if (!accept(inputs)) continue;
    if (!separable(rule, spec, hyps, inputs, domain)) continue;
    const demos = inputs.filter((x) => interesting(x));
    if (!demos.length) continue;
    return { inputs, demo: rng.pick(demos) };
  }
  throw new Error(`no lab for ${rule.id}`);
}

/** Predict: a new input and up to three possible outputs, one of them right. */
export function itemPredict(rule, spec, level, tests, rng, pool) {
  const hyps = rule.hypotheses(level);
  const tested = new Set(tests.map((t) => outKey(t.input)));
  const fresh = pool.filter((x) => !tested.has(outKey(x)));
  // Wrong answers come first from rules that fit the demo, then from any rule.
  const left = [...consistent(rule, hyps, tests.slice(0, 1)), ...rng.shuffle(hyps)];
  for (let i = 0; i < 200; i++) {
    const input = rng.pick(fresh.length ? fresh : pool);
    const right = rule.apply(spec, input);
    const outs = new Map([[outKey(right), right]]);
    for (const h of left) {
      if (outs.size >= 3) break;
      const y = rule.apply(h, input);
      if (!outs.has(outKey(y))) outs.set(outKey(y), y);
    }
    if (outs.size < 2) continue;
    return { input, options: rng.shuffle([...outs.values()]), answer: outKey(right) };
  }
  return null;
}
