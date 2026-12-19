import { describe, it, expect } from 'vitest';
import { makeRng } from '../src/core/random.js';
import { RULES } from '../src/rules/index.js';
import { outKey, bestExperiment, separable } from '../src/core/hypotheses.js';
import {
  createInquiry, observe, runTest, canPlan, isIdentified, startPlan, pickCard, checkPlan,
  newPredict, answerPredict, tryApply, skipToApply, hint,
} from '../src/core/inquiry.js';

const CASES = [
  ['property', 1], ['property', 2], ['gate', 1], ['gate', 2], ['gate', 3],
  ['gears', 1], ['gears', 2], ['gears', 3], ['chain', 1],
];
const SEEDS = Array.from({ length: 12 }, (_, i) => 1000 + i * 37);

/** Every possible answer to a station's puzzle. */
function answers(rule, st) {
  if (rule.id === 'gears') return rule.allAnswers(st.puzzle);
  return st.puzzle.candidates;
}

/** A careful researcher: tests what tells most, writes the right blueprint, predicts right, solves. */
function playWell(rule, st, rng) {
  observe(rule, st);
  while (!isIdentified(rule, st)) {
    const x = bestExperiment(rule, rule.hypotheses(st.level), st.tests, st.lab.inputs);
    expect(x, 'lab must be able to identify the rule').not.toBeNull();
    runTest(rule, st, x);
  }
  while (!canPlan(st)) runTest(rule, st, st.lab.inputs[st.tests.length % st.lab.inputs.length]);
  const cards = startPlan(rule, st, rng);
  for (const [part, list] of Object.entries(cards)) {
    const right = list.find((c) => c.key === rule.partKey(rule.partOf(st.spec, part)));
    expect(right).toBeDefined();
    pickCard(st, part, right.key);
  }
  expect(checkPlan(rule, st).ok).toBe(true);
  while (st.phase === 'predict') {
    const task = newPredict(rule, st, rng);
    expect(task.options.map(outKey)).toContain(task.answer);
    answerPredict(rule, st, task.answer);
  }
  expect(st.phase).toBe('apply');
  const good = answers(rule, st).find((a) => rule.check(st.spec, st.puzzle, a).ok);
  expect(good, 'puzzle must have a solution').toBeDefined();
  expect(tryApply(rule, st, good).ok).toBe(true);
  expect(st.phase).toBe('done');
}

describe.each(CASES)('%s level %i', (id, level) => {
  const rule = RULES[id];

  it('builds a lab that can identify the rule', () => {
    for (const seed of SEEDS) {
      const rng = makeRng(seed);
      const st = createInquiry(rule, level, rng);
      expect(separable(rule, st.spec, rule.hypotheses(level), st.lab.inputs, rule.domain(level))).toBe(true);
    }
  });

  it('can be played through by a careful researcher', () => {
    for (const seed of SEEDS) {
      const rng = makeRng(seed);
      playWell(rule, createInquiry(rule, level, rng), rng);
    }
  });

  it('has a puzzle with exactly one right item, or at least one right gear setup', () => {
    for (const seed of SEEDS) {
      const rng = makeRng(seed);
      const st = createInquiry(rule, level, rng);
      const ok = answers(rule, st).filter((a) => rule.check(st.spec, st.puzzle, a).ok);
      if (id === 'gears') expect(ok.length).toBeGreaterThan(0);
      else expect(ok.length).toBe(1);
    }
  });

  it('answers a wrong blueprint card with a test that disproves it, or one that would', () => {
    for (const seed of SEEDS) {
      const rng = makeRng(seed);
      const st = createInquiry(rule, level, rng);
      observe(rule, st);
      runTest(rule, st, st.lab.inputs[0]);
      runTest(rule, st, st.lab.inputs[1]);
      const cards = startPlan(rule, st, rng);
      const [part, list] = Object.entries(cards)[0];
      const wrong = list.find((c) => c.key !== rule.partKey(rule.partOf(st.spec, part)));
      if (!wrong) continue;
      for (const p of rule.parts(level)) pickCard(st, p.id, rule.partKey(rule.partOf(st.spec, p.id)));
      pickCard(st, part, wrong.key);
      const res = checkPlan(rule, st);
      expect(res.ok).toBe(false);
      expect(res.wrong[0].counter || res.wrong[0].suggest).toBeTruthy();
      expect(st.phase).toBe('plan');
    }
  });
});

describe('the research loop', () => {
  it('lets the child skip straight to the puzzle', () => {
    const rng = makeRng(7);
    const st = createInquiry(RULES.property, 1, rng);
    observe(RULES.property, st);
    skipToApply(st);
    expect(st.phase).toBe('apply');
    expect(st.skipped).toBe(true);
  });

  it('opens the blueprint only after two own tests', () => {
    const rng = makeRng(8);
    const rule = RULES.gate;
    const st = createInquiry(rule, 1, rng);
    observe(rule, st);
    expect(canPlan(st)).toBe(false);
    runTest(rule, st, st.lab.inputs[0]);
    expect(canPlan(st)).toBe(false);
    runTest(rule, st, st.lab.inputs[1]);
    expect(canPlan(st)).toBe(true);
  });

  it('has the robot claim the right prediction only some of the time', () => {
    const rule = RULES.property;
    let right = 0;
    for (let seed = 0; seed < 200; seed++) {
      const rng = makeRng(seed);
      const st = createInquiry(rule, 1, rng);
      observe(rule, st);
      const task = newPredict(rule, st, rng);
      if (st.predict.claim === task.answer) right++;
    }
    expect(right).toBeGreaterThan(70);
    expect(right).toBeLessThan(150);
  });

  it('points the hint at an informative test', () => {
    const rng = makeRng(9);
    const rule = RULES.property;
    const st = createInquiry(rule, 2, rng);
    observe(rule, st);
    const h = hint(rule, st);
    expect(h.highlight).toBeDefined();
  });
});
