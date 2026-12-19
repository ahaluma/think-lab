// The simplest machines: the lever and the ramp. No moving parts to build, one choice to make.
// All lengths in metres, all weights in kg. A child pushes with `strength` kg at most.

/**
 * Lever: a plank of `fields` equal fields. The load sits on the left end, the child pushes on
 * the right end. The fulcrum stone goes under the plank at slot p (1 .. fields-1, counted from
 * the load). Load arm = p fields, your arm = fields - p fields.
 */
export function leverForce(p, slot) {
  const mine = p.fields - slot;
  return (p.weight * slot) / mine;
}

/**
 * Ramp: a board from the sand up to a step `height` high. There is only `space` metres of sand
 * in front of the step. A board of length L needs sqrt(L² - h²) metres of sand and makes the
 * push weight × h / L.
 */
export function rampRun(L, h) {
  return Math.sqrt(L * L - h * h);
}
export function rampForce(p, L) {
  return (p.weight * p.height) / L;
}

/** What happens when the child tries `choice`: { ok, why, force, ... }. why: none | heavy | nofit */
export function tryIt(p, choice) {
  if (choice == null) return { ok: false, why: 'none', force: 0 };
  if (p.kind === 'lever') {
    const force = leverForce(p, choice);
    const ratio = (p.fields - choice) / choice;
    if (force > p.strength + 1e-9) return { ok: false, why: 'heavy', force, ratio };
    return { ok: true, why: null, force, ratio };
  }
  const run = rampRun(choice, p.height);
  const force = rampForce(p, choice);
  if (run > p.space + 1e-9) return { ok: false, why: 'nofit', force, run };
  if (force > p.strength + 1e-9) return { ok: false, why: 'heavy', force, run };
  return { ok: true, why: null, force, run };
}

/** The prediction that matches an outcome. */
export const outcomeKey = (out) => (out.ok ? 'moves' : out.why);

/** Choices that work (for tests and the help ladder). */
export function solutions(p) {
  return p.choices.filter((c) => tryIt(p, c).ok);
}
