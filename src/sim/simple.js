// The simplest machines: the lever and the ramp. No moving parts to build, one choice to make.
// All lengths in metres, all weights in kg. A child pushes with `strength` kg at most.

/**
 * Lever: a plank of `fields` equal fields. The load sits on the left end, the child pushes on
 * the right end. The fulcrum stone goes under the plank at slot p (1 .. fields-1, counted from
 * the load). Load arm = p fields, your arm = fields - p fields.
 */
export function leverForce(p, slot) {
  const mine = p.fields - slot;
  return (p.weight * slot) / mine;
}

/**
 * Ramp: a board from the sand up to a step `height` high. There is only `space` metres of sand
 * in front of the step. A board of length L needs sqrt(L² - h²) metres of sand and makes the
 * push weight × h / L.
 */
export function rampRun(L, h) {
  return Math.sqrt(L * L - h * h);
}
export function rampForce(p, L) {
  return (p.weight * p.height) / L;
}

/**
 * Wheel and axle (a well winch): the rope winds on an axle of radius `axle` cm, you turn a crank
 * of length L cm. Push = weight × axle / L. A wall stands `room` cm away, so a longer crank hits it.
 */
export const wheelForce = (p, L) => (p.weight * p.axle) / L;

/**
 * One-sided lever, the wheelbarrow: the wheel is the pivot, the load lies d pieces from it and the
 * hands hold the handles `length` pieces from it. Lift = weight × d : length.
 */
export const barrowForce = (p, d) => (p.weight * d) / p.length;

/**
 * Wedge: a ramp you push. Pushed in by its length l, it lifts the load by its back height h.
 * Push = weight × h : l. It needs l of room behind the load (`space`), or it hits the wall.
 */
export const wedgeForce = (p, l) => (p.weight * p.height) / l;

/**
 * Two machines in a chain: a boat goes up a ramp (length L, height h) pulled by a pulley block with
 * n strands. The ramp divides by L : h, the pulley block by n, so the parts multiply:
 * pull = weight × h : L : n. The rope you pull is L × n long.
 */
export const slipForce = (p, n) => (p.weight * p.height) / p.length / n;
export const slipRope = (p, n) => p.length * n;

/** Pulleys: n rope strands carry the load. Pull = weight / n, rope needed = height × n. */
export const pulleyForce = (p, n) => p.weight / n;
export const pulleyRope = (p, n) => p.height * n;

/** Gears in a row: neighbours turn the other way, so the last one turns your way when the count is odd. */
export const lastTurnsSame = (n) => n % 2 === 1;

/** One gear driving another: [driver teeth, driven teeth]. Force grows by driven / driver. */
export const gearPairForce = (p, [a, b]) => (p.weight * a) / b;

/** Differential pulley: force = load × (R − r) : (2 × R). */
export const diffForce = (p, c) => {
  const [R, r] = p.combos[c];
  return (p.weight * (R - r)) / (2 * R);
};
/** Rack and pinion: force at the crank = load × gear radius : crank length. */
export const rackForce = (p, c) => {
  const [R, r] = p.combos[c];
  return (p.weight * r) / R;
};
/** Gears then belt: crank gear a teeth drives b, a pulley c cm on b's axle drives the drum pulley d cm. */
export const chainForce = (p, c) => {
  const [a, b, cc, d] = p.combos[c];
  return (p.weight * a * cc) / (b * d);
};
const ok = (force, extra = {}) => ({ ok: true, why: null, force, ...extra });
const bad = (why, force, extra = {}) => ({ ok: false, why, force, ...extra });

