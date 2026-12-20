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
    concept: true,
    options: {
      lever: { id: 'f1', kind: 'lever', load: 'barrel', weight: 60, strength: 15, fields: 10, choices: [2], pick: 2, fail: 'low', concept: true, cards: true },
      ramp: { id: 'f1', kind: 'ramp', load: 'barrel', weight: 60, strength: 20, height: 1, space: 4, choices: [3], pick: 3, concept: true },
    },
    strength: 20,
    predict: ['heavy', 'moves'],
  },
  {
    id: 's3',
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
];

const P = Object.fromEntries(STRAND.map((p) => [p.id, p]));
const pick = (ids) => ids.map((id) => P[id]);
// Each island brings two machines. Each machine has three stages: 1 pick a picture, 2 decide roughly
// (build it alone, no numbers), 3 work it out with real numbers. The two machines take turns like a
// zipper, every stage is a new little story, and a final task asks which machine helps.
export const STRAND_ORDER = pick(['e1', 'e2', 's1', 's2', 'c1', 'c2', 'f1']); // lever and ramp
export const BRUNNEN_ORDER = pick(['s3', 's4']); // wheel and pulley (stages 1 and 3 still to come)
export const GEAR_ORDER = pick(['s6', 's5']); // two gears small and big, then several gears
