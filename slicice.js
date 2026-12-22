// Animirane sličice uz radove. Svaka crta u plohu 72 x 44 ćelije za vrijeme u milisekundama i vrti se u krug.
import { stegni, lerp, meko, izlaz, slucaj, PLAVA, BIJELA, SIVA } from './piksel.js';
import { kvadrat, krug, STOJI } from './scene.js';

const S = 72, V = 44, CRNA = '#19191f', SVIJETLA = '#9c9cff';
const sprajt = (c, redovi, x, y, boje, v = 1) => redovi.forEach((r, j) => [...r].forEach((z, i) => { if (boje[z]) kvadrat(c, x + i * v, y + j * v, v, v, boje[z]); }));
const okvir = (c, x, y, w, h, boja, d = 1) => { kvadrat(c, x, y, w, d, boja); kvadrat(c, x, y + h - d, w, d, boja); kvadrat(c, x, y, d, h, boja); kvadrat(c, x + w - d, y, d, h, boja); };
const GLAS = [0, 1, 2, 4, 2, 3, 1, 0, 2, 4, 3, 4, 2, 1, 2, 0];
const mod = (a, b) => (a % b + b) % b;

const KOMBI = [
  'BBBBBBBBBBBBBBBBB.......', 'BBBBBBBBBBBBBBBBBBBBB...', 'BBBBBBBBBBBBBBBBBKKKBB..', 'BBPPPPPPBBBBBBBBBKKKKBB.', 'BBPPPPPPBBBBBBBBBKKKKKB.', 'BBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBB', 'BBBBBBBBBBBBBBBBBBBBBBBB', 'BBBBBBBBBBBBBBBBBBBBBBBB', 'BBKKKKBBBBBBBBBKKKKBBBBB'];
const PERAJA = ['........BB..', '......BBBB..', '.....BBBBB..', '...BBBBBB...', '..BBBBBBB...', '.BBBBBBBB...', '.BBBBBBBB...', 'BBBBBBBBBB..', 'BBBBBBBBBB..', 'BBBBBBBBBBB.', 'BBBBBBBBBBBB', 'BBBBBBBBBBBB'];
const IGLA = ['.PPPPP.', 'PPPPPPP', 'PPBBBPP', 'PPBBBPP', 'PPPPPPP', '.PPPPP.', '..PPP..', '...P...'];
const DATOTEKA = ['BBBBBBB..', 'BBBBBBBB.', 'BBBBBBBBB', 'BPPPPPPBB', 'BBBBBBBBB', 'BPPPPPPPB', 'BBBBBBBBB', 'BPPPPPBBB', 'BBBBBBBBB'];

