// Sredina zaglavlja: presretnute poruke koje se dešifruju, sa šumom signala s obje strane.
import { slucaj, SREDNJA, BIJELA } from './piksel.js';
import { poravnaj } from './mjere.js';

const PORUKE = document.documentElement.lang === 'en'
  ? ['open to internships', 'home lab: online', 'location: sarajevo', 'os: cachyos + niri', 'terminal: ls -a ?']
  : ['otvoren za praksu', 'kućni lab: online', 'lokacija: sarajevo', 'os: cachyos + niri', 'terminal: ls -a ?'];
const ZNAKOVI = '01<>/\\#%&$*+=?!', $ = s => document.querySelector(s);
const naslov = $('.signal b'), rez = $('.signal u'), platna = [...document.querySelectorAll('.signal canvas')].map(p => p.getContext('2d'));
let poruka = 0, od = 0, mirna = -1;

export function crtajSignal(sad) {
  if (innerWidth < 900) return;
  if (!od || sad - od > 3800) { if (od) poruka = (poruka + 1) % PORUKE.length; od = sad; }
  const t = sad - od, gotovo = Math.floor(t / 34), tik = Math.floor(sad / 50), trza = t < 760 || t > 3650;
  const tekst = [...PORUKE[poruka]].map((z, i) => i < gotovo - 5 || z === ' ' ? z : i < gotovo + 4 ? ZNAKOVI[Math.floor(slucaj(i * 13 + tik) * ZNAKOVI.length)] : '').join('');
  if (naslov.textContent !== tekst) naslov.textContent = tekst;
  if (gotovo > tekst.length + 5 && mirna !== poruka) { mirna = poruka; poravnaj(naslov.parentElement); }
  rez.hidden = !trza;
  if (trza) { rez.textContent = tekst; const v = Math.floor(slucaj(tik) * 16); rez.style.clipPath = `inset(${v}px 0 ${16 - v}px 0)`; rez.style.transform = `translateX(${Math.round((slucaj(tik + 9) - .5) * 9) * 2}px)`; }
  platna.forEach((c, j) => {
    c.clearRect(0, 0, 36, 22);
    for (let x = 0; x < 36; x++) {
      const dalje = j ? x : 35 - x, h = Math.round((trza ? 10 : 4.6) * Math.abs(Math.sin(x * .4 + sad / 160)) * slucaj((x >> 1) + tik * 3 + j * 50) * (1 - dalje / 40));
      for (let y = -h; y <= h; y++) { c.fillStyle = trza && slucaj(x * 7 + y + tik) > .6 ? SREDNJA : BIJELA; c.fillRect(x, 11 + y, 1, 1); }
    }
  });
}
