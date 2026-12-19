import { describe, it, expect } from 'vitest';
import { makeRng } from '../src/core/random.js';
import { WERKSTATT } from '../src/data/werkstatt.js';
import { createWorld, moveTarget, walk, markSolved, atGoal } from '../src/core/world.js';

describe('Werkstatt-Dorf', () => {
  it('blocks the way on at an unsolved station but lets the child walk back', () => {
    const w = createWorld(WERKSTATT, makeRng(1));
    expect(moveTarget(w, 'farbe1')).toEqual({ walk: 'farbe1' });
    walk(w, 'farbe1');
    expect(moveTarget(w, 'frosch1').none).toBe(true);
    expect(moveTarget(w, 'start')).toEqual({ walk: 'start' });
    walk(w, 'start');
    expect(moveTarget(w, 'farbe1')).toEqual({ walk: 'farbe1' });
    walk(w, 'farbe1');
    expect(moveTarget(w, 'farbe1')).toEqual({ station: 'farbe1' });
  });

  it('opens the bridge station from the bank and reaches the goal over the island', () => {
    const w = createWorld(WERKSTATT, makeRng(2));
    walk(w, 'farbe1');
    markSolved(w, 'farbe1');
    expect(moveTarget(w, 'insel')).toEqual({ station: 'bruecke' });
    markSolved(w, 'bruecke');
    expect(moveTarget(w, 'insel')).toEqual({ walk: 'insel' });
    walk(w, 'insel');
    markSolved(w, 'insel');
    walk(w, 'goal');
    expect(atGoal(w)).toBe(true);
  });

  it('makes the short way shorter in stations than the way round', () => {
    const stations = (ids) => ids.filter((id) => WERKSTATT.nodes.find((n) => n.id === id)?.rule).length;
    const short = stations(['insel']) + 1; // + the bridge
    const round = stations(['frosch1', 'farbe2', 'frosch2']);
    expect(short).toBeLessThan(round);
  });
});
