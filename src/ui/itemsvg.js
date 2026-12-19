// Things that go into the secret machines, and the machines themselves. Drawn in code.
import { COLORS, SHAPES } from '../riddle/items.js';

const INK = '#1B2140';

function shapePath(s, fill) {
  const st = `fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
  if (s === 0) return `<circle cx="50" cy="50" r="36" ${st}/>`;
  if (s === 1) return `<rect x="16" y="16" width="68" height="68" rx="6" ${st}/>`;
  if (s === 2) return `<polygon points="50,12 88,84 12,84" ${st}/>`;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 17 : 40;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" ${st}/>`;
}

export function itemSVG(x, size = 48) {
  const scale = x.z ? 1 : 0.62;
  const t = ((1 - scale) * 50).toFixed(1);
  return `<svg class="item" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${COLORS[x.c].name} ${SHAPES[x.s].name}">
    <g transform="translate(${t} ${t}) scale(${scale})">${shapePath(x.s, COLORS[x.c].hex)}</g></svg>`;
}

export function machineSVG(kind, label = '', running = false) {
  if (kind === 'gate')
    return `<svg class="mach-svg ${running ? 'run' : ''}" viewBox="0 0 120 100" width="96" aria-hidden="true">
      <rect x="6" y="62" width="108" height="34" rx="8" fill="#C49A5A" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="60" cy="56" rx="40" ry="26" fill="#4CAF50" stroke="${INK}" stroke-width="4"/>
      <circle cx="40" cy="30" r="13" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="80" cy="30" r="13" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <circle cx="42" cy="32" r="5" fill="${INK}"/><circle cx="78" cy="32" r="5" fill="${INK}"/>
      <path d="M40 62 Q60 74 80 62" stroke="${INK}" stroke-width="4" fill="none"/>
      <path d="M44 20 l16 -14 l16 14 Z" fill="#E5483B" stroke="${INK}" stroke-width="3"/></svg>`;
  return `<svg class="mach-svg ${running ? 'run' : ''}" viewBox="0 0 120 100" width="96" aria-hidden="true">
    <rect x="8" y="14" width="104" height="78" rx="14" fill="#FF8A5B" stroke="${INK}" stroke-width="4"/>
    <circle cx="40" cy="44" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="80" cy="44" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="42" cy="46" r="5" fill="${INK}"/><circle cx="78" cy="46" r="5" fill="${INK}"/>
    <rect x="34" y="66" width="52" height="10" rx="5" fill="${INK}" opacity=".55"/>
    <path d="M96 14 v-8 h10 v8" fill="#FFC83A" stroke="${INK}" stroke-width="3"/>
    ${label ? `<text x="60" y="108" text-anchor="middle" class="mlabel">${label}</text>` : ''}</svg>`;
}
