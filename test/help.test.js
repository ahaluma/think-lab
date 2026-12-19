import { describe, it, expect } from 'vitest';
import { WERKBANK } from '../src/data/werkbank.js';
import { startBench, put, takeOff, belt, crank } from '../src/game/benchgame.js';
import { autoLevel, helpLevel, askHelp, wrongAxles, nextStep, helpMarks, MAX_HELP } from '../src/game/help.js';

const w = (id) => WERKBANK.find((p) => p.id === id);

describe('help ladder', () => {
  it('gives no help on tries 1 and 2, then one level per fail up to the solution on try 5', () => {
    expect([0, 1, 2, 3, 4, 5, 9].map(autoLevel)).toEqual([0, 0, 1, 2, 3, 3, 3]);
  });

  it('counts only failed cranks', () => {
    const g = startBench(w('w1'));
    crank(g);
    crank(g);
    expect(g.fails).toBe(2);
    expect(helpLevel(g)).toBe(1);
    put(g, 0, 'gs');
    put(g, 1, 'gl');
    expect(crank(g).out.ok).toBe(true);
    expect(g.fails).toBe(2);
  });

  it('lets "?" climb sooner but not past the top', () => {
    const g = startBench(w('w1'));
    expect(askHelp(g)).toBe(1);
    expect(askHelp(g)).toBe(2);
    expect(askHelp(g)).toBe(3);
    expect(askHelp(g)).toBe(MAX_HELP);
  });

  it('lights up axles with a wrong or missing part', () => {
    const g = startBench(w('w1'));
    put(g, 0, 'gl');
    put(g, 1, 'gs');
    expect(wrongAxles(g)).toEqual([0, 1]);
    takeOff(g, 0);
    takeOff(g, 1);
    put(g, 0, 'gs');
    expect(wrongAxles(g)).toEqual([1]);
  });

  it('walks through the solution step by step, and following it solves every puzzle', () => {
    for (const p of WERKBANK) {
      const g = startBench(p);
      g.asked = MAX_HELP;
      put(g, 0, Object.keys(p.crate).find((k) => k.startsWith('g') || k.startsWith('p')));
      for (let guard = 0; guard < 20; guard++) {
        const s = nextStep(g);
        if (!s) break;
        expect(helpMarks(g)).toBeTruthy();
        if (s.kind === 'clear') takeOff(g, s.i);
        else if (s.kind === 'part') expect(put(g, s.i, s.part).ok).toBe(true);
        else expect(belt(g, s.a, s.b).ok).toBe(true);
      }
      expect(nextStep(g)).toBe(null);
      expect(crank(g).out.ok, p.id).toBe(true);
    }
  });
});
