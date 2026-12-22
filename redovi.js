// Red u listi radova na prelazak mišem: bijela se nabaci u isjeckanim redovima, a naslov se na tren pokvari i sastavi.
import { stegni, izlaz, slucaj, AKCENT, BIJELA } from './piksel.js';
import { cijelo, gustina } from './mjere.js';

const mirno = matchMedia('(prefers-reduced-motion: reduce)'), saMisem = matchMedia('(min-width: 900px) and (hover: hover)');
const ZNAKOVI = '01<>/\\#%&$*+=', redovi = [], zivi = new Set();

export function pripremi(a) { redovi.push(a); const b = a.querySelector('b'); b.dataset.tekst = b.textContent; a.p = a.cilj = 0; }
export function red(a, otvori) {
  if (a.classList.contains('ide') === otvori) return;
  a.classList.toggle('ide', otvori); a.cilj = +otvori; if (otvori) a.od = performance.now(); zivi.add(a);
}
export function ocisti() {
  zivi.clear();
  for (const a of redovi) { a.classList.remove('ide'); a.p = a.cilj = 0; vratiNaslov(a); a.querySelector('.podloga').width = 0; odmjeri(a); }
}
const vratiNaslov = a => { const b = a.querySelector('b'); if (b.textContent !== b.dataset.tekst) b.textContent = b.dataset.tekst; a.querySelector('.rez').style.display = 'none'; };

// Ćelija sličice je cijeli broj piksela ekrana, a sličica ne prelazi preko naslova. Kad nema mjesta pored alata, na prelazak ih zamijeni.
function odmjeri(a) {
  if (!a.offsetParent || !saMisem.matches) return;
  const D = gustina(), b = a.querySelector('b'), alati = a.querySelector('.alati').offsetWidth, sve = a.clientWidth - b.offsetLeft - b.offsetWidth - 48;
  const najveca = Math.max(1, Math.floor((a.clientHeight - 20) * D / 88)), koliko = m => Math.min(najveca, Math.floor(m * D / 144));
  const uz = koliko(sve - alati), staje = uz === najveca || uz * 144 / D >= 200, k = Math.max(1, staje ? uz : koliko(sve)), mjesta = staje ? sve - alati : sve;
  a.classList.toggle('bez-alata', !staje); a.classList.toggle('dvije', mjesta >= k * 288 / D + 16);
  a.style.setProperty('--sirina', k * 144 / D + 'px'); a.style.setProperty('--desno', (staje ? alati : 0) + 24 + 'px');
}

function kvar(a, c, w, h, v, sad) {
  const tik = Math.floor(sad / 45), t = sad - a.od, trza = a.cilj && !mirno.matches && (t < 380 || t % 2600 > 2470), rub = Math.round(24 / v);
  c.fillStyle = BIJELA;
  for (let y = 0; y < h; y++) {
    const traka = Math.floor(y * v / 8), kasni = slucaj(traka * 5 + 3) * .5, d = Math.round(izlaz(stegni((a.p - kasni) / .5)) * w), lijevo = slucaj(traka + 40) > .4;
    if (!d) continue;
    c.fillRect(lijevo ? 0 : w - d, y, d, 1);
    if (d < w) { c.fillStyle = AKCENT; c.fillRect(lijevo ? d : w - d - rub, y, rub, 1); c.fillStyle = BIJELA; }
  }
  const b = a.querySelector('b'), rez = a.querySelector('.rez');
  if (!trza) return vratiNaslov(a);
  const pocetak = t < 380, dokle = pocetak ? t / 380 : 1;
  b.textContent = [...b.dataset.tekst].map((z, i) => z !== ' ' && (pocetak ? i / b.dataset.tekst.length > dokle - .1 && slucaj(i + tik * 3) > .45 : slucaj(i + tik) > .9) ? ZNAKOVI[Math.floor(slucaj(i * 7 + tik) * ZNAKOVI.length)] : z).join('');
  const vis = b.offsetHeight, gore = Math.round(slucaj(tik + 2) * vis * .7 / 4) * 4;
  rez.textContent = b.textContent; Object.assign(rez.style, { display: '', left: b.offsetLeft + 'px', top: b.offsetTop + 'px', width: b.offsetWidth + 'px', clipPath: `inset(${gore}px 0 ${Math.max(0, vis - gore - 16 - Math.round(slucaj(tik) * 20))}px 0)`, transform: `translateX(${Math.round((slucaj(tik + 5) - .5) * 14) * 4}px)` });
}
export function crtajRedove(sad, dt) {
  for (const a of zivi) {
    const korak = mirno.matches ? 1 : dt / .24; a.p = a.cilj ? Math.min(1, a.p + korak) : Math.max(0, a.p - korak * 1.3);
    const platno = a.querySelector('.podloga'), v = cijelo(1, 2), w = Math.ceil(a.offsetWidth / v), h = Math.ceil(a.offsetHeight / v);
    if (platno.width !== w || platno.height !== h) { platno.width = w; platno.height = h; platno.style.width = w * v + 'px'; platno.style.height = h * v + 'px'; }
    const c = platno.getContext('2d'); c.clearRect(0, 0, w, h); kvar(a, c, w, h, v, sad);
    if (!a.cilj && !a.p) { zivi.delete(a); vratiNaslov(a); }
  }
}
// Sličica se u prvom trenu "kida" po redovima.
export function pokidaj(platno, sad) {
  const a = platno.closest('.prikaz')?.parentElement; if (!a || !a.cilj || mirno.matches) return;
  const t = sad - a.od; if (t > 420 && t % 2600 < 2470) return;
  const c = platno.getContext('2d'), tik = Math.floor(sad / 45); c.setTransform(1, 0, 0, 1, 0, 0);
  for (let y = 0; y < 88; y += 6) if (slucaj(y + tik) > .45) { const d = Math.round((slucaj(y * 3 + tik) - .5) * 60); c.drawImage(platno, 0, y, 144, 6, d, y, 144, 6); }
}
