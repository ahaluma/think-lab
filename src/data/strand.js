// Werkzeug-Strand: the first and easiest island. Two of the oldest machines in the world.
// Each puzzle has one choice to make; real sizes, real weights.
export const STRAND = [
  {
    // The very easiest version: three ready pictures, one clear difference (where the wooden block lies).
    id: 'e1',
    stage: 1,
    kind: 'lever',
    load: 'rock',
    weight: 60,
    strength: 15,
    fields: 10,
    cards: true, // pick one of a few picture cards instead of tapping anywhere
    choices: [2, 5, 8], // near the stone block, in the middle, near your hands
    solution: 2,
    concept: true,
    predict: ['heavy', 'moves'],
  },
  {
    id: 's1',
    stage: 2,
    kind: 'lever',
    load: 'rock',
    weight: 60, // a stone block, about 45 × 30 × 20 cm
    strength: 15, // what a child can push down
    fields: 10, // plank 2.5 m; the wooden block can go at any of 9 spots, 25 cm apart
    choices: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    solution: 1, // 25 cm and 50 cm from the stone both work; 25 cm is easiest
    concept: true, // no numbers in the task: the child finds the idea first, the numbers come in the explanation
    predict: ['heavy', 'moves'],
  },
  {
    // Step 3 of the lever: real numbers. The block should rise as high as it can, and it rises
    // higher the farther the wooden block lies from it, but then it gets heavier. Work out the spot.
    id: 'c1',
    stage: 3,
    kind: 'lever',
    load: 'rock',
    weight: 60,
    strength: 15,
    fields: 10,
    calc: true, // numbers are shown; the child picks a number of plank pieces
    choices: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    solution: 2, // 60 kg × 2 : 8 = 15 kg, exactly what you can push; 1 piece works but lifts too little
    predict: ['heavy', 'moves'],
  },
  {
    id: 's2',
    stage: 2,
    kind: 'ramp',
    load: 'barrel',
    weight: 60,
    strength: 20,
    height: 1, // the jetty is 1 m above the sand
    space: 4, // 4 m of sand between the rocks and the jetty
    choices: [2, 3, 5], // board lengths in m: 2 m is too steep, 5 m does not fit
    solution: 3,
    predict: ['heavy', 'moves', 'nofit'],
    concept: true,
  },
  {
    // Ramp, stage 1: three pictures, only the board differs.
    id: 'e2',
    stage: 1,
    kind: 'ramp',
    load: 'barrel',
    weight: 60,
    strength: 20,
    height: 1,
    space: 4,
    cards: true,
    choices: [2, 3, 5],
    solution: 3,
    concept: true,
    predict: ['heavy', 'moves', 'nofit'],
  },
  {
    // Ramp, stage 3: real numbers. How long must the board be?
    id: 'c2',
    stage: 3,
    kind: 'ramp',
    load: 'barrel',
    weight: 60,
    strength: 15,
    height: 1,
    space: 4,
    calc: true,
    choices: [2, 3, 4, 5, 6], // 60 kg × 1 m : 4 m = 15 kg; 3 m is too heavy, 5 m does not fit
    solution: 4,
    predict: ['heavy', 'moves', 'nofit'],
  },
  {
    // Final task of the island: which machine helps here? The barrel must go up onto the jetty and stay
    // there. A lever lifts it only a little; a ramp brings it all the way up.
    id: 'f1',
    stage: 'final',
    kind: 'choose',
    cards: true,
    choices: ['lever', 'ramp'],
    solution: 'ramp',
    show: 'ramp',
    concept: true,
    options: {
      lever: { id: 'f1', kind: 'lever', load: 'barrel', weight: 60, strength: 15, fields: 10, choices: [2], pick: 2, fail: 'low', concept: true, cards: true },
      ramp: { id: 'f1', kind: 'ramp', load: 'barrel', weight: 60, strength: 20, height: 1, space: 4, choices: [3], pick: 3, concept: true },
    },
    strength: 20,
    predict: ['heavy', 'moves'],
  },
  {
    // Wheel, stage 1: three pictures, only the crank differs.
    id: 'e3',
    stage: 1,
    kind: 'wheel',
    load: 'bucket',
    weight: 30,
    strength: 12,
    axle: 10,
    room: 40,
    cards: true,
    choices: [20, 30, 50],
    solution: 30,
    concept: true,
    predict: ['heavy', 'moves', 'nofit'],
  },
  {
    // Pulley, stage 1: three pictures, only the pulleys differ.
    id: 'e4',
    stage: 1,
    kind: 'pulley',
    load: 'sack',
    weight: 40,
    strength: 25,
    height: 3,
    rope: 8,
    cards: true,
    choices: [1, 2, 4],
    solution: 2,
    concept: true,
    predict: ['heavy', 'moves', 'short'],
  },
  {
    // Wheel, stage 3: real numbers. 40 kg × 10 cm : 40 cm = 10 kg; 30 cm too heavy, 50 cm hits the wall.
    id: 'c3',
    stage: 3,
    kind: 'wheel',
    load: 'bucket',
    weight: 40,
    strength: 10,
    axle: 10,
    room: 45,
    calc: true,
    choices: [20, 30, 40, 50, 60],
    solution: 40,
    predict: ['heavy', 'moves', 'nofit'],
  },
  {
    // Pulley, stage 3: real numbers. 60 kg : 2 = 30 kg is just enough, and 2 × 3 m = 6 m of rope fits;
    // with 4 strands it is lighter but needs 12 m of rope.
    id: 'c4',
    stage: 3,
    kind: 'pulley',
    load: 'sack',
    weight: 60,
    strength: 30,
    height: 3,
    rope: 8,
    calc: true,
    choices: [1, 2, 4],
    solution: 2,
    predict: ['heavy', 'moves', 'short'],
  },
  {
    // Final task: crank or pulley? The shed is narrow, a crank would hit the wall; a loose pulley works.
    id: 'f2',
    stage: 'final',
    kind: 'choose',
    cards: true,
    choices: ['wheel', 'pulley'],
    solution: 'pulley',
    show: 'pulley',
    concept: true,
    options: {
      wheel: { id: 'f2', kind: 'wheel', load: 'bucket', weight: 30, strength: 12, axle: 10, room: 20, choices: [30], pick: 30, concept: true },
      pulley: { id: 'f2', kind: 'pulley', load: 'sack', weight: 40, strength: 25, height: 3, rope: 8, choices: [2], pick: 2, concept: true },
    },
    strength: 25,
    predict: ['heavy', 'moves'],
  },
  {
    id: 's3',
    stage: 2,
    kind: 'wheel',
    load: 'bucket',
    weight: 30, // a bucket full of water
    strength: 12,
    axle: 10, // the rope winds on an axle 10 cm thick (radius)
    room: 40, // the wall is 40 cm from the axle
    choices: [20, 30, 50], // crank length in cm
    solution: 30,
    predict: ['heavy', 'moves', 'nofit'],
    concept: true,
  },
  {
    id: 's4',
    stage: 2,
    kind: 'pulley',
    load: 'sack',
    weight: 40,
    strength: 25,
    height: 3, // the treehouse floor is 3 m up
    rope: 8, // the rope is 8 m long
    choices: [1, 2, 4], // rope strands: fixed pulley, loose pulley, pulley block
    solution: 2,
    predict: ['heavy', 'moves', 'short'],
    concept: true,
  },
  {
    id: 's5',
    kind: 'gearsame',
    load: 'mill',
    weight: 10,
    strength: 12,
    choices: [2, 3, 4], // equal gears in a row, the crank sits on the first, the mill on the last
    solution: 3,
    predict: ['moves', 'wrongway'],
    concept: true,
  },
  {
    id: 's6',
    stage: 1,
    line: 'kraft',
    cards: true,
    kind: 'geardiff',
    load: 'flour',
    weight: 36,
    strength: 12,
    pairs: { up: [8, 24], same: [16, 16], down: [24, 8] }, // [gear on the crank, gear on the drum] in teeth
    choices: ['down', 'same', 'up'],
    solution: 'up',
    predict: ['heavy', 'moves'],
    concept: true,
  },
  {
    // Gears for speed, stage 1: the light basket must go up 3× as fast as you crank.
    id: 'e6',
    stage: 1,
    line: 'tempo',
    cards: true,
    kind: 'geardiff',
    load: 'flour',
    weight: 3,
    strength: 12,
    speed: 3,
    pairs: { up: [8, 24], same: [16, 16], down: [24, 8] },
    choices: ['up', 'same', 'down'],
    solution: 'down',
    predict: ['slow', 'moves'],
    concept: true,
  },
  {
    // Gears for strength, stage 3: the small gear has 8 teeth. How many does the big one need?
    // 60 kg × 8 : 24 = 20 kg. 16 is too heavy; 32 also works but is slower than needed.
    id: 'c5',
    stage: 3,
    line: 'kraft',
    calc: true,
    kind: 'geardiff',
    load: 'flour',
    weight: 60,
    strength: 20,
    pairs: { 16: [8, 16], 24: [8, 24], 32: [8, 32], 40: [8, 40] },
    choices: [16, 24, 32, 40],
    solution: 24,
    predict: ['heavy', 'moves'],
  },
  {
    // Gears for speed, stage 3: the crank gear has 24 teeth; the drum must turn 3× per crank turn.
    id: 'c6',
    stage: 3,
    line: 'tempo',
    calc: true,
    kind: 'geardiff',
    load: 'flour',
    weight: 3,
    strength: 12,
    speed: 3,
    pairs: { 6: [24, 6], 8: [24, 8], 12: [24, 12], 24: [24, 24] },
    choices: [6, 8, 12, 24],
    solution: 8,
    predict: ['slow', 'moves'],
  },
  {
    // Final task: strength or speed? The lifebuoy is light but must go up fast.
    id: 'f3',
    stage: 'final',
    kind: 'choose',
    cards: true,
    choices: ['kraft', 'tempo'],
    solution: 'tempo',
    show: 'tempo',
    concept: true,
    options: {
      kraft: { id: 'f3', kind: 'geardiff', load: 'flour', weight: 3, strength: 12, speed: 3, pairs: { up: [8, 24] }, choices: ['up'], pick: 'up', concept: true },
      tempo: { id: 'f3', kind: 'geardiff', load: 'flour', weight: 3, strength: 12, speed: 3, pairs: { down: [24, 8] }, choices: ['down'], pick: 'down', concept: true },
    },
    strength: 12,
    predict: ['slow', 'moves'],
  },
];

