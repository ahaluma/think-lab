// The research loop at one station: observe → test → plan → predict → apply.
// Only apply is required: a child who already sees the rule may go straight to the puzzle.
// Pure logic: state is a plain object, every step takes the rule and (where needed) an rng.
import { consistent, identified, bestExperiment, counterExample, equivalent, outKey } from './hypotheses.js';

export const PHASES = [
  { id: 'observe', label: 'Beobachten' },
  { id: 'test', label: 'Testen' },
  { id: 'plan', label: 'Regel' },
  { id: 'predict', label: 'Vorhersage' },
  { id: 'apply', label: 'Rätsel' },
];
export const MIN_OWN_TESTS = 2;

export function createInquiry(rule, level, rng, spec = rule.generate(level, rng)) {
  return {
    ruleId: rule.id,
    level,
    spec,
    lab: rule.lab(spec, level, rng),
    puzzle: rule.makeApply(spec, level, rng),
    phase: 'observe',
    tests: [],
    identifiedAt: null,
    plan: { cards: null, picks: {}, wrong: 0 },
    predict: { task: null, claim: null, right: 0, wrong: 0, need: level >= 2 ? 2 : 1 },
    apply: { attempts: 0 },
    hints: 0,
    skipped: false,
  };
}

const hypsOf = (rule, st) => rule.hypotheses(st.level);
const domainOf = (rule, st) => rule.domain(st.level);

export const ownTests = (st) => st.tests.filter((t) => !t.demo).length;
export const canPlan = (st) => st.phase === 'test' && ownTests(st) >= MIN_OWN_TESTS;
export const isIdentified = (rule, st) => identified(rule, st.spec, hypsOf(rule, st), st.tests, domainOf(rule, st));
export const rulesLeft = (rule, st) => consistent(rule, hypsOf(rule, st), st.tests).length;

/** The machine plays once by itself. */
export function observe(rule, st) {
  const input = st.lab.demo;
  st.tests.push({ input, output: rule.apply(st.spec, input), demo: true });
  st.phase = 'test';
  return st.tests.at(-1);
}

/** The child puts something in. Returns the result and how many rules it ruled out. */
export function runTest(rule, st, input) {
  const before = rulesLeft(rule, st);
  const test = { input, output: rule.apply(st.spec, input) };
  st.tests.push(test);
  const after = rulesLeft(rule, st);
  if (st.identifiedAt === null && isIdentified(rule, st)) st.identifiedAt = ownTests(st);
  return { test, ruledOut: before - after, repeated: st.tests.slice(0, -1).some((t) => outKey(t.input) === outKey(input)) };
}

/** Open the blueprint: per part the right card and two plausible wrong ones. */
export function startPlan(rule, st, rng) {
  const cards = {};
  for (const part of rule.parts(st.level)) {
    const right = rule.partOf(st.spec, part.id);
    const rightKey = rule.partKey(right);
    const domain = domainOf(rule, st);
    const others = rule
      .partOptions(st.level, part.id)
      .filter((v) => rule.partKey(v) !== rightKey)
      .filter((v) => !equivalent(rule, rule.withPart(st.spec, part.id, v), st.spec, domain));
    const demo = st.tests.filter((t) => t.demo);
    const plausible = consistent(rule, others.map((v) => rule.withPart(st.spec, part.id, v)), demo).map((h) => rule.partOf(h, part.id));
    const pool = plausible.length >= 2 ? plausible : others;
    const lures = rng.sample(pool, Math.min(2, pool.length));
    cards[part.id] = rng.shuffle([right, ...lures]).map((v) => ({ key: rule.partKey(v), value: v, text: rule.partText(part.id, v) }));
  }
  st.plan.cards = cards;
  st.plan.picks = {};
  st.phase = 'plan';
  return cards;
}

export function pickCard(st, part, key) {
  st.plan.picks[part] = key;
}

/**
 * Check the blueprint. A wrong card comes back with the child's own test that contradicts it,
 * or, when no test does, with the input that would show the difference.
 */
