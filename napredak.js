// Traka napretka po uzoru na pacman iz Arch Linuxa: [-----o  o  o  o] 47%. Tačke jede pingvin, a veće su počeci dijelova stranice.
import { stegni, slucaj, AKCENT, SREDNJA, BIJELA } from './piksel.js';
import { SIRINA, VISINA, crtajMaskiranog } from './maska.js';

const $ = s => document.querySelector(s), platno = $('.napredak canvas'), c = platno.getContext('2d'), natpis = $('.napredak span'), broj = $('.napredak b');
const IZRAZI = ['oo', 'xx', '^^', '??', '>_', '><', 'vv'], ZNAKOVI = '01<>/\\#%&$*+='; // početna, radovi, profil, oblasti, terminal, rute, kontakt
let imena = [], px = null, slavi = -1e4, pojedeno = 0, promjena = -1e4, dio = -1, w = 0, h = 0, v = 2;

export function mjeriNapredak(nazivi) {
  imena = nazivi; const D = devicePixelRatio || 1; v = Math.max(2, Math.round(1.5 * D)); w = platno.width = Math.round(platno.clientWidth * D); h = platno.height = Math.round(platno.clientHeight * D); px = null;
}
export function crtajNapredak(sad, dt, udio, tacke, sadDio, oci) {
  if (!w) return;
  if (sadDio !== dio) { dio = sadDio; promjena = sad; }
  const t = sad - promjena, cijeli = `(${dio + 1}/${imena.length})` + (innerWidth < 700 ? '' : ' ' + imena[dio]), tik = Math.floor(sad / 45);
  const tekst = t > 420 ? cijeli : [...cijeli].map((z, i) => z !== ' ' && i / cijeli.length > t / 420 ? ZNAKOVI[Math.floor(slucaj(i * 7 + tik) * ZNAKOVI.length)] : z).join('');
  if (natpis.textContent !== tekst) natpis.textContent = tekst;
  const posto = Math.round(udio * 100) + '%'; if (broj.textContent !== posto) broj.textContent = posto;

  const n = Math.floor(w / v), red = Math.floor(h / v), kv = (x, y, a, b, boja) => { c.fillStyle = boja; c.fillRect(x * v, y * v, a * v, b * v); };
  const od = 5, duz = n - 10, sredina = red - 9, cilj = udio * (duz - SIRINA); px ??= cilj;
  const prije = px; px += (cilj - px) * (1 - Math.exp(-dt * 11)); const hoda = Math.abs(px - prije) > dt * 5, usta = od + px + SIRINA * .62;
  c.clearRect(0, 0, w, h);
  for (const [x, s] of [[0, 1], [n - 1, -1]]) { kv(x, sredina - 6, 1, 13, BIJELA); kv(x + (s < 0 ? -2 : 1), sredina - 6, 2, 1, BIJELA); kv(x + (s < 0 ? -2 : 1), sredina + 6, 2, 1, BIJELA); }
  for (let x = od; x + 4 < usta; x += 7) kv(x, sredina, 4, 1, AKCENT);
  const veliki = tacke.map(q => od + SIRINA * .62 + q * (duz - SIRINA)), blizu = x => veliki.some(q => Math.abs(q - x) < 9);
  for (let x = od + 4; x < n - 8; x += 14) if (x > usta && !blizu(x)) { kv(x, sredina - 1, 3, 1, BIJELA); kv(x, sredina + 1, 3, 1, BIJELA); kv(x - 1, sredina, 1, 1, BIJELA); kv(x + 3, sredina, 1, 1, BIJELA); }
  const sada = veliki.filter(q => q <= usta + .5).length; if (sada > pojedeno && dt < .05) slavi = sad; pojedeno = sada;
  for (const q of veliki) if (q > usta + .5 && q < n - 5) { const x = Math.round(q); kv(x - 2, sredina - 1, 5, 3, SREDNJA); kv(x - 1, sredina - 2, 3, 5, SREDNJA); }
  const s = sad - slavi, veseo = s < 620, skok = veseo ? Math.round(Math.sin(s / 620 * Math.PI) * 5) : 0;
  crtajMaskiranog(c, Math.round((od + px)) * v, (red - VISINA - 1 - skok) * v, v, { korak: hoda ? (sad % 260 < 130 ? 1 : -1) : 0, mase: veseo ? 1 : 0, oci: veseo ? '^^' : sad % 4100 < 130 ? '--' : oci ?? IZRAZI[dio] });
  if (veseo) for (let i = 0; i < 9; i++) { const k = i / 9 * 6.28, r = 12 + s / 26; kv(Math.round(usta + Math.cos(k) * r), Math.round(sredina - 14 + Math.sin(k) * r * .7), 1, 1, i % 2 ? BIJELA : SREDNJA); }
}
