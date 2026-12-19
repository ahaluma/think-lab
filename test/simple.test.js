import { describe, it, expect } from 'vitest';
import { STRAND } from '../src/data/strand.js';
import { tryIt, leverForce, rampForce, rampRun, solutions, outcomeKey } from '../src/sim/simple.js';
import { startSimple, choose, attempt, simpleHelp, simpleMarks, simpleStars, askSimpleHelp } from '../src/game/simplegame.js';

const [lever, ramp] = STRAND;

describe('lever', () => {
  it('force = load × load arm / your arm', () => {
    expect(leverForce(lever, 1)).toBe(15);
    expect(leverForce(lever, 2)).toBe(40);
    expect(leverForce(lever, 4)).toBe(240);
  });
  it('only the stone right next to the rock works', () => {
    expect(solutions(lever)).toEqual([1]);
    expect(tryIt(lever, 2).why).toBe('heavy');
    expect(outcomeKey(tryIt(lever, 1))).toBe('moves');
  });
});

describe('ramp', () => {
  it('force = load × height / length', () => {
    expect(rampForce(ramp, 2)).toBe(25);
    expect(rampForce(ramp, 3)).toBeCloseTo(16.67, 1);
  });
  it('the 2 m board is too steep, the 4 m board does not fit, the 3 m board works', () => {
    expect(tryIt(ramp, 2).why).toBe('heavy');
    expect(rampRun(4, 1)).toBeGreaterThan(ramp.space);
    expect(tryIt(ramp, 4).why).toBe('nofit');
    expect(solutions(ramp)).toEqual([3]);
  });
  it('nothing chosen does nothing', () => {
    expect(tryIt(ramp, null).why).toBe('none');
  });
});

describe('every puzzle', () => {
  it('has exactly its stated solution', () => {
    for (const p of STRAND) expect(solutions(p)).toEqual([p.solution]);
  });
});

describe('help ladder', () => {
  it('climbs with failed tries and shows the answer at the end', () => {
    const g = startSimple(lever);
    choose(g, 3);
    attempt(g);
    attempt(g);
    expect(simpleHelp(g)).toBe(1);
    choose(g, 2);
    attempt(g);
    expect(simpleMarks(g).crossed).toEqual([3, 2]);
    expect(simpleMarks(g).ghost).toBe(null);
    attempt(g);
    expect(simpleMarks(g).ghost).toBe(1);
    choose(g, 1);
    expect(attempt(g).ok).toBe(true);
    expect(simpleStars(g, true)).toBe(1);
  });
  it('gives 3 stars for a right first try with a right prediction', () => {
    const g = startSimple(ramp);
    choose(g, 3);
    attempt(g);
    expect(simpleStars(g, true)).toBe(3);
  });
  it('"?" climbs one level', () => {
    const g = startSimple(ramp);
    askSimpleHelp(g);
    expect(simpleHelp(g)).toBe(1);
  });
});
