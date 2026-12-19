// Die Zahnrad-Bucht: the first area, ten puzzles. Grid 6 × 8 (portrait phone).
// Each puzzle has a reference solution; test/puzzles.test.js plays it and checks that the
// puzzle is not solved at the start, so every puzzle is solvable and none is trivial.
// Texts live in src/i18n/de.js under the puzzle id.

const crane = (x, y, extra = {}) => ({ kind: 'crane', x, y, locked: true, ...extra });
const clock = (x, y, extra = {}) => ({ kind: 'clock', x, y, locked: true, ...extra });
const crank = (x, y, extra = {}) => ({ kind: 'crank', x, y, locked: true, dir: 1, ...extra });
const rock = (x, y) => ({ kind: 'rock', x, y, locked: true });
const gear = (x, y, kind = 'gear16', extra = {}) => ({ kind, x, y, ...extra });

export const BUCHT = [
  {
    id: 'p1', type: 'build', w: 6, h: 8,
    stage: [{ x: 3, y: 3, payload: 'pip' }],
    fixed: [crank(1, 3), crane(3, 3, { gear: 'gear16', gearLocked: true }), rock(2, 2), rock(2, 4)],
    crate: { gear16: 1 },
    targets: [{ x: 3, y: 3 }],
    solution: { place: [[2, 3, 'gear16']] },
  },
  {
    id: 'p2', type: 'build', w: 6, h: 8, law: 'mesh',
    stage: [{ x: 3, y: 5, payload: 'net' }],
    fixed: [crank(0, 5, { dirFree: true }), crane(3, 5, { gear: 'gear16', gearLocked: true }), rock(1, 4), rock(2, 4), rock(1, 6), rock(2, 6)],
    crate: { gear16: 2 },
    targets: [{ x: 3, y: 5, dir: 1 }],
    solution: { place: [[1, 5, 'gear16'], [2, 5, 'gear16']], crank: -1 },
  },
  {
    id: 'p3', type: 'build', w: 6, h: 8,
    stage: [{ x: 0, y: 3, payload: 'chest' }, { x: 4, y: 2, payload: 'chest' }],
    fixed: [crank(2, 5, { dirFree: true, dir: -1 }), crane(0, 3, { gear: 'gear16', gearLocked: true }), crane(4, 2, { gear: 'gear16', gearLocked: true }), rock(1, 5), rock(3, 5)],
    crate: { gear16: 5 },
    targets: [{ x: 0, y: 3, dir: 1 }, { x: 4, y: 2, dir: -1 }],
    solution: { place: [[2, 4, 'gear16'], [2, 3, 'gear16'], [1, 3, 'gear16'], [3, 3, 'gear16'], [3, 2, 'gear16']], crank: 1 },
  },
  {
    id: 'p4', type: 'build', w: 6, h: 8, law: 'belt',
    stage: [{ x: 0, y: 6, payload: 'goat' }],
    fixed: [crank(0, 1), crane(0, 6, { gear: 'gear16', gearLocked: true }), rock(1, 2), rock(1, 3), rock(1, 4), rock(1, 5)],
    crate: { gear16: 2, belt: 1 },
    targets: [{ x: 0, y: 6, dir: 1 }],
    solution: { place: [[0, 4, 'gear16'], [0, 5, 'gear16']], belts: [[0, 1, 0, 4]] },
  },
  {
    id: 'p5', type: 'build', w: 6, h: 8, law: 'size',
    stage: [{ x: 1, y: 5, payload: 'crate' }],
    fixed: [crank(1, 2), crane(1, 5), rock(0, 3), rock(2, 3), rock(0, 4), rock(2, 4)],
    crate: { gear8: 1, gear16: 3, gear24: 1 },
    targets: [{ x: 1, y: 5, turns: '2' }],
    solution: { place: [[1, 3, 'gear16'], [1, 4, 'gear16'], [1, 5, 'gear8']] },
  },
  {
    id: 'p6', type: 'build', w: 6, h: 8, law: 'idler',
    stage: [{ x: 3, y: 4, payload: 'bell' }],
    fixed: [crank(4, 1, { teeth: 24 }), clock(3, 4), rock(3, 2), rock(5, 2), rock(5, 3)],
    crate: { gear8: 3, gear16: 2, gear24: 1 },
    targets: [{ x: 3, y: 4, turns: '3' }],
    solution: { place: [[4, 2, 'gear16'], [4, 3, 'gear16'], [4, 4, 'gear8'], [3, 4, 'gear8']] },
  },
  {
    id: 'p7', type: 'debug', w: 6, h: 8, maxRemovals: 1,
    stage: [{ x: 2, y: 5, payload: 'bell' }],
    fixed: [crank(0, 1), gear(1, 1, 'gear16'), gear(1, 5, 'gear8'), clock(2, 5, { gear: 'gear8', gearLocked: true }), rock(2, 1), rock(0, 5)],
    belts: [[1, 1, 1, 5]],
    crate: { gear16: 1, gear24: 1 },
    targets: [{ x: 2, y: 5, turns: '2' }],
    solution: { remove: [[1, 5]], place: [[1, 5, 'gear16']] },
  },
  {
    id: 'p8', type: 'proof', w: 6, h: 8, claim: 'bigFaster',
    fixed: [crank(0, 3)],
    crate: { gear8: 6, gear16: 6, gear24: 6 },
    targets: [],
    solution: { place: [[1, 3, 'gear24']] },
  },
  {
    id: 'p9', type: 'detective', w: 6, h: 8,
    stage: [{ x: 3, y: 3, payload: 'bell' }],
    fixed: [crank(0, 3), clock(3, 3, { gear: 'gear8', gearLocked: true }), rock(1, 2), rock(2, 2), rock(1, 4), rock(2, 4)],
    hiddenCells: [[1, 3], [2, 3]],
    options: [
      { fixed: [gear(1, 3, 'gear16', { hidden: true, locked: true }), gear(2, 3, 'gear16', { hidden: true, locked: true })], belts: [] },
      { fixed: [gear(1, 3, 'gear16', { hidden: true, locked: true })], belts: [[1, 3, 3, 3, true]] },
      { fixed: [gear(1, 3, 'gear16', { hidden: true, locked: true })], belts: [] },
    ],
    crate: {},
    targets: [],
  },
  {
    id: 'p10', type: 'build', w: 6, h: 8,
    stage: [{ x: 0, y: 1, payload: 'pip' }, { x: 5, y: 6, payload: 'raft' }],
    fixed: [crank(0, 6, { dirFree: true }), crane(5, 6), crane(0, 1), rock(1, 5), rock(2, 5), rock(1, 2)],
    crate: { gear8: 1, gear16: 4, gear24: 1, belt: 1 },
    targets: [{ x: 5, y: 6, dir: 1, turns: '2' }, { x: 0, y: 1, dir: -1, turns: '1' }],
    solution: {
      crank: -1,
      place: [[1, 6, 'gear16'], [2, 6, 'gear16'], [3, 6, 'gear16'], [4, 6, 'gear16'], [5, 6, 'gear8']],
      belts: [[0, 6, 0, 1]],
    },
  },
];