// ---------------------------------------------------------------- the quarry: pulley block and belt
// Pulley block (line: rope and pulley, the next step after the loose pulley) and belt drive (line:
// wheel and gears, the next step after two gears). Stone blocks are heavy, so more rope strands.
const BELT_PAIRS = { same: [10, 10, false], up: [10, 30, false], down: [30, 10, false], cross: [10, 30, true] };
STRAND.push(
  {
    id: 'e7', stage: 1, line: 'flaschenzug', kind: 'pulley', place: 'quarry', load: 'stone', cards: true, concept: true,
    weight: 80, strength: 25, height: 3, rope: 14, choices: [1, 2, 4], solution: 4,
  },
  {
    id: 'e8', stage: 1, line: 'riemen', kind: 'belt', load: 'stone', cards: true, concept: true,
    weight: 60, strength: 25, pairs: BELT_PAIRS, choices: ['up', 'down', 'cross'], solution: 'up',
  },
  {
    id: 's7', stage: 2, line: 'flaschenzug', kind: 'pulley', place: 'quarry', load: 'stone', concept: true, layout: 'stacked',
    weight: 96, strength: 16, height: 3, rope: 20, choices: [2, 4, 6, 8], solution: 6, // 96 : 6 = 16 kg, 18 m of rope; 8 strands need 24 m
  },
  {
    id: 's8', stage: 2, line: 'riemen', kind: 'belt', load: 'stone', concept: true,
    weight: 60, strength: 25, pairs: BELT_PAIRS, choices: ['same', 'down', 'up', 'cross'], solution: 'up',
  },
  {
    id: 'c7', stage: 3, line: 'flaschenzug', kind: 'pulley', place: 'quarry', load: 'stone', calc: true,
    weight: 96, strength: 24, height: 3, rope: 14, choices: [2, 4, 6], solution: 4, // 6 strands need 18 m
  },
  {
    id: 'c8', stage: 3, line: 'riemen', kind: 'belt', load: 'stone', calc: true,
    weight: 90, strength: 30,
    pairs: { 20: [10, 20, false], 30: [10, 30, false], 40: [10, 40, false], 50: [10, 50, false] },
    choices: [20, 30, 40, 50], solution: 30,
  },
  {
    // Final task: a 100 kg block out of the pit. The belt doubles your strength, the pulley block quarters the load.
    id: 'f4', stage: 'final', kind: 'choose', cards: true, concept: true, choices: ['riemen', 'flaschenzug'], solution: 'flaschenzug', show: 'flaschenzug',
    options: {
      riemen: { id: 'f4', kind: 'belt', load: 'stone', weight: 100, strength: 25, pairs: { up: [10, 20, false] }, choices: ['up'], pick: 'up', concept: true },
      flaschenzug: { id: 'f4', kind: 'pulley', place: 'quarry', load: 'stone', weight: 100, strength: 25, height: 3, rope: 14, choices: [4], pick: 4, concept: true },
    },
    strength: 25,
  },
);

