// Türsteher-Frosch: lets some things through and sends the rest back.
// Level 1: one property. Level 2: two properties at once (AND). Level 3: NOT and OR.
import { COLORS, SHAPES, allItems } from '../core/items.js';
import { itemLab, itemPredict } from './itemtasks.js';

const ATTRS = { c: 4, s: 4, z: 2 };
const atoms = [];
for (const a of Object.keys(ATTRS)) for (let v = 0; v < ATTRS[a]; v++) atoms.push({ op: 'is', a, v });

function test(p, x) {
  switch (p.op) {
    case 'is': return x[p.a] === p.v;
    case 'not': return !test(p.p, x);
    case 'and': return test(p.p[0], x) && test(p.p[1], x);
    case 'or': return test(p.p[0], x) || test(p.p[1], x);
  }
  return false;
}

function atomText(p) {
  if (p.a === 'c') return COLORS[p.v].name;
  if (p.a === 'z') return p.v ? 'groß' : 'klein';
  return SHAPES[p.v].name;
}
function text(p) {
  switch (p.op) {
    case 'is':
      if (p.a === 's') return `Nur ${SHAPES[p.v].pl} dürfen durch.`;
      return `Nur ${atomText(p)}e Dinge dürfen durch.`;
    case 'not':
      if (p.p.a === 's') return `Alles außer ${SHAPES[p.p.v].pl}n darf durch.`;
      return `Alles, was nicht ${atomText(p.p)} ist, darf durch.`;
    case 'and': return `Nur was ${atomText(p.p[0])} UND ${atomText(p.p[1])} ist, darf durch.`;
    case 'or': return `Was ${atomText(p.p[0])} ODER ${atomText(p.p[1])} ist, darf durch.`;
  }
  return '';
}

function pairs(op) {
  const out = [];
  for (let i = 0; i < atoms.length; i++)
    for (let j = i + 1; j < atoms.length; j++) if (atoms[i].a !== atoms[j].a) out.push({ op, p: [atoms[i], atoms[j]] });
  return out;
}
const HYPS = {
  1: atoms,
  2: [...atoms, ...pairs('and')],
  3: [...atoms, ...pairs('and'), ...atoms.map((p) => ({ op: 'not', p })), ...pairs('or')],
};

export const gate = {
  id: 'gate',
  name: 'Türsteher-Frosch',

  generate(level, rng) {
    if (level <= 1) return rng.pick(atoms.filter((a) => a.a !== 'z' || rng.chance(0.3)));
    if (level === 2) return rng.pick(pairs('and'));
    return rng.chance(0.5) ? { op: 'not', p: rng.pick(atoms.filter((a) => a.a !== 'z')) } : rng.pick(pairs('or'));
  },
  hypotheses: (level) => HYPS[Math.min(3, Math.max(1, level))],
  domain: () => allItems(true),
  apply: (spec, x) => test(spec, x),
  describe: (spec) => text(spec),

  parts: () => [{ id: 'all', label: 'Die Regel des Froschs' }],
  partOf: (spec) => spec,
  withPart: (spec, part, value) => value,
  partOptions(level) { return this.hypotheses(level); },
  partText: (part, value) => text(value),
  partKey: (value) => JSON.stringify(value),

  hint(spec) {
    if (spec.op === 'and') return 'Vergleiche, was durchkommt: Haben sie zwei Dinge gemeinsam?';
    if (spec.op === 'or') return 'Manche kommen aus verschiedenen Gründen durch. Gibt es zwei Gruppen?';
    if (spec.op === 'not') return 'Schau lieber auf die, die NICHT durchkommen. Was haben die gemeinsam?';
    return 'Was haben alle gemeinsam, die durchkommen?';
  },
  interesting: () => true,

  lab(spec, level, rng) {
    const passes = (xs) => xs.filter((x) => test(spec, x)).length;
    return itemLab(this, spec, level, rng, {
      pool: this.domain(),
      size: level <= 1 ? 8 : 10,
      accept: (xs) => passes(xs) >= Math.min(2, passes(this.domain())) && xs.length - passes(xs) >= 3,
      interesting: (x) => test(spec, x),
    });
  },
  predict(spec, level, tests, rng) {
    return itemPredict(this, spec, level, tests, rng, this.domain());
  },

  /** Four things wait at the gate; only one of them may pass. Which one goes first? */
  makeApply(spec, level, rng) {
    const items = this.domain();
    const yes = items.filter((x) => test(spec, x));
    const no = items.filter((x) => !test(spec, x));
    return { target: true, candidates: rng.shuffle([rng.pick(yes), ...rng.sample(no, 3)]) };
  },
  check(spec, puzzle, answer) {
    const output = test(spec, answer);
    return { ok: output === puzzle.target, output };
  },
};