export const SLICICE = {
  // Gore je snimljen glas, dolje njegova kopija koja se slaže stub po stub.
  glas: [CRNA, (c, sad) => {
    const f = sad % 5600 / 5600;
    GLAS.forEach((jacina, i) => {
      const blokova = Math.round(jacina * (.75 + .25 * Math.sin(sad / 130 + i * 1.7)));
      [[11, BIJELA, f / .4], [33, SVIJETLA, (f - .42) / .4]].forEach(([y, boja, t]) => {
        if (i / GLAS.length >= t) return kvadrat(c, 5 + i * 4, y, 3, 1, SIVA);
        for (let j = 0; j <= blokova; j++) { kvadrat(c, 5 + i * 4, y - j * 2, 3, 1, boja); kvadrat(c, 5 + i * 4, y + j * 2, 3, 1, boja); }
      });
    });
  }],
  // Prepoznavanje lica: skener pređe, pa se okvir stegne oko lica.
  lice: [PLAVA, (c, sad) => {
    const f = sad % 4200 / 4200, nadjen = f > .52, stegnut = Math.round(5 * (1 - izlaz(stegni((f - .52) / .1))));
    for (let y = -14; y <= 14; y++) { const w = Math.round(11 * Math.sqrt(1 - (y / 15) ** 2)); kvadrat(c, 36 - w, 23 + y, 2 * w, 1, y < -7 ? CRNA : BIJELA); }
    kvadrat(c, 25, 15, 3, 8, CRNA); kvadrat(c, 44, 15, 3, 8, CRNA);
    const trep = sad % 2100 > 1960; for (const x of [30, 39]) kvadrat(c, x, trep ? 23 : 21, 3, trep ? 1 : 3, CRNA);
    kvadrat(c, 35, 25, 2, 4, SVIJETLA); kvadrat(c, 32, 31, 8, 1, CRNA);
    const a = 20 - stegnut, b = 6 - Math.min(2, stegnut), w = 32 + 2 * stegnut, h = 34 + 2 * Math.min(2, stegnut);
    for (const [x, y, sx, sy] of [[a, b, 1, 1], [a + w - 1, b, -1, 1], [a, b + h - 1, 1, -1], [a + w - 1, b + h - 1, -1, -1]]) {
      for (let i = 0; i < 7; i++) { kvadrat(c, x + i * sx, y, 1, 1, BIJELA); kvadrat(c, x, y + i * sy, 1, 1, BIJELA); }
    }
    if (!nadjen) kvadrat(c, 14, 3 + f / .52 * 38, 44, 1, SVIJETLA);
    else if (f < .9) for (const [x, y] of [[31, 22], [40, 22], [36, 27], [32, 31], [39, 31]]) kvadrat(c, x - 1, y - 1, 2, 2, PLAVA);
  }],
  // Filmska traka na kojoj izlazi sunce.
  film: [CRNA, (c, sad) => {
    const pomak = Math.floor(sad / 55), prvi = Math.floor(pomak / 27);
    kvadrat(c, 0, 4, S, 36, BIJELA);
    for (let x = -mod(pomak, 6); x < S; x += 6) { kvadrat(c, x, 6, 3, 3, CRNA); kvadrat(c, x, 35, 3, 3, CRNA); }
    for (let i = 0; i < 4; i++) {
      const n = prvi + i, x = i * 27 - mod(pomak, 27), visina = Math.round(8 * (1 + Math.sin(n * .7)));
      c.save(); c.beginPath(); c.rect(x + 1, 11, 24, 22); c.clip();
      kvadrat(c, x + 1, 11, 24, 22, PLAVA); krug(c, x + 13, 14 + visina, 5, BIJELA, true);
      for (let q = 0; q < 24; q++) { const h = 4 + Math.round(2 * Math.sin(q * .45 + 1)); kvadrat(c, x + 1 + q, 33 - h, 1, h, CRNA); }
      c.restore();
    }
  }],
  // Datoteke upadaju u folder.
  folder: [PLAVA, (c, sad) => {
    for (let i = 0; i < 6; i++) kvadrat(c, 5 + slucaj(i) * 62, mod(slucaj(i + 9) * 44 + sad / 60, 44), 1, 3, SVIJETLA);
    kvadrat(c, 20, 21, 12, 4, BIJELA); kvadrat(c, 20, 24, 32, 17, BIJELA); kvadrat(c, 22, 26, 28, 13, CRNA);
    for (let i = 0; i < 2; i++) { const f = mod(sad / 1500 + i * .5, 1), y = lerp(-10, 29, f * f); sprajt(c, DATOTEKA, 32 + (i ? 4 : -5), y, { B: BIJELA, P: PLAVA }); }
    const udar = mod(sad / 750, 1) < .14 ? 1 : 0;
    kvadrat(c, 18, 29 + udar, 36, 13 - udar, BIJELA); kvadrat(c, 20, 31 + udar, 32, 1, PLAVA);
  }],
  // Niri: prozori stoje u kolonama, a radna površina klizi od jedne do druge.
  prozori: [CRNA, (c, sad) => {
    const SIR = [30, 22, 38, 26], ukupno = SIR.reduce((a, b) => a + b + 3, 0), u = sad / 1700, k = Math.floor(u), poc = n => SIR.slice(0, n).reduce((a, b) => a + b + 3, 0);
    const cilj = n => Math.floor(n / 4) * ukupno + poc(n % 4) + SIR[n % 4] / 2, x0 = lerp(cilj(k), cilj(k + 1), meko(stegni(mod(u, 1) / .45))) - 36, uFokusu = mod(u, 1) > .22 ? k + 1 : k;
    for (let n = Math.max(0, k - 2); n < k + 5; n++) {
      const i = n % 4, x = Math.round(cilj(n) - SIR[i] / 2 - x0), w = SIR[i], fokus = n === uFokusu;
      for (const [y, h] of i === 1 ? [[3, 17], [23, 18]] : [[3, 38]]) {
        okvir(c, x, y, w, h, fokus ? BIJELA : SIVA); kvadrat(c, x, y, w, 3, fokus ? PLAVA : SIVA);
        if (i === 2) { for (let q = 0; q < w - 4; q++) { const v = 4 + Math.round(9 * Math.abs(Math.sin(q * .16 + sad / 700))); kvadrat(c, x + 2 + q, y + h - 2 - v, 1, v, q % 2 ? PLAVA : BIJELA); } }
        else for (let r = 0; r < (h - 8) / 4; r++) kvadrat(c, x + 3, y + 6 + r * 4, 4 + slucaj(r + i * 7 + y) * (w - 12), 2, BIJELA);
      }
    }
  }],
  // Pingvin šeta po snijegu.
  setnja: [PLAVA, (c, sad) => {
    for (let i = 0; i < 26; i++) kvadrat(c, mod(slucaj(i) * S - sad / (60 + slucaj(i + 4) * 60), S), mod(slucaj(i + 40) * V + sad / (70 + slucaj(i) * 70), 38), 1, 1, i % 3 ? SVIJETLA : BIJELA);
    for (let x = 0; x < S; x++) {
      const brdo = 6 + Math.round(4 * Math.sin((x + sad / 160) * .11) + 2 * Math.sin((x + sad / 160) * .27)); for (let y = 0; y < brdo; y++) if ((x + y + Math.floor(sad / 160)) % 2) kvadrat(c, x, 38 - y, 1, 1, SVIJETLA);
    }
    kvadrat(c, 0, 38, S, 6, BIJELA);
    const korak = Math.floor(sad / 190) % 2;
    sprajt(c, STOJI, 21 + korak, 7 - korak, { P: CRNA, B: BIJELA, K: CRNA, S: SVIJETLA }, 2);
    for (let i = 0; i < 6; i++) kvadrat(c, mod(i * 14 - sad / 45, 84) - 6, 41, 5, 1, SVIJETLA);
  }],
  // Blokovi novog sistema ulaze u telefon.
  rom: [PLAVA, (c, sad) => {
    const f = sad % 4600 / 4600, puno = Math.floor(stegni(f / .7) * 40), gotovo = f > .74;
    kvadrat(c, 40, 2, 24, 40, BIJELA); kvadrat(c, 42, 5, 20, 34, CRNA); kvadrat(c, 50, 3, 4, 1, PLAVA);
    if (gotovo) { krug(c, 52, 20, 7, BIJELA, sad % 500 < 250); kvadrat(c, 45, 33, Math.round(14 * stegni((f - .74) / .2)), 2, BIJELA); return; }
    for (let i = 0; i < puno; i++) kvadrat(c, 43 + i % 5 * 4, 36 - (i / 5 | 0) * 4, 3, 3, slucaj(i) > .35 ? BIJELA : SVIJETLA);
    for (let i = 0; i < 7; i++) { const q = mod(sad / 1000 + i / 7, 1); kvadrat(c, lerp(-4, 40, q), 8 + i * 13 % 30, 3, 3, i % 2 ? BIJELA : SVIJETLA); }
  }],
  // Računar preko SSH-a upravlja telefonom.
  ssh: [CRNA, (c, sad) => {
    const f = sad % 2600 / 2600, w = Math.floor(stegni(f / .38) * 16);
    okvir(c, 2, 7, 34, 26, BIJELA); kvadrat(c, 2, 7, 34, 4, BIJELA); kvadrat(c, 14, 33, 10, 4, BIJELA); kvadrat(c, 9, 37, 20, 2, BIJELA);
    okvir(c, 55, 9, 15, 28, BIJELA); kvadrat(c, 60, 34, 5, 1, BIJELA);
    kvadrat(c, 5, 15, 12, 2, SIVA); kvadrat(c, 5, 19, 20, 2, SIVA); kvadrat(c, 5, 25, 2, 2, PLAVA); kvadrat(c, 9, 25, w, 2, BIJELA); if (sad % 500 < 250) kvadrat(c, 10 + w, 24, 2, 4, PLAVA);
    for (let x = 38; x < 54; x += 3) kvadrat(c, x, 22, 1, 1, SIVA);
    if (f > .4 && f < .62) kvadrat(c, lerp(37, 51, (f - .4) / .22), 21, 3, 3, PLAVA);
    for (let i = 0; i < 5; i++) kvadrat(c, 58, 13 + i * 4, f > .64 + i * .05 ? 4 + slucaj(i + Math.floor(sad / 2600)) * 6 : 1, 2, f > .64 + i * .05 ? BIJELA : SIVA);
  }],
  // CTF zastavica koja se vijori.
  zastava: [CRNA, (c, sad) => {
    for (let i = 0; i < 22; i++) kvadrat(c, Math.floor(slucaj(i) * 18) * 4 + 1, mod(slucaj(i + 30) * 50 + sad / (45 + slucaj(i + 60) * 60), 50) - 4, 1, 3, SIVA);
    kvadrat(c, 12, 3, 2, 41, BIJELA); kvadrat(c, 11, 2, 4, 2, BIJELA);
    for (let x = 0; x < 44; x++) {
      const y = 6 + Math.round(3 * Math.sin(x * .2 - sad / 210) * Math.min(1, x / 14)); kvadrat(c, 14 + x, y, 1, 24, BIJELA);
      for (let q = 0; q < 24; q++) if (Math.abs(x - 22) + Math.abs(q - 11.5) < 9) kvadrat(c, 14 + x, y + q, 1, 1, PLAVA);
    }
  }],
  // Wireshark: peraja kroz talase paketa.
  ajkula: [PLAVA, (c, sad) => {
    const x = mod(sad / 55 + 60, 100) - 16, talas = (q, r) => 27 + r * 6 + Math.round(1.6 * Math.sin(q * .32 + sad / (260 + r * 70) + r * 2));
    sprajt(c, PERAJA, x, talas(x + 6, 0) - 10, { B: BIJELA });
    for (let q = 0; q < S; q++) { kvadrat(c, q, talas(q, 0) + 1, 1, V, PLAVA); for (let r = 0; r < 3; r++) if (mod(q + Math.floor(sad / 90) * (r % 2 ? 1 : -1), 9) < 7) kvadrat(c, q, talas(q, r), 1, r ? 1 : 2, r ? SVIJETLA : BIJELA); }
    for (let i = 0; i < 4; i++) kvadrat(c, x - 5 - i * 4, talas(x - 5 - i * 4, 0) - 2 - i % 2, 2, 1, BIJELA);
  }],
  // Kombi obilazi markete.
  kombi: [CRNA, (c, sad) => {
    const put = Math.floor(sad / 38);
    for (let x = 0; x < S; x++) { const h = 7 + Math.round(5 * Math.sin((x + put / 4) * .09) + 2 * Math.sin((x + put / 4) * .23)); for (let y = 0; y < h; y++) if ((x + Math.floor(put / 4) + y) % 2) kvadrat(c, x, 34 - y, 1, 1, SIVA); }
    for (let i = 0; i < 2; i++) { const x = 78 - mod(put + i * 48, 96); kvadrat(c, x, 25, 12, 10, CRNA); okvir(c, x, 25, 12, 10, BIJELA); kvadrat(c, x + 4, 29, 4, 6, BIJELA); sprajt(c, IGLA, x + 2, 13 + (Math.floor(sad / 300) + i) % 2, { P: PLAVA, B: BIJELA }); }
    kvadrat(c, 0, 35, S, 1, BIJELA); for (let x = -mod(put, 12); x < S; x += 12) kvadrat(c, x, 40, 6, 1, BIJELA);
    const skok = Math.floor(sad / 170) % 4 === 0 ? 1 : 0; sprajt(c, KOMBI, 20, 25 - skok, { B: BIJELA, K: CRNA, P: PLAVA });
    for (const x of [24, 37]) { krug(c, x, 35, 2, BIJELA, true); kvadrat(c, x, 35, 1, 1, CRNA); }
  }],
  // Police biblioteke: jedna knjiga izađe na posudbu, pa se vrati.
  police: [PLAVA, (c, sad) => {
    const n = Math.floor(sad / 2400), f = sad / 2400 % 1, van = Math.round(5 * (meko(stegni(f / .25)) - meko(stegni((f - .6) / .25)))), izabrana = Math.floor(slucaj(n) * 26);
    let k = 0;
    for (const dno of [21, 41]) {
      for (let x = 3, i = 0; i < 13; i++, k++) {
        const w = 3 + Math.floor(slucaj(k + 5) * 3), h = 11 + Math.floor(slucaj(k + 50) * 5), y = dno - h - (k === izabrana ? van : 0), boja = k === izabrana && van ? BIJELA : [BIJELA, CRNA, SVIJETLA][Math.floor(slucaj(k + 90) * 3)];
        if (x + w < 70) { kvadrat(c, x, y, w, h, boja); kvadrat(c, x + 1, y + 2, w - 2, 1, boja === CRNA ? BIJELA : CRNA); }
        x += w + 1;
      }
      kvadrat(c, 1, dno, 70, 2, BIJELA);
    }
  }],
};
// Po dvije uz svaki rad iz liste.
export const UZ_RAD = { ai: ['glas', 'lice'], server: ['film', 'folder'], linux: ['prozori', 'setnja'], android: ['rom', 'ssh'], ctf: ['zastava', 'ajkula'], fakultet: ['kombi', 'police'] };

export function crtajSlicicu(platno, ime, sad) {
  const c = platno.getContext('2d'), [boja, crtaj] = SLICICE[ime];
  c.fillStyle = boja; c.fillRect(0, 0, S, V); crtaj(c, sad);
}
