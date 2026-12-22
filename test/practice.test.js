import { describe, it, expect } from 'vitest';
import { recordMastery, masteryLevel, mastered, leverVariant, rampVariant, wheelVariant, pulleyVariant, kraftVariant, tempoVariant, pistonVariant, crankVariant, ottoVariant, differVariant, recoilVariant, jetVariant, practiceRound, practiceMachines } from '../src/game/practice.js';
import { tryIt } from '../src/sim/simple.js';
import { makeRng } from '../src/core/random.js';
const mulberry32 = (s) => makeRng(s).next;

describe('mastery', () => {
  it('counts one solve without help per day, up to 3 days', () => {
    const s = {};
    const p = { kind: 'lever' };
    expect(recordMastery(s, p, true, '2026-12-20')).toBe(false);
    recordMastery(s, p, true, '2026-12-20');
    expect(masteryLevel(s, 'lever')).toBe(1);
    recordMastery(s, p, false, '2026-12-21');
    expect(masteryLevel(s, 'lever')).toBe(1);
    recordMastery(s, p, true, '2026-12-21');
    expect(mastered(s, 'lever')).toBe(false);
    expect(recordMastery(s, p, true, '2026-12-23')).toBe(true);
    expect(mastered(s, 'lever')).toBe(true);
  });
  it('uses the gear line and skips final tasks', () => {
    const s = {};
    recordMastery(s, { kind: 'geardiff', line: 'kraft' }, true, 'd1');
    recordMastery(s, { kind: 'choose' }, true, 'd1');
    expect(s.mastery).toEqual({ kraft: ['d1'] });
  });
});

describe('variants', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rnd = mulberry32(seed);
    for (const p of [leverVariant(rnd), rampVariant(rnd), wheelVariant(rnd), pulleyVariant(rnd), kraftVariant(rnd), tempoVariant(rnd)]) {
      it(`${p.kind} seed ${seed} has exactly one answer with whole numbers`, () => {
        expect(Number.isInteger(p.weight)).toBe(true);
        expect(p.weight).toBeLessThanOrEqual(100);
        const good = p.choices.filter((c) => tryIt(p, c).ok);
        expect(good).toEqual([p.solution]);
        if (!p.speed) expect(tryIt(p, p.solution).force).toBeCloseTo(p.strength);
      });
    }
  }
});

describe('practice round', () => {
  it('only uses machines whose number step is solved', () => {
    expect(practiceMachines(['c1'])).toEqual(['lever']);
    const r = practiceRound({ solved: ['c1'] }, mulberry32(3));
    expect(r.map((p) => p.kind)).toEqual(['lever', 'lever', 'lever']);
    expect(practiceRound({ solved: [] }, mulberry32(3))).toEqual([]);
  });
  it('mixes machines and gives each task its own id', () => {
    const r = practiceRound({ solved: ['c1', 'c2'] }, mulberry32(7));
    expect(new Set(r.map((p) => p.id)).size).toBe(3);
    expect(r[0].kind === r[1].kind && r[1].kind === r[2].kind).toBe(false);
  });
  it('reaches all six machines once their number steps are solved', () => {
    const seen = new Set();
    const save = { solved: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'] };
    for (let seed = 1; seed < 40; seed++) practiceRound(save, mulberry32(seed)).forEach((p) => seen.add(p.line || p.kind));
    expect([...seen].sort()).toEqual(['kraft', 'lever', 'pulley', 'ramp', 'tempo', 'wheel']);
  });
});

describe('engine variants', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rnd = mulberry32(seed);
    for (const p of [pistonVariant(rnd), crankVariant(rnd), ottoVariant(rnd), differVariant(rnd), recoilVariant(rnd), jetVariant(rnd)]) {
      it(`${p.kind} seed ${seed} has exactly one whole-number answer among at least 3`, () => {
        expect(p.choices.length).toBeGreaterThanOrEqual(3);
        expect(new Set(p.choices).size).toBe(p.choices.length);
        p.choices.forEach((c) => expect(Number.isInteger(c) && c > 0).toBe(true));
        expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual([p.solution]);
      });
    }
  }
  it('offers engines only after their number step', () => {
    expect(practiceMachines(['c17', 'c22'])).toEqual(['piston', 'jet']);
    const r = practiceRound({ solved: ['c19'] }, mulberry32(5));
    expect(r.map((p) => p.kind)).toEqual(['otto', 'otto', 'otto']);
  });
});
