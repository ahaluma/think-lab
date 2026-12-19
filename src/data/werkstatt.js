// Das Werkstatt-Dorf: the first area of the island. Positions are in map units (0..1000 × 0..600).
// The short way (over the gear bridge to the island) has two hard stations; the way round has three easier ones.
export const WERKSTATT = {
  id: 'werkstatt',
  name: 'Werkstatt-Dorf',
  nodes: [
    { id: 'start', kind: 'start', x: 80, y: 300, label: 'Anleger' },
    { id: 'farbe1', kind: 'station', x: 260, y: 300, rule: 'property', level: 1, label: 'Farbmaschine' },
    { id: 'insel', kind: 'station', x: 560, y: 300, rule: 'chain', level: 1, label: 'Maschinen-Kette' },
    { id: 'frosch1', kind: 'station', x: 360, y: 490, rule: 'gate', level: 1, label: 'Türsteher-Frosch' },
    { id: 'farbe2', kind: 'station', x: 620, y: 520, rule: 'property', level: 2, label: 'Große Farbmaschine' },
    { id: 'frosch2', kind: 'station', x: 820, y: 460, rule: 'gate', level: 2, label: 'Strenger Frosch' },
    { id: 'goal', kind: 'goal', x: 860, y: 250, label: 'Werkstatt' },
  ],
  edges: [
    { a: 'start', b: 'farbe1' },
    { a: 'farbe1', b: 'insel', id: 'bruecke', rule: 'gears', level: 2, label: 'Zahnrad-Brücke', river: true },
    { a: 'insel', b: 'goal' },
    { a: 'farbe1', b: 'frosch1' },
    { a: 'frosch1', b: 'farbe2' },
    { a: 'farbe2', b: 'frosch2' },
    { a: 'frosch2', b: 'goal' },
  ],
};
