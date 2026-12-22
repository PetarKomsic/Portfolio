// Ikone uz oblasti: svaka je funkcija koja za vrijeme u milisekundama crta u plohu 100 x 100 ćelija i sama se vrti u krug.
import { celije, stegni, lerp, meko, slucaj, PLAVA, BIJELA, SIVA } from './piksel.js';

const N = 100;
export const kvadrat = (c, x, y, w, h, boja) => { c.fillStyle = boja; c.fillRect(Math.round(x), Math.round(y), w, h); };
export function krug(c, cx, cy, r, boja, pun) {
  c.fillStyle = boja;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y); if (d < r + .4 && (pun || d > r - (r > 4 ? 1.7 : 1.1))) c.fillRect(Math.round(cx) + x, Math.round(cy) + y, 1, 1);
  }
}
// Okvir s odsječenim uglovima.
function okvir(c, x, y, w, h, boja) {
  kvadrat(c, x + 2, y, w - 4, 2, boja); kvadrat(c, x + 2, y + h - 2, w - 4, 2, boja);
  kvadrat(c, x, y + 2, 2, h - 4, boja); kvadrat(c, x + w - 2, y + 2, 2, h - 4, boja);
}
// Crta između dva kruga; razmak veći od jedan pravi isprekidanu.
function crta(c, [ax, ay], [bx, by], od, dokle, boja, razmak = 1) {
  const d = Math.hypot(bx - ax, by - ay);
  for (let i = od; i <= Math.min(dokle, d - od); i += razmak) kvadrat(c, lerp(ax, bx, i / d) - .5, lerp(ay, by, i / d) - .5, 2, 2, boja);
}

// 1. Neuronska mreža: signal krene s ulaza, prođe kroz srednji sloj i upali izlaz.
const SLOJEVI = [[[8, 27], [8, 73]], [[50, 9], [50, 50], [50, 91]], [[92, 27], [92, 73]]];
function mreza(c, sad) {
  const k = Math.floor(sad / 2400), f = sad / 2400 - k, izbor = SLOJEVI.map((s, i) => Math.floor(slucaj(k * 3 + i) * s.length));
  const put = izbor.map((j, i) => SLOJEVI[i][j]), t = [meko(stegni((f - .06) / .34)), meko(stegni((f - .46) / .34))];
  for (let i = 0; i < 2; i++) {
    for (const a of SLOJEVI[i]) for (const b of SLOJEVI[i + 1]) crta(c, a, b, 11, 99, SIVA, 5);
    const d = Math.hypot(put[i + 1][0] - put[i][0], put[i + 1][1] - put[i][1]);
    if (t[i] > 0) crta(c, put[i], put[i + 1], 11, d * t[i], BIJELA);
  }
  const upaljen = [true, t[0] === 1, t[1] === 1];
  SLOJEVI.forEach((s, i) => s.forEach(([x, y], j) => krug(c, x, y, 7, BIJELA, j === izbor[i] && upaljen[i])));
  const i = t[0] < 1 ? 0 : 1;
  if (t[i] > 0 && t[i] < 1) krug(c, lerp(put[i][0], put[i + 1][0], t[i]), lerp(put[i][1], put[i + 1][1], t[i]), 5, PLAVA, true);
}

// 2. Terminal: naredba se kuca, odgovor ispiše nekoliko redova, a stari redovi odu gore.
const REDOVI = [[1, 1000], [0, 170], [0, 170], [0, 700], [1, 700], [0, 170], [0, 170], [0, 170], [0, 900]]; // [je li naredba, trajanje]
const KRUG = REDOVI.reduce((z, r) => z + r[1], 0);
function terminal(c, sad) {
  okvir(c, 1, 8, 98, 84, BIJELA); kvadrat(c, 3, 22, 94, 2, BIJELA);
  for (let i = 0; i < 3; i++) krug(c, 10 + i * 11, 15, 3, BIJELA, i === 0);
  let t = sad % KRUG, i = 0; while (t > REDOVI[i][1]) t -= REDOVI[i++][1];
  const zadnji = Math.floor(sad / KRUG) * REDOVI.length + i + REDOVI.length;
  for (let j = 0; j < 7; j++) {
    const n = zadnji - 6 + j, [naredba, traje] = REDOVI[n % REDOVI.length], y = 30 + j * 9, x = naredba ? 20 : 9;
    let w = Math.round((naredba ? 18 : 24) + slucaj(n) * 44);
    if (naredba) { for (let q = 0; q < 5; q++) kvadrat(c, 9 + (q < 3 ? q : 4 - q) * 2, y - 1 + q, 2, 1, PLAVA); }
    if (j === 6 && naredba) w = Math.floor(w * stegni(t / (traje * .7)) / 4) * 4;
    if (w) kvadrat(c, x, y, w, 3, BIJELA);
    if (j === 6 && sad % 640 < 380) kvadrat(c, x + w + 2, y - 2, 4, 7, PLAVA);
  }
}