// Island 5, Hebel-Hügel, part 1: the one-sided lever (wheelbarrow). The wedge follows.
STRAND.push(
  {
    // Stage 1: three pictures, only the place of the sack differs. 60 kg × 1 : 6 = 10 kg.
    id: 'e9', stage: 1, kind: 'barrow', load: 'sack', cards: true, concept: true,
    weight: 60, strength: 20, length: 6, choices: [1, 3, 5], solution: 1,
  },
  {
    // Stage 2: put the firewood roughly where it is light enough. Near the wheel works, the middle does not.
    id: 's9', stage: 2, kind: 'barrow', load: 'wood', concept: true,
    weight: 72, strength: 30, length: 6, choices: [1, 2, 3, 4, 5], solution: 1, // 12 kg, 24 kg ok; 36 kg too heavy
  },
  {
    // Stage 3: how far from the wheel may the sack lie at most? 60 × ? : 6 = 20, so 2 pieces.
    id: 'c9', stage: 3, kind: 'barrow', load: 'sack', calc: true,
    weight: 60, strength: 20, length: 6, choices: [2, 3, 4, 5], solution: 2,
  },
  // Part 2: the wedge, a ramp you push. Lifts a stone block by its back height (10 cm).
  {
    // Stage 1: steep, middle or flat? 80 kg × 10 : 20 = 40 kg too heavy, : 40 = 20 kg ok, 80 cm hits the wall.
    id: 'e10', stage: 1, kind: 'wedge', load: 'rock', cards: true, concept: true,
    weight: 80, strength: 25, height: 10, space: 50, choices: [20, 40, 80], solution: 40,
  },
  {
    // Stage 2: pick a wedge from the crate. 120 kg × 10 : 40 = 30 kg; 60 cm does not fit.
    id: 's10', stage: 2, kind: 'wedge', load: 'rock', concept: true,
    weight: 120, strength: 30, height: 10, space: 50, choices: [10, 20, 40, 60], solution: 40,
  },
  {
    // Stage 3: 90 kg × 10 cm : ? = 30 kg, so 30 cm; 35 cm of room to the wall.
    id: 'c10', stage: 3, kind: 'wedge', load: 'rock', calc: true,
    weight: 90, strength: 30, height: 10, space: 35, choices: [20, 30, 40, 60], solution: 30,
  },
  {
    // Final task: a stone step lies flat on the ground and must come up 10 cm. A barrow can't get under it.
    id: 'f5', stage: 'final', kind: 'choose', cards: true, concept: true, choices: ['barrow', 'wedge'], solution: 'wedge', show: 'wedge',
    options: {
      barrow: { id: 'f5', kind: 'barrow', load: 'sack', weight: 100, strength: 25, length: 6, choices: [1], pick: 1, fail: 'nofit', concept: true },
      wedge: { id: 'f5', kind: 'wedge', load: 'rock', weight: 100, strength: 25, height: 10, space: 50, choices: [40], pick: 40, concept: true },
    },
    strength: 25,
  },
);
// Island 6, Werft: two machines in one chain. Part 1: ramp and pulley block together (the slipway).
STRAND.push(
  {
    // Stage 1: only the number of strands differs. 240 kg × 2 : 8 = 60 kg on the ramp alone; : 4 strands = 15 kg.
    id: 'e11', stage: 1, kind: 'slip', load: 'boat', cards: true, concept: true,
    weight: 240, strength: 20, height: 2, length: 8, rope: 40, choices: [1, 2, 4], solution: 4,
  },
  {
    // Stage 2: enough strands, but the rope must reach. 3 strands: 20 kg and 24 m; 4 strands need 32 m.
    id: 's11', stage: 2, kind: 'slip', load: 'boat', concept: true,
    weight: 240, strength: 20, height: 2, length: 8, rope: 30, choices: [1, 2, 3, 4, 6], solution: 3,
  },
  {
    // Stage 3: 300 kg × 2 : 6 = 100 kg on the ramp; 100 : ? = 25, so 4 strands and 24 m of rope.
    id: 'c11', stage: 3, kind: 'slip', load: 'boat', calc: true,
    weight: 300, strength: 25, height: 2, length: 6, rope: 30, choices: [2, 3, 4, 6], solution: 4,
  },
);

