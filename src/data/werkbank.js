// Werkbank puzzles: a load, a crank, a drum, axles on the wall and a crate of parts.
// Units: one unit is a gear radius step (small 1, medium 2, large 3). Two gears grip when the
// distance of their axles equals the sum of their radii.
// strength: what the child's arm pulls at the crank (kg). weight: the load (kg).
// needRate: the drum must turn at least this often per crank turn (the job is in a hurry).
// Each puzzle has a reference solution; test/bench.test.js checks it works and the start does not.

export const WERKBANK = [
  {
    id: 'w1', stage: 2, line: 'kraft', load: 'anchor', strength: 12, weight: 30,
    axles: [{ kind: 'crank', x: 5, y: 20 }, { kind: 'drum', x: 5, y: 16 }],
    crate: { gs: 1, gm: 2, gl: 1 },
    solution: { gears: [[0, 'gs'], [1, 'gl']] },
  },
  {
    id: 'w2', stage: 2, line: 'tempo', load: 'mail', strength: 12, weight: 2, needRate: 3, made: { gl: 'm1' },
    axles: [{ kind: 'crank', x: 5, y: 20 }, { kind: 'drum', x: 5, y: 16 }],
    crate: { gs: 1, gm: 2, gl: 1 },
    solution: { gears: [[0, 'gl'], [1, 'gs']] },
  },
  {
    id: 'w3', load: 'boat', strength: 12, weight: 20,
    axles: [{ kind: 'crank', x: 4, y: 21 }, { kind: 'drum', x: 13, y: 7 }],
    crate: { ps: 2, pl: 1, belt: 1, gm: 2 },
    solution: { pulleys: [[0, 'ps'], [1, 'pl']], belts: [[0, 1]] },
  },
  {
    id: 'w4', load: 'piano', strength: 12, weight: 90, made: { pl: 'm3' }, firstHelp: 2,
    axles: [{ kind: 'crank', x: 4, y: 21 }, { kind: 'free', x: 4, y: 17 }, { kind: 'drum', x: 14, y: 7 }],
    crate: { gs: 1, gm: 2, gl: 1, ps: 1, pl: 1, belt: 1 },
    solution: { gears: [[0, 'gs'], [1, 'gl']], pulleys: [[1, 'ps'], [2, 'pl']], belts: [[1, 2]] },
  },
];
