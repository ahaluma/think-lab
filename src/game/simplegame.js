// One lever or ramp puzzle: pick, predict, try. Uses the same help ladder as the workbench.
import { tryIt, outcomeKey } from '../sim/simple.js';
import { autoLevel, MAX_HELP } from './help.js';

export function startSimple(puzzle) {
  return { puzzle, choice: null, tried: [], fails: 0, asked: 0, runs: 0 };
}
export function choose(g, c) {
  g.choice = g.choice === c ? null : c;
}
export function attempt(g) {
  g.runs++;
  const out = tryIt(g.puzzle, g.choice);
  if (!out.ok) {
    g.fails++;
    if (g.choice != null && !g.tried.includes(g.choice)) g.tried.push(g.choice);
  }
  return out;
}
export { outcomeKey };

export const simpleHelp = (g) => Math.max(autoLevel(g.fails), g.asked);
export function askSimpleHelp(g) {
  g.asked = Math.min(MAX_HELP, simpleHelp(g) + 1);
  return g.asked;
}
/** Marks for the scene: level 2 crosses out what was tried, level 3 outlines the answer. */
export function simpleMarks(g) {
  const lv = simpleHelp(g);
  return { crossed: lv >= 2 ? g.tried.slice() : [], ghost: lv >= MAX_HELP && g.choice !== g.puzzle.solution ? g.puzzle.solution : null };
}
// Stars: 1 for getting it to work, 1 for doing it without help, 1 for the first try.
// (No prediction star: the child chose the setup, so it already believes it will work.)
export function simpleStars(g) {
  const lv = simpleHelp(g);
  return Math.min([3, 2, 2, 1][lv], 1 + (lv === 0 ? 1 : 0) + (g.runs <= 1 ? 1 : 0));
}
