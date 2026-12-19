import { describe, it, expect } from 'vitest';
import { ISLANDS, islandOpen, stopOpen, NEXT_STEPS } from '../src/data/world.js';
import { RULES } from '../src/riddle/index.js';
import de from '../src/i18n/de.js';

describe('world', () => {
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
    expect(islandOpen(1, ['w1'])).toBe(true); // played before the easier island came in front
    expect(islandOpen(2, [...first, ...ISLANDS[1].stops.map((s) => s.id)])).toBe(false); // coming soon
  });
  it('opens the stops of an island one after the other', () => {
    const isl = { stops: NEXT_STEPS };
    expect(stopOpen(isl, 0, [])).toBe(true);
    expect(stopOpen(isl, 1, [])).toBe(false);
    expect(stopOpen(isl, 1, [isl.stops[0].id])).toBe(true);
  });
});
