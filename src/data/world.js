// The world: islands one after the other, each a little harder. An island opens when every
// machine on the one before it runs. Stops are gear puzzles (src/data/bucht.js) or secret
// machines from the Think Lab (src/riddle): test, find the rule, predict, apply.
import { BUCHT } from './bucht.js';

const GEAR = Object.fromEntries(BUCHT.map((p) => [p.id, p]));
const gear = (id) => ({ id, kind: 'gear', puzzle: GEAR[id] });
const riddle = (id, rule, level) => ({ id, kind: 'riddle', rule, level });

export const ISLANDS = [
  {
    id: 'bucht',
    theme: { sea: '#8FD3F4', sand: '#F6DFA4', land: '#9BD17A' },
    stops: [gear('p1'), riddle('m1', 'property', 1), gear('p2'), riddle('m2', 'gate', 1), gear('p4'), riddle('m3', 'property', 1), gear('p3'), riddle('m4', 'gate', 1)],
  },
  {
    id: 'uhrturm',
    theme: { sea: '#7FB8E8', sand: '#EED9B0', land: '#C3B6E8' },
    stops: [gear('p5'), riddle('m5', 'property', 2), gear('p6'), riddle('m6', 'gate', 2), gear('p7'), riddle('m7', 'chain', 1), gear('p8'), gear('p9'), gear('p10')],
  },
  { id: 'huegel', soon: true, stops: [] },
  { id: 'wasserwerk', soon: true, stops: [] },
  { id: 'sternwarte', soon: true, stops: [] },
];

export const allSolved = (isl, solved) => isl.stops.length > 0 && isl.stops.every((s) => solved.includes(s.id));
export const islandOpen = (i, solved) => i === 0 || (!ISLANDS[i].soon && allSolved(ISLANDS[i - 1], solved));
export const stopOpen = (isl, j, solved) => j === 0 || solved.includes(isl.stops[j - 1].id);