export function checkPlan(rule, st) {
  const parts = rule.parts(st.level);
  if (parts.some((p) => !st.plan.picks[p.id])) return { ok: false, incomplete: true };
  const domain = domainOf(rule, st);
  const wrong = [];
  for (const p of parts) {
    const card = st.plan.cards[p.id].find((c) => c.key === st.plan.picks[p.id]);
    const hyp = rule.withPart(st.spec, p.id, card.value);
    if (equivalent(rule, hyp, st.spec, domain)) continue;
    const counter = counterExample(rule, hyp, st.tests);
    const suggest = counter ? null : domain.find((x) => outKey(rule.apply(hyp, x)) !== outKey(rule.apply(st.spec, x)));
    wrong.push({ part: p.id, counter, suggest });
  }
  if (wrong.length) {
    st.plan.wrong++;
    return { ok: false, wrong };
  }
  st.phase = 'predict';
  return { ok: true };
}

/** A new prediction; the robot claims an answer and is right about half the time. */
export function newPredict(rule, st, rng) {
  const task = rule.predict(st.spec, st.level, st.tests, rng);
  st.predict.task = task;
  const wrongOptions = task.options.filter((o) => outKey(o) !== task.answer);
  st.predict.claim = rng.chance(0.5) || !wrongOptions.length ? task.answer : outKey(rng.pick(wrongOptions));
  return task;
}

export function answerPredict(rule, st, key) {
  const task = st.predict.task;
  const ok = key === task.answer;
  if (ok) st.predict.right++;
  else st.predict.wrong++;
  // What the machine did is evidence too.
  st.tests.push({ input: task.input, output: rule.apply(st.spec, task.input), predicted: true });
  const robotRight = st.predict.claim === task.answer;
  if (st.predict.right >= st.predict.need) st.phase = 'apply';
  return { ok, robotRight, agreedWithRobot: key === st.predict.claim, done: st.phase === 'apply' };
}

/** Back from the blueprint to the lab, to test some more. */
export function backToTest(st) {
  if (st.phase === 'plan') st.phase = 'test';
}

export function skipToApply(st) {
  if (st.phase === 'test' || st.phase === 'plan' || st.phase === 'predict') {
    st.skipped = st.phase === 'test' || st.phase === 'plan';
    st.phase = 'apply';
  }
}

export function tryApply(rule, st, answer) {
  st.apply.attempts++;
  const res = rule.check(st.spec, st.puzzle, answer);
  if (res.ok) st.phase = 'done';
  return res;
}

/** The robot's help, one step at a time: a question first, then where to look. */
export function hint(rule, st) {
  st.hints++;
  if (st.phase === 'test' || st.phase === 'observe') {
    const x = bestExperiment(rule, hypsOf(rule, st), st.tests, st.lab.inputs);
    if (!x) return { text: 'Deine Versuche verraten schon alles. Trau dich an den Bauplan!' };
    return { text: st.hints % 2 ? rule.hint(st.spec) : 'Probier mal das hier. Das verrät dir am meisten.', highlight: x };
  }
  if (st.phase === 'plan') return { text: 'Lege jede Karte neben deine Versuche im Forscherbuch. Passt sie zu allen?' };
  if (st.phase === 'predict') return { text: 'Was hat die Maschine bei ähnlichen Versuchen gemacht? Schau ins Forscherbuch.' };
  if (st.phase === 'apply') {
    if (st.puzzle.middle) return { text: 'Denk rückwärts: Was muss aus Maschine 1 herauskommen, damit Maschine 2 das Ziel macht?', middle: st.puzzle.middle };
    if (rule.id === 'gears') return { text: 'Geh Rad für Rad vor: Wie dreht das erste? Und dann das nächste?' };
    if (rule.id === 'gate') return { text: 'Prüf jedes Ding mit der Regel des Froschs, eins nach dem anderen.' };
    return { text: 'Denk rückwärts: Was macht die Maschine, und was muss also hinein?' };
  }
  return { text: '' };
}

/** What goes into the learner record when the station is done. */
export function summary(st) {
  return {
    rule: st.ruleId,
    level: st.level,
    ownTests: ownTests(st),
    identifiedAt: st.identifiedAt,
    planWrong: st.plan.wrong,
    predictRight: st.predict.right,
    predictWrong: st.predict.wrong,
    applyAttempts: st.apply.attempts,
    hints: st.hints,
    skipped: st.skipped,
  };
}
