// Farbmaschine: a machine that changes colour and/or shape. From the Think Lab picture rules
// (three dials), without the count dial: each dial stays or does exactly one simple thing.
import { COLORS, SHAPES, allItems, itemKey } from '../core/items.js';
import { outKey } from '../core/hypotheses.js';
import { itemLab, itemPredict } from './itemtasks.js';

const DIALS = [null];
for (let to = 0; to < 4; to++) DIALS.push({ k: 'all', to });
for (let from = 0; from < 4; from++) for (let to = 0; to < 4; to++) if (from !== to) DIALS.push({ k: 'one', from, to });

const mapVal = (d, v) => (!d ? v : d.k === 'all' ? d.to : v === d.from ? d.to : v);

function dialText(kind, d) {
  if (!d) return kind === 'c' ? 'Die Farbe bleibt.' : 'Die Form bleibt.';
  if (kind === 'c')
    return d.k === 'all'
      ? `Alles wird ${COLORS[d.to].name}.`
      : `${cap(COLORS[d.from].name)} wird ${COLORS[d.to].name}, andere Farben bleiben.`;
  return d.k === 'all'
    ? `Alles wird zum ${SHAPES[d.to].name}.`
    : `${SHAPES[d.from].pl} werden zu ${SHAPES[d.to].pl}n, andere Formen bleiben.`;
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function randomDial(rng) {
  if (rng.chance(0.45)) return { k: 'all', to: rng.int(4) };
  const from = rng.int(4);
  let to = rng.int(3);
  if (to >= from) to++;
  return { k: 'one', from, to };
}

export const property = {
  id: 'property',
  name: 'Farbmaschine',

  generate(level, rng) {
    if (level <= 1) return rng.chance(0.5) ? { c: randomDial(rng), s: null } : { c: null, s: randomDial(rng) };
    // Never two "all" dials: that machine would turn everything into the same thing.
    const c = randomDial(rng);
    let s = randomDial(rng);
    while (c.k === 'all' && s.k === 'all') s = randomDial(rng);
    return { c, s };
  },

  hypotheses(level) {
    const out = [];
    if (level <= 1) {
      for (const d of DIALS) out.push({ c: d, s: null });
      for (const d of DIALS) if (d) out.push({ c: null, s: d });
      return out;
    }
    for (const c of DIALS) for (const s of DIALS) out.push({ c, s });
    return out;
  },

  domain: () => allItems(false),

  apply(spec, x) {
    return { c: mapVal(spec.c, x.c), s: mapVal(spec.s, x.s), z: x.z };
  },

  describe(spec) {
    if (!spec.c && !spec.s) return 'Nichts ändert sich.';
    return [spec.c && dialText('c', spec.c), spec.s && dialText('s', spec.s)].filter(Boolean).join(' ');
  },

  /** The parts the child writes down on the blueprint, and the options for each. */
  parts(level) {
    if (level <= 1) return [{ id: 'all', label: 'Die Regel' }];
    return [
      { id: 'c', label: 'Farbe' },
      { id: 's', label: 'Form' },
    ];
  },
  partOf(spec, part) {
    return part === 'all' ? spec : spec[part];
  },
  withPart(spec, part, value) {
    return part === 'all' ? value : { ...spec, [part]: value };
  },
  partOptions(level, part) {
    if (part === 'all') return this.hypotheses(1);
    return DIALS;
  },
  partText(part, value) {
    return part === 'all' ? this.describe(value) : dialText(part, value);
  },
  partKey: (value) => JSON.stringify(value),

  hint(spec) {
    if (spec.c && spec.s) return 'Schau dir jedes Merkmal einzeln an: erst die Farbe, dann die Form.';
    const d = spec.c || spec.s;
    const what = spec.c ? 'Farbe' : 'Form';
    return d.k === 'all'
      ? `Schau dir alle Ergebnisse an: Welche ${what} haben sie?`
      : `Ändert sich jede ${what} oder nur eine einzige?`;
  },

  interesting: (spec, x) => itemKey(property.apply(spec, x)) !== itemKey(x),

  lab(spec, level, rng) {
    return itemLab(this, spec, level, rng, { pool: this.domain(), size: 8, interesting: (x) => this.interesting(spec, x) });
  },
  predict(spec, level, tests, rng) {
    return itemPredict(this, spec, level, tests, rng, this.domain().filter((x) => this.interesting(spec, x)));
  },

  /** The door wants a target item; exactly one item in the crate turns into it. */
  makeApply(spec, level, rng) {
    const items = this.domain();
    for (let i = 0; i < 200; i++) {
      const x = rng.pick(items.filter((y) => this.interesting(spec, y)));
      const target = this.apply(spec, x);
      const others = items.filter((y) => outKey(this.apply(spec, y)) !== outKey(target) && outKey(y) !== outKey(target));
      if (others.length < 4) continue;
      // The target itself is a tempting wrong answer when the machine would change it.
      const trap = items.find((y) => outKey(y) === outKey(target) && outKey(this.apply(spec, y)) !== outKey(target));
      const rest = rng.sample(others.filter((y) => !trap || outKey(y) !== outKey(trap)), trap ? 3 : 4);
      return { target, candidates: rng.shuffle([x, ...(trap ? [trap] : []), ...rest]) };
    }
    throw new Error('no property puzzle');
  },
  check(spec, puzzle, answer) {
    const output = this.apply(spec, answer);
    return { ok: outKey(output) === outKey(puzzle.target), output };
  },
};
