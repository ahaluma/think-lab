import { describe, it, expect } from 'vitest';
import { WERKBANK } from '../src/data/werkbank.js';
import { benchFromPuzzle, simulate, outcome, gearContacts } from '../src/sim/bench.js';
import { fracText } from '../src/sim/fraction.js';

const apply = (p, s) => {
  const b = benchFromPuzzle(p);
  for (const [i, k] of s.gears || []) b.axles[i].gear = k;
  for (const [i, k] of s.pulleys || []) b.axles[i].pulley = k;
  for (const [a, c] of s.belts || []) b.belts.push({ a, b: c });
  return b;
};

describe('bench physics', () => {
  it('a small gear driving a large one turns slower and pulls harder', () => {
    const p = WERKBANK[0];
    const res = simulate(apply(p, { gears: [[0, 'gs'], [1, 'gl']] }));
    expect(fracText(res.drum)).toBe('1/3');
    expect(Math.sign(res.drum.n)).toBe(-1);
    expect(outcome(p, res).force).toBeCloseTo(36);
  });
  it('gears that do not fit the gap bump into each other or do not touch', () => {
    const p = WERKBANK[0];
    expect(gearContacts(apply(p, { gears: [[0, 'gl'], [1, 'gm']] }))[0].kind).toBe('bump');
    expect(gearContacts(apply(p, { gears: [[0, 'gs'], [1, 'gm']] }))).toEqual([]);
  });
  it('a belt keeps the direction and changes speed by the pulley sizes', () => {
    const p = WERKBANK[2];
    const res = simulate(apply(p, { pulleys: [[0, 'ps'], [1, 'pl']], belts: [[0, 1]] }));
    expect(fracText(res.drum)).toBe('1/3');
    expect(Math.sign(res.drum.n)).toBe(1);
  });
  it('two reductions multiply', () => {
    const p = WERKBANK[3];
    const res = simulate(apply(p, p.solution));
    expect(fracText(res.drum)).toBe('1/9');
  });
});

describe.each(WERKBANK)('puzzle $id', (p) => {
  it('does nothing at the start', () => {
    expect(outcome(p, simulate(benchFromPuzzle(p))).ok).toBe(false);
  });
  it('is solved by its reference solution with the parts in the crate', () => {
    const used = {};
    for (const [, k] of [...(p.solution.gears || []), ...(p.solution.pulleys || [])]) used[k] = (used[k] || 0) + 1;
    used.belt = (p.solution.belts || []).length;
    for (const [k, n] of Object.entries(used)) if (n) expect(p.crate[k] || 0).toBeGreaterThanOrEqual(n);
    expect(outcome(p, simulate(apply(p, p.solution))).ok).toBe(true);
  });
  it('fails with medium gears everywhere (the obvious guess)', () => {
    const b = benchFromPuzzle(p);
    if (!p.crate.gm || p.crate.gm < 2) return;
    b.axles[0].gear = 'gm';
    b.axles[1].gear = 'gm';
    expect(outcome(p, simulate(b)).ok).toBe(false);
  });
});

import { startBench, put, takeOff, belt, inventory, undo, crank, predictionKey } from '../src/game/benchgame.js';

describe('bench game', () => {
  it('places, takes off and undoes parts using the crate', () => {
    const g = startBench(WERKBANK[0]);
    expect(put(g, 0, 'gs').ok).toBe(true);
    expect(put(g, 0, 'gm').why).toBe('taken');
    expect(put(g, 1, 'gs').why).toBe('empty');
    expect(inventory(g).gs).toBe(0);
    takeOff(g, 0);
    expect(inventory(g).gs).toBe(1);
    undo(g);
    expect(g.bench.axles[0].gear).toBe('gs');
  });
  it('needs pulleys on both axles for a belt', () => {
    const g = startBench(WERKBANK[2]);
    expect(belt(g, 0, 1).why).toBe('beltNeed');
    put(g, 0, 'ps');
    put(g, 1, 'pl');
    expect(belt(g, 0, 1).ok).toBe(true);
    expect(crank(g).out.ok).toBe(true);
  });
  it('sorts outcomes into the four predictions', () => {
    const g = startBench(WERKBANK[0]);
    put(g, 0, 'gm');
    put(g, 1, 'gm');
    expect(predictionKey(crank(g).out)).toBe('heavy');
    const h = startBench(WERKBANK[1]);
    put(h, 0, 'gl');
    put(h, 1, 'gs');
    expect(predictionKey(crank(h).out)).toBe('fast');
  });
});

import { explain } from '../src/game/explain.js';
describe('explain', () => {
  it('explains the anchor: 8 teeth drive 24 teeth, force × 3', () => {
    const e = explain(WERKBANK.find((p) => p.id === 'w1'));
    expect(e.mode).toBe('force');
    expect(e.steps).toEqual([{ kind: 'gear', from: 'gs', to: 'gl', a: 8, b: 24, k: 3, up: true }]);
    expect(e.force).toBe(36);
  });
  it('explains two steps for the piano: 3 × 3 = 9', () => {
    const e = explain(WERKBANK.find((p) => p.id === 'w4'));
    expect(e.steps.map((s) => s.kind)).toEqual(['gear', 'belt']);
    expect(e.k).toBe(9);
    expect(e.force).toBeGreaterThanOrEqual(90);
  });
  it('explains speed for the mail: big drives small, 3× faster', () => {
    const e = explain(WERKBANK.find((p) => p.id === 'w2'));
    expect(e.mode).toBe('speed');
    expect(e.steps[0].up).toBe(false);
    expect(e.k).toBe(3);
  });
});
