// The help ladder at the workbench. The child tries alone first; the game never ends a puzzle.
//   tries 1 and 2  no help, the game only shows what happened
//   try 3          (level 1) a general tip from Rix
//   try 4          (level 2) a pointed hint: the axles with a wrong or missing part light up
//   try 5          (level 3) the solution, step by step: an outline shows where the next part
//                  goes, the child puts it there, then the next outline appears
// The "?" button climbs one level sooner.
export const MAX_HELP = 3;

/** Help level from failed cranks alone. */
export function autoLevel(fails) {
  return Math.max(0, Math.min(MAX_HELP, fails - 1));
}

export function helpLevel(g) {
  return Math.max(autoLevel(g.fails || 0), g.asked || 0);
}

/** "?" pressed: one level more than what is shown now. */
export function askHelp(g) {
  g.asked = Math.min(MAX_HELP, helpLevel(g) + 1);
  return g.asked;
}

/** Parts of the solution as { i, part } in the order they should be placed. */
export function solutionParts(p) {
  const s = p.solution;
  return [...(s.gears || []), ...(s.pulleys || [])].map(([i, part]) => ({ i, part }));
}

const isGearPart = (part) => part.startsWith('g');
const sitsThere = (a, part) => (isGearPart(part) ? a.gear === part : a.pulley === part);

/** Axles whose gear or pulley is not the one of the solution (wrong, missing or extra). */
export function wrongAxles(g) {
  const want = solutionParts(g.puzzle);
  const out = new Set();
  g.bench.axles.forEach((a, i) => {
    const wg = want.find((w) => w.i === i && isGearPart(w.part));
    const wp = want.find((w) => w.i === i && !isGearPart(w.part));
    if (!a.fixedGear && (a.gear || null) !== (wg?.part || null)) out.add(i);
    if (!a.fixedPulley && (a.pulley || null) !== (wp?.part || null)) out.add(i);
  });
  return [...out];
}

/** The next solution step that is not on the bench yet: a part { i, part }, a belt, or null. */
export function nextStep(g) {
  for (const w of solutionParts(g.puzzle)) {
    const a = g.bench.axles[w.i];
    if (!sitsThere(a, w.part)) {
      const blocked = isGearPart(w.part) ? !!a.gear : !!a.pulley;
      return { kind: blocked ? 'clear' : 'part', ...w };
    }
  }
  for (const [x, y] of g.puzzle.solution.belts || []) {
    if (!g.bench.belts.some((b) => (b.a === x && b.b === y) || (b.a === y && b.b === x))) return { kind: 'belt', a: x, b: y };
  }
  return null;
}

/** What to draw for the current level. */
export function helpMarks(g) {
  const lv = helpLevel(g);
  if (lv === 2) return { wrong: wrongAxles(g) };
  if (lv >= 3) {
    const s = nextStep(g);
    if (!s) return {};
    if (s.kind === 'part') return { ghost: [{ i: s.i, part: s.part }] };
    if (s.kind === 'clear') return { wrong: [s.i] };
    return { wrong: [s.a, s.b] };
  }
  return {};
}
