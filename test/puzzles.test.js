import { describe, it, expect } from 'vitest';
import { BUCHT } from '../src/data/bucht.js';
import { startPuzzle, run, applySolution, place, remove, inventory, undo, addBelt } from '../src/game/board.js';
import { makeRng } from '../src/core/random.js';
import { simulate, machineFromPuzzle, key } from '../src/sim/machine.js';

describe.each(BUCHT.filter((p) => p.solution))('puzzle $id', (p) => {
  it('is not solved at the start', () => {
    const g = startPuzzle(p, makeRng(1));
    expect(run(g).ok).toBe(false);
  });
  it('is solved by its reference solution, using only the crate', () => {
    const g = startPuzzle(p, makeRng(1));
    applySolution(g, p.solution);
    const r = run(g);
    expect(r.ok, JSON.stringify(r.results)).toBe(true);
    for (const n of Object.values(inventory(g))) expect(n).toBeGreaterThanOrEqual(0);
  });
});

describe('detective puzzle', () => {
  const p = BUCHT.find((x) => x.type === 'detective');
  it('gives every hidden option a different result at the clock', () => {
    const seen = new Set();
    for (const o of p.options) {
      const m = machineFromPuzzle({ ...p, fixed: [...p.fixed, ...o.fixed], belts: o.belts });
      const r = simulate(m).rates[key(3, 3)];
      seen.add(r ? `${r.n}/${r.d}` : 'still');
    }
    expect(seen.size).toBe(p.options.length);
  });
});

describe('board rules', () => {
  it('keeps locked parts and limits removals in the debug puzzle', () => {
    const g = startPuzzle(BUCHT.find((x) => x.id === 'p7'), makeRng(1));
    expect(remove(g, 0, 1).ok).toBe(false); // the crank
    expect(remove(g, 1, 5).ok).toBe(true);
    expect(remove(g, 1, 1).ok).toBe(false); // second removal
  });
  it('does not place more parts than the crate holds, and undo restores', () => {
    const g = startPuzzle(BUCHT[0], makeRng(1));
    expect(place(g, 2, 3, 'gear16').ok).toBe(true);
    expect(place(g, 4, 4, 'gear16').ok).toBe(false);
    expect(undo(g)).toBe(true);
    expect(g.machine.cells[key(2, 3)]).toBeUndefined();
  });
  it('lays belts only along a row or column', () => {
    const g = startPuzzle(BUCHT.find((x) => x.id === 'p4'), makeRng(1));
    place(g, 0, 4, 'gear16');
    expect(addBelt(g, key(0, 1), key(0, 4)).ok).toBe(true);
    place(g, 3, 3, 'gear16');
    expect(addBelt(g, key(0, 1), key(3, 3)).ok).toBe(false);
  });
});
