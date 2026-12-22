import { describe, it, expect } from 'vitest';
import { ISLANDS, islandOpen, stopOpen, NEXT_STEPS } from '../src/data/world.js';
import { RULES } from '../src/riddle/index.js';
import de from '../src/i18n/de.js';

describe('world', () => {
  it('mixes two machines like a zipper on each island: pictures, build, numbers, then a final task', () => {
    const strand = ISLANDS[0].stops.map((s) => s.puzzle);
    expect(strand.map((p) => p.id)).toEqual(['e1', 'e2', 's1', 's2', 'c1', 'c2', 'f1']);
    expect(strand.map((p) => p.kind)).toEqual(['lever', 'ramp', 'lever', 'ramp', 'lever', 'ramp', 'choose']);
    expect(strand.map((p) => p.stage)).toEqual([1, 1, 2, 2, 3, 3, 'final']);
    const brunnen = ISLANDS[1].stops.map((s) => s.puzzle);
    expect(brunnen.map((p) => p.id)).toEqual(['e3', 'e4', 's3', 's4', 'c3', 'c4', 'f2']);
    expect(brunnen.map((p) => p.stage)).toEqual([1, 1, 2, 2, 3, 3, 'final']);
    expect(ISLANDS[2].stops.map((s) => s.id)).toEqual(['s6', 'e6', 'w1', 'm1', 'w2', 'c5', 'c6', 'f3']);
  });


  it('has every stop with a puzzle or a known secret machine, and texts for it', () => {
    const ids = new Set();
    for (const isl of ISLANDS) {
      expect(de.islands[isl.id]).toBeTruthy();
      for (const s of isl.stops) {
        expect(ids.has(s.id), s.id).toBe(false);
        ids.add(s.id);
        if (s.kind === 'gear') {
          expect(s.puzzle, s.id).toBeTruthy();
          expect(de.puzzles[s.id].title).toBeTruthy();
        } else if (s.kind === 'simple') {
          expect(s.puzzle, s.id).toBeTruthy();
          expect(de.simple[s.id].title).toBeTruthy();
          expect(de.simple[s.id].ok).toBeTruthy();
        } else if (s.kind === 'bench') {
          expect(s.puzzle, s.id).toBeTruthy();
          expect(de.bench[s.id].title).toBeTruthy();
        } else {
          expect(RULES[s.rule], s.id).toBeTruthy();
          expect(de.riddles[s.id].title).toBeTruthy();
        }
      }
    }
  });
  it('opens the next island only when every machine on the one before runs', () => {
    const first = ISLANDS[0].stops.map((s) => s.id);
    expect(islandOpen(0, [])).toBe(true);
    expect(islandOpen(1, [])).toBe(false);
    expect(islandOpen(1, first.slice(0, 1))).toBe(false);
    expect(islandOpen(1, first)).toBe(true);
    expect(islandOpen(1, ['s3'])).toBe(true); // played before the island got its place
    expect(islandOpen(2, ['w1'])).toBe(true);
    const ids = (i) => ISLANDS[i].stops.map((s) => s.id);
    expect(islandOpen(3, [...first, ...ids(1)])).toBe(false); // the bay is not done yet
    expect(islandOpen(3, [...first, ...ids(1), ...ids(2)])).toBe(true); // the quarry
    expect(ISLANDS[3].stops.map((s) => s.id)).toEqual(['e7', 'e8', 's7', 's8', 'c7', 'c8', 'f4']);
    expect(islandOpen(4, [...first, ...ids(1), ...ids(2)])).toBe(false); // the quarry is not done yet
    expect(islandOpen(4, [...first, ...ids(1), ...ids(2), ...ids(3)])).toBe(true); // the hill
    expect(ISLANDS[4].stops.map((s) => s.id)).toEqual(['e9', 'e10', 's9', 's10', 'c9', 'c10', 'f5']);
    expect(islandOpen(5, [...first, ...ids(1), ...ids(2), ...ids(3), ...ids(4)])).toBe(true); // the shipyard
    expect(ISLANDS[5].stops.map((s) => s.id)).toEqual(['e11', 'e12', 's11', 's12', 'c11', 'c12', 'f6']);
    const upTo = (n) => [...first, ...Array.from({ length: n }, (_, i) => ids(i + 1)).flat()];
    expect(islandOpen(6, upTo(5))).toBe(true); // the clock tower
    expect(ISLANDS[6].stops.map((s) => s.id)).toEqual(['e13', 'e14', 's13', 's14', 'c13', 'c14', 'f7']);
    expect(islandOpen(7, upTo(6))).toBe(true); // the harbour crane
    expect(ISLANDS[7].stops.map((s) => s.id)).toEqual(['e15', 'e16', 's15', 's16', 'c15', 'c16', 'f8']);
    expect(islandOpen(8, upTo(7))).toBe(true); // the steam island
    expect(ISLANDS[8].stops.map((s) => s.id)).toEqual(['e17', 'e18', 's17', 's18', 'c17', 'c18', 'f9']);
    expect(islandOpen(9, upTo(8))).toBe(true); // the engine workshop
    expect(ISLANDS[9].stops.map((s) => s.id)).toEqual(['e19', 'e20', 's19', 's20', 'c19', 'c20', 'f10']);
    expect(islandOpen(10, upTo(9))).toBe(true); // the rocket launch site
    expect(ISLANDS[10].stops[0].steps.map((s) => s.id)).toEqual(['l1', 'l2', 'l3', 'l4']);
    expect(ISLANDS[10].stops.map((s) => s.id)).toEqual(['l4', 'e21', 'e22', 's21', 's22', 'c21', 'c22', 'f11']);
  });
  it('opens the stops of an island one after the other', () => {
    const isl = { stops: NEXT_STEPS };
    expect(stopOpen(isl, 0, [])).toBe(true);
    expect(stopOpen(isl, 1, [])).toBe(false);
    expect(stopOpen(isl, 1, [isl.stops[0].id])).toBe(true);
  });
});
