// 404: pingvin je nula u broju, a signal se svako malo prekine. Piše i koja je adresa tražena.
import { natpis, slucaj, stegni, AKCENT, SREDNJA, BIJELA } from './piksel.js';
import { uskladiSlova } from './mjere.js';
import { SIRINA, VISINA, crtajMaskiranog } from './maska.js';

const $ = s => document.querySelector(s), platno = $('canvas'), c = platno.getContext('2d'), mirno = matchMedia('(prefers-reduced-motion: reduce)');
const W = 104, H = 46, sloj = document.createElement('canvas'); sloj.width = W; sloj.height = H; platno.width = W; platno.height = H;
const s = sloj.getContext('2d'); let cetiri = null, veseo = false;

function izmjeri() {
  const D = devicePixelRatio || 1, v = Math.max(1, Math.floor(Math.min(innerWidth * .92 / W, innerHeight * .46 / H) * D)) / D;
  platno.style.width = W * v + 'px'; platno.style.height = H * v + 'px'; uskladiSlova();
}
function crtaj(sad) {
  s.clearRect(0, 0, W, H); s.fillStyle = BIJELA;
  for (const x0 of [(W - SIRINA) / 2 - 7 - cetiri.w, (W + SIRINA) / 2 + 7]) for (const p of cetiri.lista) s.fillRect(x0 + p.x, H - 5 - cetiri.h + p.y, 1, 1);
  const t = sad % 5200;
  crtajMaskiranog(s, (W - SIRINA) / 2, H - 4 - VISINA, 1, { korak: 0, mase: veseo ? 1 : 0, oci: veseo ? '^^' : t < 140 ? '--' : t > 3600 ? '??' : 'xx' });
  // Prekid signala: redovi se na tren razmaknu, a ostane malo šuma.
  const tik = Math.floor(sad / 55), prekid = !mirno.matches && (sad < 700 || sad % 2900 < 230);
  c.clearRect(0, 0, W, H);
  for (let y = 0; y < H; y++) c.drawImage(sloj, 0, y, W, 1, prekid && slucaj((y >> 1) + tik * 7) > .45 ? Math.round((slucaj(y + tik * 3) - .5) * 26) : 0, y, W, 1);
  if (prekid) for (let i = 0; i < 26; i++) { c.fillStyle = i % 3 ? BIJELA : i % 2 ? AKCENT : SREDNJA; c.fillRect(Math.floor(slucaj(i + tik) * W), Math.floor(slucaj(i * 5 + tik) * H), 1 + Math.floor(slucaj(i * 3 + tik) * 7), 1); }
  if (!mirno.matches || !crtaj.jednom) { crtaj.jednom = true; requestAnimationFrame(crtaj); }
}
let adresa = location.pathname.replace(/^\/Portfolio(?=\/)/, ''); try { adresa = decodeURI(adresa); } catch { /* neispravna adresa ostaje kakva je */ }
$('code').textContent = adresa.length > 48 ? '…' + adresa.slice(-47) : adresa;
for (const a of document.querySelectorAll('a')) for (const [d, v] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) a.addEventListener(d, () => { veseo = !!v; if (mirno.matches) crtaj(performance.now()); });
addEventListener('resize', izmjeri); izmjeri();
document.fonts.load('44px "Naslov 44"', '4').then(() => { cetiri = natpis([['4', '"Naslov 44"', 44]]); requestAnimationFrame(crtaj); });
