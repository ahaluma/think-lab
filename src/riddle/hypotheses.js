// Tracks which rules still fit what the child has seen. Taken from the Think Lab
// rule tracker (G.H, consistentSet, isSolved, suggestExperiment) and made generic.
export const outKey = (y) => JSON.stringify(y);

/** Hypotheses that give the same output as every recorded test. */
export function consistent(rule, hyps, tests) {
  return hyps.filter((h) => tests.every((t) => outKey(rule.apply(h, t.input)) === outKey(t.output)));
}

/** Two specs are the same rule if they agree on every input of the domain. */
export function equivalent(rule, a, b, domain) {
  return domain.every((x) => outKey(rule.apply(a, x)) === outKey(rule.apply(b, x)));
}

/** True when the tests leave no rule that behaves differently from the real one. */
export function identified(rule, spec, hyps, tests, domain) {
  return consistent(rule, hyps, tests).every((h) => equivalent(rule, h, spec, domain));
}

/** True when the inputs are enough to tell the real rule apart from every other hypothesis. */
export function separable(rule, spec, hyps, inputs, domain) {
  const want = inputs.map((x) => outKey(rule.apply(spec, x)));
  return hyps.every(
    (h) => equivalent(rule, h, spec, domain) || inputs.some((x, i) => outKey(rule.apply(h, x)) !== want[i]),
  );
}

/**
 * The input that tells the most: the one whose worst outcome leaves the fewest rules standing.
 * Inputs already tested are skipped. Returns null when nothing is left to learn.
 */
export function bestExperiment(rule, hyps, tests, candidates) {
  const left = consistent(rule, hyps, tests);
  const tested = new Set(tests.map((t) => outKey(t.input)));
  let best = null;
  let bestScore = Infinity;
  for (const x of candidates) {
    if (tested.has(outKey(x))) continue;
    const buckets = new Map();
    for (const h of left) {
      const k = outKey(rule.apply(h, x));
      buckets.set(k, (buckets.get(k) || 0) + 1);
    }
    if (buckets.size < 2) continue;
    const worst = Math.max(...buckets.values());
    if (worst < bestScore) {
      bestScore = worst;
      best = x;
    }
  }
  return best;
}

/** A recorded test that the hypothesis gets wrong, or null. */
export function counterExample(rule, hyp, tests) {
  return tests.find((t) => outKey(rule.apply(hyp, t.input)) !== outKey(t.output)) || null;
}
