// Werkzeug-Strand: the first and easiest island. Two of the oldest machines in the world.
// Each puzzle has one choice to make; real sizes, real weights.
export const STRAND = [
  {
    id: 's1',
    kind: 'lever',
    load: 'rock',
    weight: 60, // a big rock, about 40 cm across
    strength: 15, // what a child can push down
    fields: 5, // plank 2.5 m, five fields of 50 cm
    choices: [1, 2, 3, 4],
    solution: 1,
    predict: ['heavy', 'moves'],
  },
  {
    id: 's2',
    kind: 'ramp',
    load: 'barrel',
    weight: 50,
    strength: 20,
    height: 1, // the jetty is 1 m above the sand
    space: 3.5, // 3.5 m of sand between the rocks and the jetty
    choices: [2, 3, 4],
    solution: 3,
    predict: ['heavy', 'moves', 'nofit'],
  },
];
