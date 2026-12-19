// An area of the island: places, ways, and a station (an inquiry) on some of them.
// A station blocks the way on until it is solved; the child can always walk back.
import { createInquiry } from './inquiry.js';
import { RULES } from '../rules/index.js';

export function createWorld(area, rng) {
  const stations = {};
  for (const n of area.nodes) if (n.rule) stations[n.id] = createInquiry(RULES[n.rule], n.level, rng);
  for (const e of area.edges) if (e.rule) stations[edgeId(e)] = createInquiry(RULES[e.rule], e.level, rng);
  return { area, stations, at: 'start', visited: ['start'], solved: [] };
}

export const edgeId = (e) => e.id || `${e.a}-${e.b}`;
export const node = (w, id) => w.area.nodes.find((n) => n.id === id);
export const isSolved = (w, id) => !w.stations[id] || w.solved.includes(id);

export function edgeBetween(w, a, b) {
  return w.area.edges.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));
}

/**
 * Where a tap on a place leads: walk there, open the station on the way (a bridge), or nothing.
 * Leaving an unsolved station is only allowed back to places already visited.
 */
export function moveTarget(w, to) {
  if (to === w.at) return w.stations[to] && !isSolved(w, to) ? { station: to } : { none: true };
  const e = edgeBetween(w, w.at, to);
  if (!e) return { none: true, reason: 'far' };
  if (!isSolved(w, w.at) && !w.visited.includes(to)) return { none: true, reason: 'locked', station: w.at };
  const eid = edgeId(e);
  if (w.stations[eid] && !isSolved(w, eid)) return { station: eid };
  return { walk: to };
}

export function walk(w, to) {
  w.at = to;
  if (!w.visited.includes(to)) w.visited.push(to);
}

export function markSolved(w, id) {
  if (!w.solved.includes(id)) w.solved.push(id);
}

export const atGoal = (w) => node(w, w.at).kind === 'goal';
