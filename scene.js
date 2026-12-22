// Ikone uz oblasti: svaka je funkcija koja za vrijeme u milisekundama crta u plohu 100 x 100 i sama se vrti u krug.
// Ćelija je pola jedinice, pa je crtež stvarno u 200 x 200.
import { celije, stegni, lerp, meko, slucaj, AKCENT, BIJELA, SIVA, CRNA } from './piksel.js';

const N = 100;
export const P = .5, naMrezu = v => Math.round(v / P) * P;
export const kvadrat = (c, x, y, w, h, boja) => { c.fillStyle = boja; c.fillRect(naMrezu(x), naMrezu(y), w, h); };
export function krug(c, cx, cy, r, boja, pun) {
  const x0 = naMrezu(cx) + .5, y0 = naMrezu(cy) + .5, R = r + .5, unutra = R - (r > 4 ? 1.5 : 1); c.fillStyle = boja;
  for (let y = -R; y < R; y += P) {
    const q = (y + P / 2) ** 2, a = naMrezu(Math.sqrt(Math.max(0, R * R - q))), b = pun || q >= unutra * unutra ? 0 : naMrezu(Math.sqrt(unutra * unutra - q));
    if (b) { c.fillRect(x0 - a, y0 + y, a - b, P); c.fillRect(x0 + b, y0 + y, a - b, P); } else c.fillRect(x0 - a, y0 + y, 2 * a, P);
  }
}
// Udvostruči crtež zadan slovima i pri tom zaobli stepenice (Scale2x), pa i stari likovi dobiju duplu rezoluciju.
export function gusto(redovi) {
  const z = (x, y) => redovi[y]?.[x] ?? '.';
  return redovi.flatMap((r, y) => {
    let gore = '', dolje = '';
    for (let x = 0; x < r.length; x++) {
      const p = z(x, y), A = z(x, y - 1), B = z(x + 1, y), C = z(x - 1, y), D = z(x, y + 1);
      gore += (C === A && C !== D && A !== B ? A : p) + (A === B && A !== C && B !== D ? B : p);
      dolje += (D === C && D !== B && C !== A ? C : p) + (B === D && B !== A && D !== C ? D : p);
    }
    return [gore, dolje];
  });
}
// Okvir s odsječenim uglovima.
function okvir(c, x, y, w, h, boja) {
  const d = 1.5, u = 3;
  kvadrat(c, x + u, y, w - 2 * u, d, boja); kvadrat(c, x + u, y + h - d, w - 2 * u, d, boja);
  kvadrat(c, x, y + u, d, h - 2 * u, boja); kvadrat(c, x + w - d, y + u, d, h - 2 * u, boja);
  for (const [a, b] of [[.5, 1.5], [1, 1], [1.5, .5]]) for (const [px, py] of [[x + a, y + b], [x + w - a - d + .5, y + b], [x + a, y + h - b - 1], [x + w - a - d + .5, y + h - b - 1]]) kvadrat(c, px, py, 1, 1, boja);
}
// Crta između dva kruga; razmak veći od jedan pravi isprekidanu.
function crta(c, [ax, ay], [bx, by], od, dokle, boja, razmak = 1) {
  const d = Math.hypot(bx - ax, by - ay);
  for (let i = od; i <= Math.min(dokle, d - od); i += razmak === 1 ? P : razmak) kvadrat(c, lerp(ax, bx, i / d) - .25, lerp(ay, by, i / d) - .25, 1.5, 1.5, boja);
}

// 1. Neuronska mreža: signal krene s ulaza, prođe kroz srednji sloj i upali izlaz.
const SLOJEVI = [[[8, 27], [8, 73]], [[50, 9], [50, 50], [50, 91]], [[92, 27], [92, 73]]];
function mreza(c, sad) {
  const k = Math.floor(sad / 2400), f = sad / 2400 - k, izbor = SLOJEVI.map((s, i) => Math.floor(slucaj(k * 3 + i) * s.length));
  const put = izbor.map((j, i) => SLOJEVI[i][j]), t = [meko(stegni((f - .06) / .34)), meko(stegni((f - .46) / .34))];
  for (let i = 0; i < 2; i++) {
    for (const a of SLOJEVI[i]) for (const b of SLOJEVI[i + 1]) crta(c, a, b, 11, 99, SIVA, 3.5);
    const d = Math.hypot(put[i + 1][0] - put[i][0], put[i + 1][1] - put[i][1]);
    if (t[i] > 0) crta(c, put[i], put[i + 1], 11, d * t[i], BIJELA);
  }
  const upaljen = [true, t[0] === 1, t[1] === 1];
  SLOJEVI.forEach((s, i) => s.forEach(([x, y], j) => krug(c, x, y, 7, BIJELA, j === izbor[i] && upaljen[i])));
  const i = t[0] < 1 ? 0 : 1;
  if (t[i] > 0 && t[i] < 1) krug(c, lerp(put[i][0], put[i + 1][0], t[i]), lerp(put[i][1], put[i + 1][1], t[i]), 5, AKCENT, true);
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
    if (naredba) for (let q = 0; q < 10; q++) kvadrat(c, 9 + (q < 5 ? q : 9 - q) * .75, y - 1 + q / 2, 1.5, P, AKCENT);
    if (j === 6 && naredba) w = Math.floor(w * stegni(t / (traje * .7)));
    // Red je sastavljen od riječi različite dužine.
    for (let a = 0, q = 0; a < w; q++) { const r = 3 + Math.floor(slucaj(n * 9 + q) * 9); kvadrat(c, x + a, y, Math.min(r, w - a), 2, q % 4 === 3 ? SIVA : BIJELA); a += r + 1.5; }
    if (j === 6 && sad % 640 < 380) kvadrat(c, x + w + 2, y - 1.5, 3, 5, AKCENT);
  }
}

