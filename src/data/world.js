// The world: islands one after the other, each a little harder. An island opens when every
// machine on the one before it runs. Stops are gear puzzles (src/data/bucht.js) or secret
// machines from the Think Lab (src/riddle): test, find the rule, predict, apply.
import { BUCHT } from './bucht.js';
import { WERKBANK } from './werkbank.js';

const GEAR = Object.fromEntries(BUCHT.map((p) => [p.id, p]));
const gear = (id) => ({ id, kind: 'gear', puzzle: GEAR[id] });
const BENCH = Object.fromEntries(WERKBANK.map((p) => [p.id, p]));
const bench = (id) => ({ id, kind: 'bench', puzzle: BENCH[id] });
// A secret machine has a job: it makes a part a workbench needs (gives) or opens the way on (opens).
const riddle = (id, rule, level, job = {}) => ({ id, kind: 'riddle', rule, level, ...job });

const STEP = [bench('w1'), riddle('m1', 'property', 1, { gives: 'gl', to: 'w2' }), bench('w2'), riddle('m2', 'gate', 1, { opens: 'boathouse' }), bench('w3'), riddle('m3', 'property', 1, { gives: 'pl', to: 'w4' }), bench('w4'), riddle('m4', 'gate', 1, { opens: 'bridge' })];

export const ISLANDS = [
  {
    id: 'bucht',
    theme: { sea: '#8FD3F4', sand: '#F6DFA4', land: '#9BD17A' },
    // Built step by step: the person tests each stop before the next one is switched on.
    // Ready next: riddle m1 (makes the large gear) -> w2, m2 (opens the boathouse) -> w3, m3 -> w4, m4.
    stops: STEP.slice(0, 1),
  },
  {
    id: 'uhrturm',
    soon: true, // switched off while the first island is rebuilt step by step
    theme: { sea: '#7FB8E8', sand: '#EED9B0', land: '#C3B6E8' },
    stops: [gear('p5'), riddle('m5', 'property', 2, { opens: 'tower' }), gear('p6'), riddle('m6', 'gate', 2, { opens: 'stairs' }), gear('p7'), riddle('m7', 'chain', 1, { opens: 'clock' }), gear('p8'), gear('p9'), gear('p10')],
  },
  { id: 'huegel', soon: true, stops: [] },
  { id: 'wasserwerk', soon: true, stops: [] },
  { id: 'sternwarte', soon: true, stops: [] },
];

export const allSolved = (isl, solved) => isl.stops.length > 0 && isl.stops.every((s) => solved.includes(s.id));
export const NEXT_STEPS = STEP;
export const islandOpen = (i, solved) => i === 0 || (!ISLANDS[i].soon && allSolved(ISLANDS[i - 1], solved));
export const stopOpen = (isl, j, solved) => j === 0 || solved.includes(isl.stops[j - 1].id);
