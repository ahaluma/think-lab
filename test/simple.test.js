import { describe, it, expect } from 'vitest';
import { STRAND } from '../src/data/strand.js';
import { tryIt, leverForce, rampForce, rampRun, solutions, outcomeKey } from '../src/sim/simple.js';
import { startSimple, choose, attempt, simpleHelp, simpleMarks, simpleStars, askSimpleHelp } from '../src/game/simplegame.js';

const [lever, ramp] = STRAND;

describe('lever', () => {
  it('force = load × load arm / your arm', () => {
    expect(leverForce(lever, 2)).toBe(15); // 0.5 m : 2 m
    expect(leverForce(lever, 1)).toBeCloseTo(6.67, 1);
    expect(leverForce(lever, 5)).toBe(60);
  });
  it('only a wooden block close to the stone works', () => {
    expect(solutions(lever)).toEqual([1, 2]);
    expect(tryIt(lever, 3).why).toBe('heavy');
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
    for (const p of STRAND) expect(solutions(p)).toContain(p.solution);
    for (const p of STRAND.filter((x) => !x.concept)) expect(solutions(p)).toEqual([p.solution]);
  });
});

describe('help ladder', () => {
  it('climbs with failed tries and shows the answer at the end', () => {
    const g = startSimple(lever);
    choose(g, 5);
    attempt(g);
    attempt(g);
    expect(simpleHelp(g)).toBe(1);
    choose(g, 3);
    attempt(g);
    expect(simpleMarks(g).crossed).toEqual([5, 3]);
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

describe('new machines', () => {
  const [, , wheel, pulley, same, diff] = STRAND;
  it('wheel: 20 cm too heavy, 30 cm works, 50 cm hits the wall', () => {
    expect(tryIt(wheel, 20).why).toBe('heavy');
    expect(tryIt(wheel, 30).force).toBe(10);
    expect(tryIt(wheel, 50).why).toBe('nofit');
  });
  it('pulley: 1 strand too heavy, 2 works, 4 needs too much rope', () => {
    expect(tryIt(pulley, 1).why).toBe('heavy');
    expect(tryIt(pulley, 2).force).toBe(20);
    expect(tryIt(pulley, 4).why).toBe('short');
  });
  it('equal gears: only an odd count turns the mill your way', () => {
    expect(tryIt(same, 2).why).toBe('wrongway');
    expect(tryIt(same, 3).ok).toBe(true);
    expect(tryIt(same, 4).why).toBe('wrongway');
  });
  it('different gears: only small drives big lifts the sack', () => {
    expect(tryIt(diff, 'up').force).toBe(12);
    expect(tryIt(diff, 'same').why).toBe('heavy');
    expect(tryIt(diff, 'down').force).toBe(108);
  });
});
