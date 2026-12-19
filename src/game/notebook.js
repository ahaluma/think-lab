// The notebook: the child's own guesses about how the world works, built from sentence parts.
// A guess is pencil until a solved puzzle confirms it (ink), or red when the facts disagree.
export const LAWS = {
  mesh: { blanks: [['rechts herum', 'links herum']], right: [1] },
  belt: { blanks: [['gleich herum', 'andersrum']], right: [0] },
  size: { blanks: [['schneller', 'langsamer', 'gleich schnell']], right: [0] },
  idler: { blanks: [['nicht', 'schon']], right: [0] },
};

export function newEntry(law, picks) {
  return { law, picks, state: 'pencil' };
}

export const isRight = (e) => LAWS[e.law].right.every((r, i) => e.picks[i] === r);

/** After a solved puzzle the pencil guesses are checked against what the machines showed. */
export function review(entries) {
  const changed = [];
  for (const e of entries) {
    if (e.state !== 'pencil') continue;
    e.state = isRight(e) ? 'ink' : 'red';
    changed.push(e);
  }
  return changed;
}
