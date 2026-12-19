// Werkzeug-Strand: the first and easiest island. Two of the oldest machines in the world.
// Each puzzle has one choice to make; real sizes, real weights.
export const STRAND = [
  {
    // The very easiest version: three ready pictures, one clear difference (where the wooden block lies).
    id: 'e1',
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
    id: 's2',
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
// Stations in order of how many machines they use and how they are combined. Inside a station the
// task goes from easy to hard: step 1 picks one of a few pictures, step 2 applies it (the child builds
// or sets it up alone). The station counts as solved when its last step is solved.
export const STATIONS = [
  ['e1', 's1'], // lever: pictures, then place the wooden block anywhere
  ['s2'], // ramp
  ['s3'], // wheel and axle
  ['s4'], // pulley
  ['s6'], // two gears: small and big
  ['s5'], // several gears in a row
].map((ids) => ids.map((id) => P[id]));
