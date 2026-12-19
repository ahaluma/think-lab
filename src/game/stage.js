// The stage above the board: what each machine visibly does in the harbour.
// A crane lifts its load out of the water, a clock tower rings its bell. The goal of a puzzle
// becomes something a child can see: the load reaches the flag, the bell rings three times.
import { key } from '../sim/machine.js';
import { sign } from '../sim/fraction.js';

/**
 * One entry per stage item of the puzzle.
 * crane: want = height of the flag (turns, or 1 if only a direction is asked),
 *        up = the turning direction that lifts (0: any direction lifts),
 *        got = height reached (-1: wrong way, the load sinks; 0: nothing moves).
 * bell:  want = rings asked for (null: just watch), got = rings (whole turns of the clock).
 */
export function stageOutcome(puzzle, res) {
  return (puzzle.stage || []).map((s) => {
    const k = key(s.x, s.y);
    const tg = (puzzle.targets || []).find((t) => t.x === s.x && t.y === s.y);
    const r = res && !res.jam ? res.rates[k] : null;
    const rate = r ? r.n / r.d : 0;
    const want = tg?.turns ? Number(tg.turns.n) / Number(tg.turns.d || 1) : null;
    if (s.payload === 'bell') {
      return { k, kind: 'bell', payload: 'bell', rate, want, got: Math.floor(Math.abs(rate) + 1e-9) };
    }
    const up = tg?.dir || 0;
    let got = 0;
    if (rate) got = up && sign(r) !== up ? -1 : want ? Math.abs(rate) : 1;
    return { k, kind: 'crane', payload: s.payload, rate, up, want: want || 1, got };
  });
}

/** Stars for a solved puzzle: solved, thought ahead, first try. */
export function starsFor({ type, predictedRight, runs, hintUsed, wrongGuesses }) {
  let n = 1;
  if (type === 'detective') {
    if (!wrongGuesses) n++;
    if (!hintUsed) n++;
    return n;
  }
  if (type === 'proof' ? !hintUsed : predictedRight) n++;
  if (runs <= 1) n++;
  return n;
}
