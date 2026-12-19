import { describe, it, expect } from 'vitest';
import { simulate, checkTargets } from '../src/sim/machine.js';
import { frac } from '../src/sim/fraction.js';

const m = (cells, belts = []) => ({ w: 6, h: 8, cells, belts });

describe('gear simulation', () => {
  it('turns a meshing neighbour the other way', () => {
    const r = simulate(m({ '0,0': { kind: 'crank', dir: 1 }, '1,0': { kind: 'gear16' } }));
    expect(r.rates['1,0']).toEqual(frac(-1));
  });
  it('makes a small gear driven by a large one turn faster, by the ratio of teeth', () => {
    const r = simulate(m({ '0,0': { kind: 'crank', dir: 1, teeth: 24 }, '1,0': { kind: 'gear8' } }));
    expect(r.rates['1,0']).toEqual(frac(-3));
  });
  it('keeps the end speed of a chain no matter what gears sit in the middle', () => {
    const r = simulate(m({ '0,0': { kind: 'crank', dir: 1 }, '1,0': { kind: 'gear8' }, '2,0': { kind: 'gear24' }, '3,0': { kind: 'gear8' } }));
    expect(r.rates['3,0']).toEqual(frac(-2));
  });
  it('keeps the direction over a belt and turns it over a crossed belt', () => {
    const r = simulate(m({ '0,0': { kind: 'crank', dir: 1 }, '0,3': { kind: 'gear16' }, '0,6': { kind: 'gear8' } }, [
      { a: '0,0', b: '0,3' },
      { a: '0,0', b: '0,6', crossed: true },
    ]));
    expect(r.rates['0,3']).toEqual(frac(1));
    expect(r.rates['0,6']).toEqual(frac(-1));
  });
  it('jams when an axle would have to turn two ways at once', () => {
    const r = simulate(m({ '0,0': { kind: 'crank', dir: 1 }, '1,0': { kind: 'gear16' }, '1,1': { kind: 'gear16' } }, [{ a: '0,0', b: '1,1', crossed: true }]));
    expect(r.jam).not.toBeNull();
  });
  it('turns a device only through the gear on its axle', () => {
    const cells = { '0,0': { kind: 'crank', dir: 1 }, '1,0': { kind: 'crane', gear: null } };
    expect(simulate(m(cells)).rates['1,0']).toBeUndefined();
    cells['1,0'].gear = 'gear8';
    expect(simulate(m(cells)).rates['1,0']).toEqual(frac(-2));
  });
  it('reports why a target is missed', () => {
    const mm = m({ '0,0': { kind: 'crank', dir: 1 }, '1,0': { kind: 'crane', gear: 'gear16' } });
    const c = checkTargets(mm, [{ x: 1, y: 0, dir: 1 }]);
    expect(c.ok).toBe(false);
    expect(c.results[0].why).toBe('dir');
  });
});