// Island 6, Werft, part 2: gears, then a belt on the same axle (a chain of two transmissions) lifting the anchor.
// combos: [crank gear teeth, second gear teeth, small pulley cm on its axle, drum pulley cm]
STRAND.push(
  {
    // Stage 1: gears alone ×3 (45 kg), belt alone ×3 (45 kg), both ×9 (15 kg).
    id: 'e12', stage: 1, kind: 'chain', load: 'anchor', cards: true, concept: true,
    weight: 135, strength: 20, choices: ['gear', 'belt', 'both'], solution: 'both',
    combos: { gear: [8, 24, 10, 10], belt: [12, 12, 10, 30], both: [8, 24, 10, 30] },
  },
  {
    // Stage 2: both parts must go small → big. One part the wrong way round cancels the other.
    id: 's12', stage: 2, kind: 'chain', load: 'anchor', concept: true,
    weight: 135, strength: 20, choices: ['same', 'gearback', 'beltback', 'upup'], solution: 'upup',
    combos: { same: [12, 12, 10, 10], gearback: [24, 8, 10, 30], beltback: [8, 24, 30, 10], upup: [8, 24, 10, 30] },
  },
  {
    // Stage 3: gears 8 → 24 (×3). 180 kg : 30 kg = 6, so the belt must give ×2: 10 cm → 20 cm.
    id: 'c12', stage: 3, kind: 'chain', load: 'anchor', calc: true,
    weight: 180, strength: 30, choices: [10, 20, 30, 40], solution: 20,
    combos: { 10: [8, 24, 10, 10], 20: [8, 24, 10, 20], 30: [8, 24, 10, 30], 40: [8, 24, 10, 40] },
  },
  {
    // Final task: the anchor hangs straight down under the jetty. A ramp can't reach it; the gear chain can.
    id: 'f6', stage: 'final', kind: 'choose', cards: true, concept: true, choices: ['slip', 'chain'], solution: 'chain', show: 'chain',
    options: {
      slip: { id: 'f6', kind: 'slip', load: 'boat', weight: 180, strength: 20, height: 2, length: 6, rope: 40, choices: [4], pick: 4, fail: 'nofit', concept: true },
      chain: { id: 'f6', kind: 'chain', weight: 180, strength: 20, combos: { both: [8, 24, 10, 30] }, choices: ['both'], pick: 'both', concept: true },
    },
    strength: 20,
  },
);
// Island 7, Uhrturm, part 1: rack and pinion. Turning becomes pushing. combos: [crank length cm, gear radius cm]
STRAND.push(
  {
    // Stage 1: same crank, three gears. 120 kg × 5 : 40 = 15 kg; 10 cm: 30 kg; 20 cm: 60 kg.
    id: 'e13', stage: 1, kind: 'rack', load: 'gate', cards: true, concept: true,
    weight: 120, strength: 20, choices: ['small', 'mid', 'big'], solution: 'small',
    combos: { small: [40, 5], mid: [40, 10], big: [40, 20] },
  },
  {
    // Stage 2: crank and gear together, and a wall. The long crank would be easiest but hits the wall.
    id: 's13', stage: 2, kind: 'rack', load: 'gate', concept: true, wall: 30,
    weight: 120, strength: 30, choices: ['ks', 'kg', 'ls', 'lg'], solution: 'ks',
    combos: { ks: [20, 5], kg: [20, 10], ls: [40, 5], lg: [40, 10] },
  },
  {
    // Stage 3: 160 kg, you push 20 kg, crank 40 cm: 40 : r = 8, so r = 5 cm. 4 cm also works but needs more turns.
    id: 'c13', stage: 3, kind: 'rack', load: 'gate', calc: true,
    weight: 160, strength: 20, choices: [4, 5, 8, 10], solution: 5,
    combos: { 4: [40, 4], 5: [40, 5], 8: [40, 8], 10: [40, 10] },
  },
);
// Island 7, Uhrturm, part 2: bevel gears turn the turning round a corner. combos: [crank gear teeth, drum gear teeth, how]
// how: L = bevel gear on the left of the corner (the right way), R = on the right (turns the other way), spur = flat gears.
STRAND.push(
  {
    // Stage 1: flat gears on crossed axles don't mesh; big drives small is too heavy; small drives big: 90 × 10 : 30 = 30 kg.
    id: 'e14', stage: 1, kind: 'bevel', load: 'bell', cards: true, concept: true,
    weight: 90, strength: 30, choices: ['spur', 'up', 'down'], solution: 'up',
    combos: { spur: [10, 30, 'spur'], up: [10, 30, 'L'], down: [30, 10, 'L'] },
  },
  {
    // Stage 2: size and side. On the other side of the corner the drum turns the other way.
    id: 's14', stage: 2, kind: 'bevel', load: 'bell', concept: true,
    weight: 90, strength: 30, choices: ['same', 'down', 'upR', 'upL'], solution: 'upL',
    combos: { same: [20, 20, 'L'], down: [30, 10, 'L'], upR: [10, 30, 'R'], upL: [10, 30, 'L'] },
  },
  {
    // Stage 3: 120 kg, you pull 20 kg, 10 teeth at the crank: 120 : 20 = 6, so 60 teeth. 80 also works but is slower.
    id: 'c14', stage: 3, kind: 'bevel', load: 'bell', calc: true,
    weight: 120, strength: 20, choices: [20, 40, 60, 80], solution: 60,
    combos: { 20: [10, 20, 'L'], 40: [10, 40, 'L'], 60: [10, 60, 'L'], 80: [10, 80, 'L'] },
  },
  {
    // Final task: the bell must go right up under the roof. A toothed bar only pushes as far as it is long; a rope on a drum winds on and on.
    id: 'f7', stage: 'final', kind: 'choose', cards: true, concept: true, choices: ['rack', 'bevel'], solution: 'bevel', show: 'bevel',
    options: {
      rack: { id: 'f7', kind: 'rack', load: 'gate', weight: 90, strength: 30, combos: { x: [40, 10] }, choices: ['x'], pick: 'x', fail: 'nofit', concept: true },
      bevel: { id: 'f7', kind: 'bevel', load: 'bell', weight: 90, strength: 30, combos: { up: [10, 30, 'L'] }, choices: ['up'], pick: 'up', concept: true },
    },
    strength: 30,
  },
);
// Island 8, Hafenkran, part 1: power pulley. n loose pulleys one after another: force = load : 2^n, rope = height × 2^n.
STRAND.push(
  {
    // Stage 1: 1, 2 or 3 loose pulleys. 160 : 2 = 80, : 4 = 40, : 8 = 20 kg.
    id: 'e15', stage: 1, kind: 'potenz', load: 'crate', cards: true, concept: true,
    weight: 160, strength: 25, height: 2, choices: [1, 2, 3], solution: 3,
  },
  {
    // Stage 2: the rope is only 20 m. 2 pulleys: 40 kg and 12 m; 3 pulleys need 24 m.
    id: 's15', stage: 2, kind: 'potenz', load: 'crate', concept: true,
    weight: 160, strength: 40, height: 3, rope: 20, choices: [1, 2, 3, 4], solution: 2,
  },
  {
    // Stage 3: 240 kg, 30 kg, 2 m high, 20 m of rope. 240 : 8 = 30 kg with 16 m; 4 pulleys need 32 m.
    id: 'c15', stage: 3, kind: 'potenz', load: 'crate', calc: true,
    weight: 240, strength: 30, height: 2, rope: 20, choices: [1, 2, 3, 4], solution: 3,
  },
);
// Island 8, Hafenkran, part 2: differential pulley (chain hoist). combos: [big wheel cm, small wheel cm]
// force = load × (R − r) : (2R); chain pulled = height × 2R : (R − r)
STRAND.push(
  {
    // Stage 1: the closer the two wheels, the easier. 300 kg: 90, 60, 30 kg.
    id: 'e16', stage: 1, kind: 'diff', load: 'engine', cards: true, concept: true,
    weight: 300, strength: 30, height: 1, choices: ['big', 'mid', 'small'], solution: 'small',
    combos: { big: [10, 4], mid: [10, 6], small: [10, 8] },
  },
  {
    // Stage 2: but the closer, the more chain. 12 m of chain: 10/8 gives 20 kg and 10 m; 10/9 needs 20 m.
    id: 's16', stage: 2, kind: 'diff', load: 'engine', concept: true,
    weight: 200, strength: 25, height: 1, chain: 12, choices: ['a', 'b', 'c', 'd'], solution: 'c',
    combos: { a: [10, 5], b: [10, 6], c: [10, 8], d: [10, 9] },
  },
  {
    // Stage 3: 400 kg, 20 kg, big wheel 20 cm: 400 × (20 − r) : 40 = 20, so r = 18 cm. 19 cm works but is slower.
    id: 'c16', stage: 3, kind: 'diff', load: 'engine', calc: true,
    weight: 400, strength: 20, height: 1, choices: [12, 16, 18, 19], solution: 18,
    combos: { 12: [20, 12], 16: [20, 16], 18: [20, 18], 19: [20, 19] },
  },
  {
    // Final task: the engine must stay up while you let go of the chain. Only the chain hoist holds by itself.
    id: 'f8', stage: 'final', kind: 'choose', cards: true, concept: true, choices: ['potenz', 'diff'], solution: 'diff', show: 'diff',
    options: {
      potenz: { id: 'f8', kind: 'potenz', load: 'crate', weight: 160, strength: 25, height: 2, choices: [3], pick: 3, fail: 'nofit', concept: true },
      diff: { id: 'f8', kind: 'diff', load: 'engine', weight: 160, strength: 25, height: 1, combos: { s: [10, 8] }, choices: ['s'], pick: 's', concept: true },
    },
    strength: 25,
  },
);
// Island 9, Dampf-Insel, part 1: the steam piston. combos: [piston area cm², steam pressure kg per cm²]
// Here the steam does the work: the piston force (pressure × area) must be at least the load.
STRAND.push(
  {
    // Stage 1: same steam, three pistons. 5 × 20 = 100, 5 × 40 = 200, 5 × 80 = 400 kg against 300 kg.
    id: 'e17', stage: 1, kind: 'piston', load: 'hammer', cards: true, concept: true,
    weight: 300, choices: ['small', 'mid', 'big'], solution: 'big',
    combos: { small: [20, 5], mid: [40, 5], big: [80, 5] },
  },
  {
    // Stage 2: piston size and fire. Above 8 kg per cm² the safety valve opens, so more fire does not help.
    id: 's17', stage: 2, kind: 'piston', load: 'hammer', concept: true, maxP: 8,
    weight: 300, choices: ['ks', 'kw', 'gw', 'gs'], solution: 'gw',
    combos: { ks: [20, 10], kw: [20, 4], gw: [80, 4], gs: [80, 10] },
  },
  {
    // Stage 3: 480 kg, 6 kg per cm²: 480 : 6 = 80 cm². 120 cm² also works but needs more steam.
    id: 'c17', stage: 3, kind: 'piston', load: 'hammer', calc: true,
    weight: 480, pressure: 6, choices: [40, 60, 80, 120], solution: 80,
    combos: { 40: [40, 6], 60: [60, 6], 80: [80, 6], 120: [120, 6] },
  },
);
// Island 9, Dampf-Insel, part 2: the crank drive. combos: [crank radius cm, flywheel]
// The piston travels 2 × crank radius; a flywheel carries the wheel over the dead centres.
STRAND.push(
  {
    // Stage 1: the rod on the axle cannot turn the wheel; on a pin away from the middle it can.
    id: 'e18', stage: 1, kind: 'crank', load: 'saw', cards: true, concept: true, stroke: 40,
    choices: ['center', 'pin'], solution: 'pin',
    combos: { center: [0, true], pin: [20, true] },
  },
  {
    // Stage 2: pin distance and flywheel. Too close uses only part of the cylinder, too far hits its end.
    id: 's18', stage: 2, kind: 'crank', load: 'saw', concept: true, stroke: 40,
    choices: ['nahF', 'mitte', 'mitteF', 'weitF'], solution: 'mitteF',
    combos: { nahF: [10, true], mitte: [20, false], mitteF: [20, true], weitF: [30, true] },
  },
  {
    // Stage 3: stroke 60 cm, so the pin sits 60 : 2 = 30 cm from the middle.
    id: 'c18', stage: 3, kind: 'crank', load: 'saw', calc: true, stroke: 60,
    choices: [15, 30, 45, 60], solution: 30,
    combos: { 15: [15, true], 30: [30, true], 45: [45, true], 60: [60, true] },
  },
  {
    // Final task: the saw must turn. The steam hammer only goes up and down; the crank makes it turn.
    id: 'f9', stage: 'final', kind: 'choose', cards: true, concept: true, choices: ['piston', 'crank'], solution: 'crank', show: 'crank',
    options: {
      piston: { id: 'f9', kind: 'piston', load: 'hammer', weight: 300, combos: { b: [80, 5] }, choices: ['b'], pick: 'b', fail: 'slow', concept: true },
      crank: { id: 'f9', kind: 'crank', load: 'saw', stroke: 40, combos: { s: [20, true] }, choices: ['s'], pick: 's', concept: true },
    },
  },
);
// Island 10, Motoren-Werkstatt, part 1: the four-stroke engine.
// A = intake, V = compression, P = power, X = exhaust. Each stroke is half a crank turn.
STRAND.push(
  {
    // Stage 1: which of the four strokes pushes the piston with force?
    id: 'e19', stage: 1, kind: 'otto', load: 'engine', cards: true, concept: true, target: 'P',
    choices: ['A', 'V', 'P', 'X'], solution: 'P',
    combos: { A: 'A', V: 'V', P: 'P', X: 'X' },
  },
  {
    // Stage 2: put the strokes in order. Only intake, compression, power, exhaust runs.
    id: 's19', stage: 2, kind: 'otto', load: 'engine', concept: true,
    choices: ['apvx', 'avpx', 'axvp', 'vapx'], solution: 'avpx',
    combos: { avpx: 'AVPX', apvx: 'APVX', axvp: 'AXVP', vapx: 'VAPX' },
  },
  {
    // Stage 3: 4 strokes = 2 turns, one power stroke. 10 turns : 2 = 5 ignitions.
    id: 'c19', stage: 3, kind: 'otto', load: 'engine', calc: true, turns: 10,
    choices: [2, 5, 10, 20], solution: 5,
  },
);
// Island 10, Motoren-Werkstatt, part 2: the differential shares one engine between two wheels.
// combos: [inner wheel, outer wheel] turns in a left curve. The cage turns as often as their average.
STRAND.push(
  {
    // Stage 1: rigid axle or differential?
    id: 'e20', stage: 1, kind: 'differ', load: 'car', cards: true, concept: true,
    choices: ['stiff', 'diff'], solution: 'diff',
    combos: { stiff: [10, 10], diff: [8, 12] },
  },
  {
    // Stage 2: which wheel turns faster in a left curve?
    id: 's20', stage: 2, kind: 'differ', load: 'car', concept: true, speedIcons: true,
    choices: ['same', 'innen', 'aussen', 'steht'], solution: 'aussen',
    combos: { same: [10, 10], innen: [12, 8], aussen: [8, 12], steht: [0, 12] },
  },
  {
    // Stage 3: (8 + ?) : 2 = 10, so the outer wheel turns 12 times.
    id: 'c20', stage: 3, kind: 'differ', load: 'car', calc: true, cage: 10, inner: 8,
    choices: [8, 10, 12, 20], solution: 12,
  },
  {
    // Final task: the car squeals in every curve. A stronger engine does not help; a differential does.
    id: 'f10', stage: 'final', kind: 'choose', cards: true, concept: true, choices: ['otto', 'differ'], solution: 'differ', show: 'differ',
    options: {
      otto: { id: 'f10', kind: 'otto', load: 'engine', target: 'P', combos: { P: 'P' }, choices: ['P'], pick: 'P', fail: 'scrape', concept: true },
      differ: { id: 'f10', kind: 'differ', load: 'car', combos: { d: [8, 12] }, choices: ['d'], pick: 'd', concept: true },
    },
  },
);
// Island 11, Raketen-Startplatz, part 1: recoil. What is pushed backwards pushes forwards.
STRAND.push(
  {
    // Stage 1: the balloon car. The opening must point backwards.
    id: 'e21', stage: 1, kind: 'recoil', mode: 'balloon', load: 'rocket', cards: true, concept: true,
    choices: ['front', 'up', 'back'], solution: 'back',
    combos: { back: 'back', front: 'front', up: 'up' },
  },
  {
    // Stage 2: the water rocket. About a third of water flies highest.
    id: 's21', stage: 2, kind: 'recoil', mode: 'water', load: 'rocket', concept: true,
    choices: ['leer', 'drittel', 'halb', 'voll'], solution: 'drittel',
    combos: { leer: 'leer', drittel: 'drittel', halb: 'halb', voll: 'voll' },
  },
  {
    // Stage 3: momentum. 8 kg × 5 m/s = 40 kg × 1 m/s.
    id: 'c21', stage: 3, kind: 'recoil', mode: 'skate', load: 'rocket', calc: true, mass: 40, sack: 8, v: 5,
    choices: [1, 2, 5, 8], solution: 1,
  },
);
// Island 11, Raketen-Startplatz, part 2: jet or rocket. A fire needs fuel and oxygen.
STRAND.push(
  {
    // Stage 1: what must go into the combustion chamber?
    id: 'e22', stage: 1, kind: 'jet', mode: 'fire', load: 'rocket', cards: true, concept: true,
    choices: ['F', 'A', 'FA'], solution: 'FA',
    combos: { F: 'F', A: 'A', FA: 'FA' },
  },
  {
    // Stage 2: up to 100 km. The jet runs out of air; the rocket needs both tanks.
    id: 's22', stage: 2, kind: 'jet', mode: 'fly', load: 'rocket', concept: true,
    choices: ['jet', 'F', 'O', 'FO'], solution: 'FO',
    combos: { jet: 'jet', F: 'F', O: 'O', FO: 'FO' },
  },
  {
    // Stage 3: 3 kg oxygen per kg fuel. 20 × 3 = 60 kg.
    id: 'c22', stage: 3, kind: 'jet', mode: 'fly', load: 'rocket', calc: true, fuel: 20, ratio: 3,
    choices: [20, 30, 60, 80], solution: 60,
  },
  {
    // Final task: to the moon. There is no air between Earth and Moon.
    id: 'f11', stage: 'final', kind: 'choose', cards: true, concept: true, choices: ['jet', 'rocket'], solution: 'rocket', show: 'rocket',
    options: {
      jet: { id: 'f11', kind: 'jet', mode: 'fly', load: 'rocket', combos: { j: 'jet' }, choices: ['j'], pick: 'j', concept: true },
      rocket: { id: 'f11', kind: 'jet', mode: 'fly', load: 'rocket', combos: { r: 'FO' }, choices: ['r'], pick: 'r', concept: true },
    },
  },
);
// Island 11, Raketen-Startplatz, opening: the balloon lab. The child changes one thing per test,
// watches, and finally picks the rule. combos: the observation of each choice ('ok' = it works).
STRAND.push(
  {
    // Test 1: tied or open? Without air streaming out nothing moves.
    id: 'l1', stage: 1, kind: 'recoil', mode: 'lab', test: 'knot', load: 'rocket', cards: true, concept: true,
    choices: ['zu', 'offen'], solution: 'offen', combos: { zu: 'still', offen: 'ok' },
  },
  {
    // Test 2: little or much air? More air pushed out, the car goes further.
    id: 'l2', stage: 1, kind: 'recoil', mode: 'lab', test: 'air', load: 'rocket', cards: true, concept: true,
    choices: ['wenig', 'viel'], solution: 'viel', combos: { wenig: 'short', viel: 'ok' },
  },
  {
    // Test 3: the opening. Tiny: the push cannot beat friction. Wide: a short burst, then it stops.
    id: 'l3', stage: 1, kind: 'recoil', mode: 'lab', test: 'nozzle', load: 'rocket', cards: true, concept: true,
    choices: ['winzig', 'eng', 'weit'], solution: 'eng', combos: { winzig: 'weak', eng: 'ok', weit: 'burst' },
  },
  {
    // Test 4: which rule explains every test?
    id: 'l4', stage: 1, kind: 'recoil', mode: 'lab', test: 'rule', load: 'rocket', cards: true, concept: true,
    choices: ['zieht', 'wand', 'drueckt'], solution: 'drueckt', combos: { zieht: 'pull', wand: 'wall', drueckt: 'ok' },
  },
);
const P = Object.fromEntries(STRAND.map((p) => [p.id, p]));
const pick = (ids) => ids.map((id) => P[id]);
// Each island brings two machines. Each machine has three stages: 1 pick a picture, 2 decide roughly
// (build it alone, no numbers), 3 work it out with real numbers. The two machines take turns like a
// zipper, every stage is a new little story, and a final task asks which machine helps.
export const STRAND_ORDER = pick(['e1', 'e2', 's1', 's2', 'c1', 'c2', 'f1']); // lever and ramp
export const BRUNNEN_ORDER = pick(['e3', 'e4', 's3', 's4', 'c3', 'c4', 'f2']); // wheel and pulley
export const GEAR_PICK = pick(['s6', 'e6']); // gears: strength (small drives big), speed (big drives small)
export const GEAR_CALC = pick(['c5', 'c6', 'f3']);
export const QUARRY_ORDER = pick(['e7', 'e8', 's7', 's8', 'c7', 'c8', 'f4']); // pulley block and belt
export const HUEGEL_ORDER = pick(['e9', 'e10', 's9', 's10', 'c9', 'c10', 'f5']); // wheelbarrow and wedge
export const UHRTURM_ORDER = pick(['e13', 'e14', 's13', 's14', 'c13', 'c14', 'f7']); // rack and pinion, zipped with bevel gears
export const HAFEN_ORDER = pick(['e15', 'e16', 's15', 's16', 'c15', 'c16', 'f8']); // power pulley, zipped with the chain hoist
export const LAB = pick(['l1', 'l2', 'l3', 'l4']); // the balloon lab: one stop with four tests
export const RAKETEN_ORDER = pick(['e21', 'e22', 's21', 's22', 'c21', 'c22', 'f11']); // recoil and jet or rocket in zipper order
export const MOTOREN_ORDER = pick(['e19', 'e20', 's19', 's20', 'c19', 'c20', 'f10']); // four-stroke and differential in zipper order
export const DAMPF_ORDER = pick(['e17', 'e18', 's17', 's18', 'c17', 'c18', 'f9']); // piston and crank drive in zipper order
export const WERFT_ORDER = pick(['e11', 'e12', 's11', 's12', 'c11', 'c12', 'f6']); // ramp + pulley block, zipped with gears + belt
