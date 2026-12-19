// The world: islands one after the other, each a little harder. An island opens when every
// machine on the one before it runs. Stops are gear puzzles (src/data/bucht.js) or secret
// machines from the Think Lab (src/riddle): test, find the rule, predict, apply.
import { WERKBANK } from './werkbank.js';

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
    // On now: w1, m1 (makes the large gear) -> w2. Ready next: m2 (opens the boathouse) -> w3, m3 -> w4, m4.
    stops: STEP.slice(0, 3),
  },
  // Agreed order (decision doc, 19.12.2026): each island brings two simple machines and ends with a
  // station that joins both.
  { id: 'huegel', soon: true, stops: [] }, // lever, pulley block
  { id: 'steinbruch', soon: true, stops: [] }, // inclined plane, wedge
  { id: 'brunnen', soon: true, stops: [] }, // wheel and axle, screw
];

export const allSolved = (isl, solved) => isl.stops.length > 0 && isl.stops.every((s) => solved.includes(s.id));
export const NEXT_STEPS = STEP;
export const islandOpen = (i, solved) => i === 0 || (!ISLANDS[i].soon && allSolved(ISLANDS[i - 1], solved));
export const stopOpen = (isl, j, solved) => j === 0 || solved.includes(isl.stops[j - 1].id);
