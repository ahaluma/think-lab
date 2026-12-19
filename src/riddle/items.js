// The things that go into machines: a colour, a shape and a size.
export const COLORS = [
  { name: 'rot', hex: '#E5483B' },
  { name: 'blau', hex: '#2F6FE4' },
  { name: 'gelb', hex: '#F5B81C' },
  { name: 'grün', hex: '#1FA463' },
];
export const SHAPES = [
  { name: 'Kreis', pl: 'Kreise', g: 'm' },
  { name: 'Quadrat', pl: 'Quadrate', g: 'n' },
  { name: 'Dreieck', pl: 'Dreiecke', g: 'n' },
  { name: 'Stern', pl: 'Sterne', g: 'm' },
];
export const SIZES = ['klein', 'groß'];

export const itemKey = (x) => `${x.c}${x.s}${x.z}`;
export const sameItem = (a, b) => a.c === b.c && a.s === b.s && a.z === b.z;
/** "großer roter Kreis", "kleines blaues Quadrat". */
export function itemName(x) {
  const e = SHAPES[x.s].g === 'm' ? 'er' : 'es';
  return `${x.z ? 'groß' : 'klein'}${e} ${COLORS[x.c].name}${e} ${SHAPES[x.s].name}`;
}

/** Every item; with sizes = false only large ones (16 items), else 32. */
export function allItems(withSizes = false) {
  const out = [];
  for (let c = 0; c < 4; c++)
    for (let s = 0; s < 4; s++) {
      if (withSizes) out.push({ c, s, z: 0 });
      out.push({ c, s, z: 1 });
    }
  return out;
}