// 3. Tri servisa jedan ispod drugog: kad jedan završi, preda posao sljedećem.
function ormar(c, sad) {
  const u = sad % 5600 / 5600 * 4.1;
  for (let i = 0; i < 3; i++) {
    const y = 3 + i * 35, p = stegni((u - i) / .8), gotov = p === 1, radi = p > 0 && !gotov;
    okvir(c, 1, y, 98, 24, BIJELA);
    krug(c, 14, y + 11.5, 6, gotov ? AKCENT : BIJELA, gotov || radi && sad % 260 < 130);
    for (let j = 0; j < 13; j++) {
      const x = 27 + j * 5, pun = j < Math.floor(p * 13.01);
      kvadrat(c, x, y + 7, 3, 4, pun ? BIJELA : SIVA);
      if (radi ? slucaj(j + Math.floor(sad / 90) * 17 + i) > .5 : gotov) kvadrat(c, x, y + 14, 3, 3, BIJELA);
    }
    if (i < 2) {
      const q = stegni((u - i - .8) / .2);
      for (let j = 0; j < 7; j += 3) { kvadrat(c, 14, y + 26 + j, 2, 1, SIVA); kvadrat(c, 85, y + 26 + j, 2, 1, SIVA); }
      if (q > 0 && q < 1) kvadrat(c, 12, y + 23 + q * 9, 6, 5, AKCENT);
    }
  }
}

// 4. Katanac od tačkica: kolona po kolona se pogodi, pa se otključa.
function katanac(c, sad) {
  const f = sad % 6400 / 6400, rijeseno = Math.floor(stegni(f / .58) * 17), otvoren = f > .66 && f < .93;
  const dig = otvoren ? Math.min(3, Math.floor((f - .66) / .014)) : 0, tacka = (x, y, boja) => { kvadrat(c, x * 4 + .5, y * 4, 2, 3, boja); kvadrat(c, x * 4, y * 4 + .5, 3, 2, boja); };
  const boja = otvoren ? AKCENT : BIJELA;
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
const slika = (i, sad) => celije(N / P, N / P, c => { c.scale(1 / P, 1 / P); IKONE[i](c, sad); });

// q: koliko je blokova teksta prošlo. Skrol samo izabere ikonu, a prelaz se odigra do kraja sam, pa ne može ostati napola rasut.
let pol = 0, prije = -1e4;
export function crtajIkonu(platno, q, sad) {
  const x = platno.getContext('2d'), v = platno.width / N * P, zadnja = IKONE.length - 1;
  const cilj = stegni(Math.floor(q + .45), 0, zadnja), dt = sad - prije; prije = sad;
  if (dt > 300) pol = cilj; else if (Math.abs(cilj - pol) > 1) pol = cilj - Math.sign(cilj - pol);
  pol = cilj > pol ? Math.min(cilj, pol + dt / 750) : Math.max(cilj, pol - dt / 750);
  const i = Math.floor(pol), m = pol - i;
  const kv = (a, b, boja) => { x.fillStyle = boja; x.fillRect(Math.round(a) * v, Math.round(b) * v, v, v); };
  x.clearRect(0, 0, platno.width, platno.height);
  if (!m) { x.save(); x.scale(v / P, v / P); IKONE[i](x, sad); x.restore(); return; }
  const A = slika(i, sad), B = slika(i + 1, sad), n = Math.max(A.length, B.length);
  for (let k = 0; k < n; k++) {
    const a = A[Math.floor(k * A.length / n)], b = B[Math.floor(k * B.length / n)];
    const e = meko(stegni((m - slucaj(k) * .5) / .5)), s = Math.sin(Math.PI * e);
    kv(lerp(a.x, b.x, e) + (slucaj(k + 77) - .5) * 120 * s, lerp(a.y, b.y, e) + (slucaj(k + 7) - .5) * 120 * s, e <= 0 ? a.boja : e >= 1 ? b.boja : AKCENT);
  }
}

export const STOJI = [
  '.....PPPPPP.....', '....PPPPPPPP....', '...PPBBPPBBPP...', '...PPBKPPBKPP...', '...PPPPSSPPPP...', '...PPPSSSSPPP...', '..PPPBBBBBBPPP..', '.PPPBBBBBBBBPPP.',
  '.PPBBBBBBBBBBPP.', 'PPPBBBBBBBBBBPPP', 'PPPBBBBBBBBBBPPP', 'P.PBBBBBBBBBBP.P', '..PPBBBBBBBBPP..', '...PPBBBBBBPP...', '....PPPPPPPP....', '...SSSS..SSSS...', '................'];
const SKOK = [
  '.....PPPPPP.....', '....PPPPPPPP....', '...PPBBPPBBPP...', '...PPBKPPBKPP...', 'P..PPPPSSPPPP..P', 'PP.PPPSSSSPPP.PP', 'PPPPPBBBBBBPPPPP', '.PPPBBBBBBBBPPP.',
  '..PBBBBBBBBBBP..', '..PBBBBBBBBBBP..', '..PBBBBBBBBBBP..', '..PBBBBBBBBBBP..', '..PPBBBBBBBBPP..', '...PPBBBBBBPP...', '....PPPPPPPP....', '....SS....SS....', '...SS......SS...'];
const PINGVIN = [gusto(STOJI), gusto(SKOK)];
export function crtajPingvina(platno, skok) {
  const c = platno.getContext('2d'), b = { P: AKCENT, B: BIJELA, K: CRNA, S: '#a9a9b8' };
  platno.width = 32; platno.height = 34;
  PINGVIN[+skok].forEach((r, y) => [...r].forEach((z, x) => { if (b[z]) { c.fillStyle = b[z]; c.fillRect(x, y, 1, 1); } }));
}