// 3. Tri servisa jedan ispod drugog: kad jedan završi, preda posao sljedećem.
function ormar(c, sad) {
  const u = sad % 5600 / 5600 * 4.1;
  for (let i = 0; i < 3; i++) {
    const y = 3 + i * 35, p = stegni((u - i) / .8), gotov = p === 1, radi = p > 0 && !gotov;
    okvir(c, 1, y, 98, 24, BIJELA);
    krug(c, 14, y + 11.5, 6, gotov ? PLAVA : BIJELA, gotov || radi && sad % 260 < 130);
    for (let j = 0; j < 13; j++) {
      const x = 27 + j * 5, pun = j < Math.floor(p * 13.01);
      kvadrat(c, x, y + 7, 3, 4, pun ? BIJELA : SIVA);
      if (radi ? slucaj(j + Math.floor(sad / 90) * 17 + i) > .5 : gotov) kvadrat(c, x, y + 14, 3, 3, BIJELA);
    }
    if (i < 2) {
      const q = stegni((u - i - .8) / .2);
      for (let j = 0; j < 7; j += 3) { kvadrat(c, 14, y + 26 + j, 2, 1, SIVA); kvadrat(c, 85, y + 26 + j, 2, 1, SIVA); }
      if (q > 0 && q < 1) kvadrat(c, 12, y + 23 + q * 9, 6, 5, PLAVA);
    }
  }
}

// 4. Katanac od tačkica: kolona po kolona se pogodi, pa se otključa.
function katanac(c, sad) {
  const f = sad % 6400 / 6400, rijeseno = Math.floor(stegni(f / .58) * 17), otvoren = f > .66 && f < .93;
  const dig = otvoren ? Math.min(3, Math.floor((f - .66) / .014)) : 0, tacka = (x, y, boja) => kvadrat(c, x * 4, y * 4, 3, 3, boja);
  const boja = otvoren ? PLAVA : BIJELA;
  for (let y = 0; y < 12; y++) for (let x = 5; x < 20; x++) {
    const d = Math.hypot(x - 12, Math.min(0, y - 9)), luk = d < 6.6 && d > 4.4;
    if (luk) tacka(x, y - dig, BIJELA);
  }
  if (dig) for (let y = 12 - dig; y < 12; y++) { tacka(6, y, BIJELA); tacka(7, y, BIJELA); }
  c.clearRect(0, 48, N, 52);
  const korak = Math.floor(sad / 80);
  for (let x = 0; x < 17; x++) {
    const visina = x < rijeseno ? 7 : Math.round((.25 + .75 * Math.abs(Math.sin(x * .9 + korak * .13))) * slucaj(x + korak * 19) * 6);
    for (let y = 0; y < 13; y++) {
      const rupa = x < rijeseno && (Math.hypot(x - 8, y - 5) < 1.5 || x === 8 && y > 5 && y < 10);
      if (Math.abs(y - 6) <= visina && !rupa) tacka(x + 4, y + 12, x < rijeseno ? boja : BIJELA);
    }
  }
}

const IKONE = [mreza, terminal, ormar, katanac];
const slika = (i, sad) => celije(N, N, c => IKONE[i](c, sad));

// q: koliko je blokova teksta prošlo. Cijeli broj znači da je taj blok upravo na ekranu.
export function crtajIkonu(platno, q, sad) {
  const x = platno.getContext('2d'), v = platno.width / N, zadnja = IKONE.length - 1;
  const i = stegni(Math.floor(q + .3), 0, zadnja), m = i < zadnja ? stegni((q - i - .42) / .28) : 0;
  const A = slika(i, sad), kv = (a, b, boja) => { x.fillStyle = boja; x.fillRect(Math.round(a) * v, Math.round(b) * v, v, v); };
  x.clearRect(0, 0, platno.width, platno.height);
  if (!m) { for (const p of A) kv(p.x, p.y, p.boja); return; }
  const B = slika(i + 1, sad), n = Math.max(A.length, B.length);
  for (let k = 0; k < n; k++) {
    const a = A[Math.floor(k * A.length / n)], b = B[Math.floor(k * B.length / n)];
    const e = meko(stegni((m - slucaj(k) * .5) / .5)), s = Math.sin(Math.PI * e);
    kv(lerp(a.x, b.x, e) + (slucaj(k + 77) - .5) * 60 * s, lerp(a.y, b.y, e) + (slucaj(k + 7) - .5) * 60 * s, e <= 0 ? a.boja : e >= 1 ? b.boja : PLAVA);
  }
}

export const STOJI = [
  '.....PPPPPP.....', '....PPPPPPPP....', '...PPBBPPBBPP...', '...PPBKPPBKPP...', '...PPPPSSPPPP...', '...PPPSSSSPPP...', '..PPPBBBBBBPPP..', '.PPPBBBBBBBBPPP.',
  '.PPBBBBBBBBBBPP.', 'PPPBBBBBBBBBBPPP', 'PPPBBBBBBBBBBPPP', 'P.PBBBBBBBBBBP.P', '..PPBBBBBBBBPP..', '...PPBBBBBBPP...', '....PPPPPPPP....', '...SSSS..SSSS...', '................'];
const SKOK = [
  '.....PPPPPP.....', '....PPPPPPPP....', '...PPBBPPBBPP...', '...PPBKPPBKPP...', 'P..PPPPSSPPPP..P', 'PP.PPPSSSSPPP.PP', 'PPPPPBBBBBBPPPPP', '.PPPBBBBBBBBPPP.',
  '..PBBBBBBBBBBP..', '..PBBBBBBBBBBP..', '..PBBBBBBBBBBP..', '..PBBBBBBBBBBP..', '..PPBBBBBBBBPP..', '...PPBBBBBBPP...', '....PPPPPPPP....', '....SS....SS....', '...SS......SS...'];
export function crtajPingvina(platno, skok) {
  const c = platno.getContext('2d'), b = { P: PLAVA, B: BIJELA, K: '#000', S: '#a9a9b8' };
  c.clearRect(0, 0, 16, 17);
  (skok ? SKOK : STOJI).forEach((r, y) => [...r].forEach((z, x) => { if (b[z]) { c.fillStyle = b[z]; c.fillRect(x, y, 1, 1); } }));
}
