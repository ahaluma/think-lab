import { describe, it, expect } from 'vitest';
import { BUCHT } from '../src/data/bucht.js';
import { startPuzzle, run, applySolution } from '../src/game/board.js';
import { makeRng } from '../src/core/random.js';
import { stageOutcome, starsFor } from '../src/game/stage.js';

describe('stage', () => {
  it('lifts every load exactly to its flag with the reference solution', () => {
    for (const p of BUCHT.filter((x) => x.solution && x.stage)) {
      const g = startPuzzle(p, makeRng(1));
      applySolution(g, p.solution);
      for (const it of stageOutcome(g.puzzle, run(g).res)) {
        if (it.kind === 'crane') expect(it.got, `${p.id} ${it.k}`).toBe(it.want);
        else expect(it.got, `${p.id} ${it.k}`).toBe(it.want);
      }
    }
  });
  it('sinks a load when the crane turns the wrong way (puzzle 2 at the start)', () => {
    const p = BUCHT.find((x) => x.id === 'p2');
    const g = startPuzzle(p, makeRng(1));
    g.machine.cells['1,5'] = { kind: 'gear16' };
    g.machine.cells['2,5'] = { kind: 'gear16' };
    const [it] = stageOutcome(g.puzzle, run(g).res);
    expect(it.got).toBe(-1);
  });
  it('rings the bell once per whole turn of the clock', () => {
    const p = BUCHT.find((x) => x.id === 'p7');
    const g = startPuzzle(p, makeRng(1));
    const [it] = stageOutcome(g.puzzle, run(g).res);
    expect(it.kind).toBe('bell');
    expect(it.got).toBe(1);
    expect(it.want).toBe(2);
  });
});

describe('stars', () => {
  it('gives three stars for a first-try solve with a right prediction', () => {
    expect(starsFor({ type: 'build', predictedRight: true, runs: 1 })).toBe(3);
    expect(starsFor({ type: 'build', predictedRight: false, runs: 3 })).toBe(1);
    expect(starsFor({ type: 'detective', wrongGuesses: 1, hintUsed: false })).toBe(2);
    expect(starsFor({ type: 'proof', hintUsed: false, runs: 2 })).toBe(2);
  });
});