/** What happens when the child tries `choice`: { ok, why, force, ... }. why: none | heavy | nofit | short | wrongway */
export function tryIt(p, choice) {
  if (choice == null) return { ok: false, why: 'none', force: 0 };
  if (p.kind === 'choose') {
    // which machine helps? Each option is a machine set up well; it can still miss the goal
    const q = p.options[choice];
    const out = tryIt(q, q.pick);
    return q.fail && out.ok ? { ...out, ok: false, why: q.fail } : out;
  }
  const strong = (f) => f <= p.strength + 1e-9;
  switch (p.kind) {
    case 'lever': {
      const force = leverForce(p, choice);
      const ratio = (p.fields - choice) / choice;
      if (!strong(force)) return bad('heavy', force, { ratio });
      // with numbers: the block should rise as high as it can, so the closest spot is not enough
      if (p.calc && choice < p.solution) return bad('low', force, { ratio });
      return ok(force, { ratio });
    }
    case 'ramp': {
      const run = rampRun(choice, p.height);
      const force = rampForce(p, choice);
      if (run > p.space + 1e-9) return bad('nofit', force, { run });
      return strong(force) ? ok(force, { run }) : bad('heavy', force, { run });
    }
    case 'wheel': {
      const force = wheelForce(p, choice);
      if (choice > p.room + 1e-9) return bad('nofit', force, { run: choice / 100 });
      return strong(force) ? ok(force) : bad('heavy', force);
    }
    case 'pulley': {
      const force = pulleyForce(p, choice);
      const rope = pulleyRope(p, choice);
      if (!strong(force)) return bad('heavy', force, { rope });
      if (rope > p.rope + 1e-9) return bad('short', force, { rope });
      return ok(force, { rope });
    }
    case 'barrow': {
      const force = barrowForce(p, choice);
      return strong(force) ? ok(force) : bad('heavy', force);
    }
    case 'wedge': {
      const force = wedgeForce(p, choice);
      if (choice > p.space + 1e-9) return bad('nofit', force);
      return strong(force) ? ok(force) : bad('heavy', force);
    }
    case 'slip': {
      const force = slipForce(p, choice);
      const rope = slipRope(p, choice);
      if (!strong(force)) return bad('heavy', force, { rope });
      if (rope > p.rope + 1e-9) return bad('short', force, { rope });
      return ok(force, { rope });
    }
    case 'jet': {
      // a fire needs fuel and oxygen; a jet takes oxygen from the air, a rocket carries it
      if (p.calc) {
        const want = p.fuel * p.ratio;
        return choice === want ? ok(0) : bad(choice < want ? 'few' : 'many', 0);
      }
      const c = p.combos[choice];
      if (c === 'jet') return p.mode === 'fly' ? bad('thin', 0) : ok(0); // air runs out high up
      const fuel = c.includes('F');
      const oxy = c.includes('O') || (p.mode === 'fire' && c.includes('A'));
      if (!fuel) return bad('nofuel', 0);
      if (!oxy) return bad('nooxy', 0);
      return ok(0);
    }
    case 'recoil': {
      // recoil: what is pushed backwards pushes back forwards (Newton's third law)
      if (p.calc) {
        const want = (p.sack * p.v) / p.mass; // momentum: sack × speed = child × speed
        return choice === want ? ok(0) : bad(choice < want ? 'few' : 'many', 0);
      }
      const c = p.combos[choice];
      if (p.mode === 'lab') return c === 'ok' ? ok(0) : bad(c, 0); // balloon lab: each choice is one observation
      if (p.mode === 'balloon') return c === 'back' ? ok(0) : bad(c === 'front' ? 'backward' : 'down', 0);
      // water rocket: about a third of water flies highest
      return c === 'drittel' ? ok(0) : bad(c === 'leer' ? 'weak' : c === 'halb' ? 'low' : 'heavy', 0);
    }
    case 'differ': {
      // differential: the cage turns as often as the average of both wheels
      if (p.calc) {
        const want = 2 * p.cage - p.inner;
        return choice === want ? ok(0) : bad(choice === p.cage ? 'same' : choice < want ? 'few' : 'many', 0);
      }
      const [inner, outer] = p.combos[choice]; // left curve: inner = left wheel
      if (inner === outer) return bad('scrape', 0); // rigid: the inner wheel must slide
      if (inner > outer) return bad('veer', 0); // turns the wrong way
      if (inner === 0) return bad('tight', 0); // spins around the standing wheel
      return ok(0);
    }
    case 'otto': {
      // four-stroke engine. calc: count power strokes for p.turns crank turns (one per 2 turns).
      if (p.calc) return choice === p.turns / 2 ? ok(0) : bad(choice < p.turns / 2 ? 'few' : 'many', 0);
      const seq = p.combos[choice];
      if (p.target) return seq === p.target ? ok(0) : bad(`s${seq}`, 0); // which stroke gives the force?
      // order: intake A, compression V, power P, exhaust X
      if (seq === 'AVPX') return ok(0);
      const iP = seq.indexOf('P');
      if (seq.indexOf('X') < iP || seq.indexOf('A') > iP) return bad('nofuel', 0); // nothing left to burn
      return bad('weak', 0); // burns before it is squeezed together: only a weak puff
    }
    case 'crank': {
      // crank drive: the piston travels 2 × crank radius. combos: [crank radius cm, flywheel]
      const [r, fly] = p.combos[choice];
      if (r === 0) return bad('heavy', 0); // the rod pushes straight at the axle: nothing turns
      if (2 * r > p.stroke + 1e-9) return bad('nofit', 0); // the piston would hit the end of the cylinder
      if (!fly) return bad('heavy', 0); // stops at dead centre
      if (2 * r < p.stroke - 1e-9) return bad('slow', 0); // turns, but uses only part of the cylinder
      return ok(0);
    }
    case 'piston': {
      // steam presses on every cm² of the piston: force = pressure × area. Here the piston must beat the load.
      const [A, pr] = p.combos[choice];
      const force = A * pr;
      if (p.maxP && pr > p.maxP) return bad('nofit', force);
      if (force < p.weight - 1e-9) return bad('heavy', force);
      if (p.calc && A > p.combos[p.solution][0]) return bad('slow', force);
      return ok(force);
    }
    case 'diff': {
      // differential pulley: two wheels R and r on one axle, an endless chain, one loose pulley
      const [R, r] = p.combos[choice];
      const force = diffForce(p, choice);
      const chain = (p.height * 2 * R) / (R - r);
      if (!strong(force)) return bad('heavy', force, { chain });
      if (p.chain && chain > p.chain + 1e-9) return bad('short', force, { chain });
      if (p.calc && r > p.combos[p.solution][1]) return bad('slow', force, { chain });
      return ok(force, { chain });
    }
    case 'potenz': {
      // n loose pulleys one after another: each halves the force and doubles the rope
      const k = 2 ** choice;
      const force = p.weight / k;
      const rope = p.height * k;
      if (!strong(force)) return bad('heavy', force, { rope });
      if (rope > p.rope + 1e-9) return bad('short', force, { rope });
      return ok(force, { rope });
    }
    case 'bevel': {
      // bevel gears carry the turning round a corner; flat gears on crossed axles cannot mesh
      const [a, b, how] = p.combos[choice];
      const force = (p.weight * a) / b;
      if (how === 'spur') return bad('nofit', force);
      if (how === 'R') return bad('wrongway', force);
      if (!strong(force)) return bad('heavy', force);
      if (p.calc && b > p.combos[p.solution][1]) return bad('slow', force);
      return ok(force);
    }
    case 'rack': {
      // a crank of R cm turns a small gear of r cm that pushes the toothed bar: turning becomes pushing
      const [R, r] = p.combos[choice];
      const force = rackForce(p, choice);
      if (p.wall && R > p.wall) return bad('nofit', force);
      if (!strong(force)) return bad('heavy', force);
      if (p.calc && r < p.combos[p.solution][1]) return bad('slow', force);
      return ok(force);
    }
    case 'chain': {
      // gears, then a belt on the same axle: both factors multiply
      const force = chainForce(p, choice);
      if (!strong(force)) return bad('heavy', force);
      if (p.calc && p.combos[choice][3] > p.combos[p.solution][3]) return bad('slow', force);
      return ok(force);
    }
    case 'gearsame': {
      const force = p.weight; // equal gears: the force stays the same
      return lastTurnsSame(choice) ? ok(force) : bad('wrongway', force);
    }
    case 'belt': {
      // a belt carries the turning over a distance; open it keeps the direction, crossed it turns the drum the other way
      const [ra, rb, crossed] = p.pairs[choice];
      const force = (p.weight * ra) / rb;
      if (crossed) return bad('wrongway', force);
      if (!strong(force)) return bad('heavy', force);
      if (p.calc && rb > p.pairs[p.solution][1]) return bad('slow', force);
      return ok(force);
    }
    case 'geardiff': {
      const pair = p.pairs[choice];
      const force = gearPairForce(p, pair);
      if (p.speed) {
        // speed: the load turns a : b times for each turn of the crank
        const v = pair[0] / pair[1];
        if (!strong(force)) return bad('heavy', force, { pair });
        if (v < p.speed - 1e-9) return bad('slow', force, { pair });
        if (p.calc && v > p.speed + 1e-9) return bad('fast', force, { pair });
        return ok(force, { pair });
      }
      // with numbers: take the smallest gear that is strong enough, a bigger one only makes it slower
      if (p.calc && strong(force) && pair[1] > p.pairs[p.solution][1]) return bad('slow', force, { pair });
      return strong(force) ? ok(force, { pair }) : bad('heavy', force, { pair });
    }
  }
  throw new Error(`unknown machine ${p.kind}`);
}

/** The prediction that matches an outcome. */
export const outcomeKey = (out) => (out.ok ? 'moves' : out.why);

/** Choices that work (for tests and the help ladder). */
export function solutions(p) {
  return p.choices.filter((c) => tryIt(p, c).ok);
}
