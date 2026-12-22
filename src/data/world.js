// The world: islands one after the other, each a little harder. An island opens when every
// machine on the one before it runs. Stops are gear puzzles (src/data/bucht.js) or secret
// machines from the Think Lab (src/riddle): test, find the rule, predict, apply.
import { WERKBANK } from './werkbank.js';
import { STRAND_ORDER, BRUNNEN_ORDER, GEAR_PICK, GEAR_CALC, QUARRY_ORDER, HUEGEL_ORDER, WERFT_ORDER, UHRTURM_ORDER, HAFEN_ORDER, DAMPF_ORDER, MOTOREN_ORDER, RAKETEN_ORDER, LAB } from './strand.js';

const BENCH = Object.fromEntries(WERKBANK.map((p) => [p.id, p]));
const simple = (p) => ({ id: p.id, kind: 'simple', puzzle: p, steps: [p] });
const bench = (id) => ({ id, kind: 'bench', puzzle: BENCH[id] });
// A secret machine has a job: it makes a part a workbench needs (gives) or opens the way on (opens).
const riddle = (id, rule, level, job = {}) => ({ id, kind: 'riddle', rule, level, ...job });

const STEP = [bench('w1'), riddle('m1', 'property', 1, { gives: 'gl', to: 'w2' }), bench('w2'), riddle('m2', 'gate', 1, { opens: 'boathouse' }), bench('w3'), riddle('m3', 'property', 1, { gives: 'pl', to: 'w4' }), bench('w4'), riddle('m4', 'gate', 1, { opens: 'bridge' })];

export const ISLANDS = [
  {
    // The easiest island: lever and ramp, their stages mixed like a zipper, then a final task.
    id: 'strand',
    theme: { sea: '#8FD3F4', sand: '#F6DFA4', land: '#F2C98B' },
    stops: STRAND_ORDER.map(simple),
  },
  {
    // Wheel and axle, rope and pulley.
    id: 'brunnen',
    theme: { sea: '#8FD3F4', sand: '#F6DFA4', land: '#C9E59A' },
    stops: BRUNNEN_ORDER.map(simple),
  },
  {
    id: 'bucht',
    theme: { sea: '#8FD3F4', sand: '#F6DFA4', land: '#9BD17A' },
    // Built step by step: the person tests each stop before the next one is switched on.
    // On now: gears, then w1, m1 (makes the large gear) -> w2. Ready next: m2 -> w3, m3 -> w4, m4.
    // Zipper: strength and speed. Pictures, then build at the workbench (anchor; the parts machine makes
    // the big gear for the mail), then numbers, then the final task.
    stops: [...GEAR_PICK.map(simple), ...STEP.slice(0, 3), ...GEAR_CALC.map(simple)],
  },
  // Agreed order (decision doc, 19.12.2026): each island brings two simple machines and ends with a
  // station that joins both.
  {
    // Pulley block and belt: the next step on the rope line and on the gear line.
    id: 'steinbruch',
    theme: { sea: '#8FD3F4', sand: '#E6E1D6', land: '#B9BFCC' },
    stops: QUARRY_ORDER.map(simple),
  },
  {
    // One-sided lever (wheelbarrow) and wedge: other forms of lever and ramp. Built machine by machine.
    id: 'huegel',
    theme: { sea: '#8FD3F4', sand: '#F6DFA4', land: '#BFE3A0' },
    stops: HUEGEL_ORDER.map(simple),
  },
  {
    // Two machines in one chain: their parts multiply. Built part by part.
    id: 'werft',
    theme: { sea: '#8FD3F4', sand: '#E9D3A6', land: '#C9A27A' },
    stops: WERFT_ORDER.map(simple),
  },
  {
    // Turning into pushing (rack), turning round the corner (bevel gears). Built part by part.
    id: 'uhrturm',
    theme: { sea: '#8FD3F4', sand: '#E8DCC8', land: '#B9A98C' },
    stops: UHRTURM_ORDER.map(simple),
  },
  {
    // For the older ones (11 to 12): power pulley and differential pulley. Built part by part.
    id: 'hafenkran',
    theme: { sea: '#8FD3F4', sand: '#D9D4C7', land: '#B9BFCC' },
    stops: HAFEN_ORDER.map(simple),
  },
  {
    // Engines, part 1: where does the force come from? Steam presses on a piston. Built part by part.
    id: 'dampf',
    theme: { sea: '#8FD3F4', sand: '#E8D2A8', land: '#A8927A' },
    stops: DAMPF_ORDER.map(simple),
  },
  {
    // Engines, part 2: the four-stroke engine, then sharing the force. Built part by part.
    id: 'motoren',
    theme: { sea: '#7FC4E8', sand: '#D9D2C3', land: '#8E8A84' },
    stops: MOTOREN_ORDER.map(simple),
  },
  {
    // Engines, part 3: recoil, then jet or rocket. Built part by part.
    id: 'raketen',
    theme: { sea: '#6FB6E6', sand: '#E3D7C2', land: '#B9B2A6' },
    // first the balloon lab: four tests in one stop, then the stations
    stops: [{ id: 'l4', kind: 'simple', puzzle: LAB[0], steps: LAB }, ...RAKETEN_ORDER.map(simple)],
  },
];

export const allSolved = (isl, solved) => isl.stops.length > 0 && isl.stops.every((s) => solved.includes(s.id));
export const NEXT_STEPS = STEP;
// Open when the island before it is done, or when the child has already played here (saves from before
// an easier island was put in front).
export const islandOpen = (i, solved) =>
  i === 0 || (!ISLANDS[i].soon && (allSolved(ISLANDS[i - 1], solved) || ISLANDS[i].stops.some((s) => solved.includes(s.id))));
// a stop already solved stays open, also when an easier stop was put in front of it later
export const stopOpen = (isl, j, solved) => j === 0 || solved.includes(isl.stops[j - 1].id) || solved.includes(isl.stops[j].id);
