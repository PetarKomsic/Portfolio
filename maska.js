// Pingvin u duksu s LED vizirom: 26 x 29 ćelija, izraz očiju se mijenja. Crtež je naš, bez tuđih znakova.
import { AKCENT, SREDNJA, SVIJETLA, BIJELA, CRNA } from './piksel.js';

export const SIRINA = 26, VISINA = 29;
const OCI = {
  x: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], '^': ['.....', '..#..', '.#.#.', '#...#', '.....'], '-': ['.....', '.....', '#####', '.....', '.....'],
  o: ['.###.', '#...#', '#...#', '#...#', '.###.'], '>': ['#....', '.##..', '...##', '.##..', '#....'], '<': ['....#', '..##.', '##...', '..##.', '....#'],
  _: ['.....', '.....', '.....', '.....', '#####'], v: ['.#.#.', '#####', '#####', '.###.', '..#..'], '?': ['.###.', '...#.', '..#..', '.....', '..#..'], '!': ['..#..', '..#..', '..#..', '.....', '..#..'],
};
const elipsa = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;

// Boja ćelije ili ništa. korak: -1, 0 ili 1; maše: koliko su peraja podignuta.
function celija(x, y, korak, mase) {
  if (y >= 26) { const lijevo = elipsa(x, y, 8.5, 28 - (korak < 0 ? 1 : 0), 4, 1.7), desno = elipsa(x, y, 17.5, 28 - (korak > 0 ? 1 : 0), 4, 1.7); return lijevo || desno ? '#a9a9b8' : null; }
  if (x >= 5 && x < 21 && y >= 4 && y < 12 && !((x === 5 || x === 20) && (y === 4 || y === 11))) return x === 5 || x === 20 || y === 4 || y === 11 ? '#5c5c68' : CRNA;
  if (y >= 12 && y < 14 && Math.abs(x - 12.5) < 3 - (y - 12)) return '#a9a9b8';
  if (elipsa(x, y, 13, 21, 7, 6.6) && y > 14) return BIJELA;
  if (elipsa(x, y, 13, 8.2, 10, 8.2)) return elipsa(x, y, 13, 8.6, 9, 7) ? AKCENT : SREDNJA; // kapuljača ima svjetliji rub
  if (elipsa(x, y, 13, 19.5, 10, 8.5)) return AKCENT;
  if (elipsa(x, y, 2.6, 18.5 - mase * 3, 2.6, 4.6) || elipsa(x, y, 23.4, 18.5 - mase * 3, 2.6, 4.6)) return AKCENT;
  return null;
}
export function crtajMaskiranog(c, x0, y0, v, { korak = 0, mase = 0, oci = 'xx' } = {}) {
  const boje = []; for (let y = 0; y < VISINA; y++) for (let x = 0; x < SIRINA; x++) boje.push(celija(x, y, korak, mase));
  c.fillStyle = CRNA; // tamni obrub, da se vidi i na bijelom redu
  boje.forEach((b, i) => { if (b) c.fillRect(x0 + (i % SIRINA - 1) * v, y0 + ((i / SIRINA | 0) - 1) * v, 3 * v, 3 * v); });
  boje.forEach((b, i) => { if (b) { c.fillStyle = b; c.fillRect(x0 + i % SIRINA * v, y0 + (i / SIRINA | 0) * v, v, v); } });
  c.fillStyle = oci[0] === 'v' ? SVIJETLA : BIJELA;
  [...oci].forEach((o, j) => OCI[o].forEach((r, y) => [...r].forEach((z, x) => { if (z === '#') c.fillRect(x0 + (7 + j * 7 + x) * v, y0 + (5.5 + y | 0) * v, v, v); })));
}
