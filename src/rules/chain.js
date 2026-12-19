// Maschinen-Kette: two colour/shape machines one after the other. The child can test each
// machine alone or both together; the puzzle needs the chain worked out backwards.
import { property, randomDial } from './property.js';
import { allItems } from '../core/items.js';
import { outKey, separable } from '../core/hypotheses.js';
import { itemPredict, coveringSample } from './itemtasks.js';

const MODES = ['a', 'b', 'ab'];

export const chain = {
  id: 'chain',
  name: 'Maschinen-Kette',

  generate(level, rng) {
    // One machine for colour, one for shape, in random order, so the order matters only sometimes.
    const colour = { c: randomDial(rng), s: null };
    let shape = { c: null, s: randomDial(rng) };
    while (colour.c.k === 'all' && shape.s.k === 'all') shape = { c: null, s: randomDial(rng) };
    return rng.chance(0.5) ? { a: colour, b: shape } : { a: shape, b: colour };
  },

  hypotheses() {
    const one = property.hypotheses(1);
    const out = [];
    for (const a of one) for (const b of one) out.push({ a, b });
    return out;
  },

  domain() {
    return allItems(false).flatMap((x) => MODES.map((m) => ({ m, x })));
  },

  apply(spec, input) {
    const { m, x } = input;
    if (m === 'a') return property.apply(spec.a, x);
    if (m === 'b') return property.apply(spec.b, x);
    return property.apply(spec.b, property.apply(spec.a, x));
  },

  describe: (spec) => `Maschine 1: ${property.describe(spec.a)} Maschine 2: ${property.describe(spec.b)}`,

  parts: () => [
    { id: 'a', label: 'Maschine 1' },
    { id: 'b', label: 'Maschine 2' },
  ],
  partOf: (spec, part) => spec[part],
  withPart: (spec, part, value) => ({ ...spec, [part]: value }),
  partOptions: () => property.hypotheses(1),
  partText: (part, value) => property.describe(value),
  partKey: (value) => JSON.stringify(value),

  hint: () => 'Teste jede Maschine erst allein. Dann weißt du, was jede einzelne macht.',
  interesting: (spec, input) => outKey(chain.apply(spec, input)) !== outKey(input.x),

  /** Six items; each can go into machine 1, machine 2 or through both. */
  lab(spec, level, rng) {
    const hyps = this.hypotheses();
    const domain = this.domain();
    for (let i = 0; i < 400; i++) {
      const items = coveringSample(rng, allItems(false), 7);
      const inputs = items.flatMap((x) => MODES.map((m) => ({ m, x })));
      if (!separable(this, spec, hyps, inputs, domain)) continue;
      const demos = items.map((x) => ({ m: 'ab', x })).filter((inp) => this.interesting(spec, inp));
      if (!demos.length) continue;
      return { inputs, items, demo: rng.pick(demos) };
    }
    throw new Error('no chain lab');
  },
  predict(spec, level, tests, rng) {
    const pool = this.domain().filter((inp) => inp.m === 'ab' && this.interesting(spec, inp));
    return itemPredict(this, spec, level, tests, rng, pool);
  },

  /** A target at the end of the chain; one item in the crate gets there. Worked out backwards. */
  makeApply(spec, level, rng) {
    const items = allItems(false);
    const through = (x) => this.apply(spec, { m: 'ab', x });
    const swapped = (x) => property.apply(spec.a, property.apply(spec.b, x));
    for (let i = 0; i < 200; i++) {
      const x = rng.pick(items);
      const target = through(x);
      if (outKey(target) === outKey(x)) continue;
      const wrong = items.filter((y) => outKey(through(y)) !== outKey(target));
      // A trap for children who run the machines in the wrong order.
      const trap = wrong.find((y) => outKey(swapped(y)) === outKey(target));
      const rest = rng.sample(wrong.filter((y) => y !== trap), trap ? 3 : 4);
      if (rest.length < 3) continue;
      return { target, candidates: rng.shuffle([x, ...(trap ? [trap] : []), ...rest]), middle: property.apply(spec.a, x) };
    }
    throw new Error('no chain puzzle');
  },
  check(spec, puzzle, answer) {
    const middle = property.apply(spec.a, answer);
    const output = property.apply(spec.b, middle);
    return { ok: outKey(output) === outKey(puzzle.target), output, middle };
  },
};
