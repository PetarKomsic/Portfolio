import Lenis from 'lenis';
import { Roj, natpis, smjesti, celije, stegni, lerp, meko, slucaj, AKCENT, TINTA, BIJELA, SIVA } from './piksel.js';
import { uskladiSlova, poravnaj, cijelo, gustina } from './mjere.js';
import { crtajIkonu, crtajPingvina } from './scene.js';
import { UZ_RAD, crtajSlicicu } from './slicice.js';
import { pokreniTerminal } from './terminal.js';
import { crtajSignal } from './signal.js';
import { pripremi, red, ocisti, crtajRedove, pokidaj } from './redovi.js';
import { crtajRupu } from './rupa.js';
import { mjeriNapredak, crtajNapredak } from './napredak.js';
import { zaokruzi, crtajOvale } from './oval.js';
import { OBRIS, CENTAR, RUTE } from './bih.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const korijen = document.documentElement;
const kretanje = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 540px)'), mirno = matchMedia('(prefers-reduced-motion: reduce)');

const lenis = new Lenis({ lerp: .17, prevent: e => e.matches('.ispis') && e.scrollHeight > e.clientHeight });
const pocetna = $('#pocetna'), profil = $('#profil'), oblasti = $('#oblasti'), terminal = $('#terminal'), zavrsna = $('#zavrsna'), put = $('.put');
const kadar = s => s.querySelector('.kadar');
const sine = $$('.sina'), platforme = $$('.put li');
const ime = new Roj($('#roj-ime')), kraj = new Roj($('#roj-kraj'), BIJELA);
const rupa = $('#rupa'), scena = $('#scena'), pingvin = $('#pingvin');

const napravi = (oznaka, klasa, ...djeca) => { const e = document.createElement(oznaka); if (klasa) e.className = klasa; e.append(...djeca); return e; };
let tok = false, m = {}, spremno = false, proslo = {};

/* ---------- Mjere i slaganje piksela ---------- */

// Ugao polumjera r sastavljen od stepenica veličine c.
function zaobljeno(r, c) {
  c = cijelo(1, c);
  const n = Math.round(r / c), uv = j => Math.round(n - Math.sqrt(n * n - (n - j - .5) ** 2)) * c, t = [];
  const naopako = v => `calc(100% - ${v}px)`, gore = [...Array(n).keys()], dolje = [...gore].reverse();
  for (const j of dolje) t.push([`${uv(j)}px`, `${(j + 1) * c}px`], [`${uv(j)}px`, `${j * c}px`]);
  for (const j of gore) t.push([naopako(uv(j)), `${j * c}px`], [naopako(uv(j)), `${(j + 1) * c}px`]);
  for (const j of dolje) t.push([naopako(uv(j)), naopako((j + 1) * c)], [naopako(uv(j)), naopako(j * c)]);
  for (const j of gore) t.push([`${uv(j)}px`, naopako(j * c)], [`${uv(j)}px`, naopako((j + 1) * c)]);
  return `polygon(${t.map(p => p.join(' ')).join(', ')})`;
}

function kartaBiH(sirina) {
  const k = sirina / 760, h = Math.ceil(740 * k);
  const lista = celije(sirina + 2, h, c => {
    c.scale(k, k); const p = new Path2D(OBRIS);
    c.fillStyle = SIVA; c.fill(p); c.strokeStyle = BIJELA; c.lineWidth = 1.1 / k; c.stroke(p);
  }).filter(p => p.boja === BIJELA || (p.x + p.y) % 2 === 0).map(p => ({ ...p, boja: SIVA }));
  RUTE.forEach((stanice, r) => {
    const tacke = [CENTAR, ...stanice, CENTAR].map(([x, y]) => [x * k, y * k]), trag = [];
    for (let i = 1; i < tacke.length; i++) {
      const [a, b] = [tacke[i - 1], tacke[i]], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j < n; j++) trag.push({ x: Math.round(lerp(a[0], b[0], j / n)), y: Math.round(lerp(a[1], b[1], j / n)), boja: BIJELA });
      if (i < tacke.length - 1) for (let q = 0; q < 9; q++) trag.push({ x: Math.round(b[0]) + q % 3 - 1, y: Math.round(b[1]) + (q / 3 | 0) - 1, boja: AKCENT });
    }
    trag.forEach((p, i) => lista.push({ ...p, red: .04 + r * .035 + i / trag.length * .62 }));
  });
  for (let q = 0; q < 25; q++) lista.push({ x: Math.round(CENTAR[0] * k) + q % 5 - 2, y: Math.round(CENTAR[1] * k) + (q / 5 | 0) - 2, boja: AKCENT });
  return { w: sirina + 2, h, lista };
}

const uDvijeRijeci = s => $(s).textContent.toUpperCase().split(' ');
function slozi() {
  // Svaki font ide u svojoj mreži, inače dobije kvrge: Tekst ima 22, a Natpis 44 ćelije po em, a Redaction 1000/35.
  const mali = m.vw < 700, F = mali ? '"Tekst 22"' : 'Natpis', a = mali ? 22 : 44, b = 1000 / 35 * (mali ? 1 : 2);
  ime.velicina(); kraj.velicina();
  const D = ime.dpr, W = ime.w, H = ime.h, nav = m.nav * D, sina = m.sina * D, rub = m.rub * D;
  const stane = (n, w, h) => Math.max(1, Math.floor(Math.min(w / n.w, h / n.h)));

  let [prva, druga] = uDvijeRijeci('h1');
  const petar = natpis([[prva, F, a], [druga, 'Red', b]]);
  let v = stane(petar, m.sirok && tok && m.vw < 1100 ? $('.uvod .ko').offsetLeft * D - rub - 16 * D : W - 2 * rub, m.sirok && tok ? Math.min(H * .662, $('.uvod').lastElementChild.offsetTop * D - nav - 60 * D) : H * (mali ? .5 : tok ? .662 : .52));
  const A = smjesti(petar.lista, rub, m.sirok ? nav + 44 * D : nav + (H - nav) * .24, v);
  [prva, druga] = uDvijeRijeci('.naslovni h2');
  const radovi = natpis([[prva, F, a], [druga, 'Red', b, mali ? 0 : 14]]);
  v = stane(radovi, W - sina - 2 * rub, H * .62);
  const B = smjesti(radovi.lista, sina + (W - sina - radovi.w * v) / 2, nav + (H - nav - radovi.h * v) / 2, v);
  ime.postavi(A, B);

  const W2 = kraj.w, H2 = kraj.h, karta = kartaBiH(mali ? 84 : 132);
  const pola = m.sirok && tok ? (W2 - sina) / 2 : W2, visina = m.sirok && tok ? H2 - nav : tok ? H2 * .5 : H2;
  v = stane(karta, pola * .84, visina * .86);
  const K = smjesti(karta.lista, W2 - pola / 2 - karta.w * v / 2, (tok ? nav : 0) + ((m.sirok || !tok ? visina : visina - nav) - karta.h * v) / 2, v);
  [prva, druga] = uDvijeRijeci('.kontakt h2');
  const javi = natpis([[prva, F, a], [druga, 'Red', b, mali ? 5 : 9, true]]);
  v = stane(javi, W2 - sina - 2 * rub, Math.min(H2 * .42, tok ? $('.poziv').offsetTop * D - nav - (mali ? 40 : 64) * D : H2));
  kraj.postavi(K, smjesti(javi.lista.map(p => ({ ...p, boja: TINTA })), sina + rub, nav + (mali ? 32 : 40) * D, v));
}

function vrhovi() {
  if (!tok) return;
  const vrh = e => e.getBoundingClientRect().top + scrollY - (e === oblasti ? new DOMMatrix(getComputedStyle(e).transform).f : 0);
  m.t1 = vrh(pocetna); m.t2 = vrh(profil); m.t3 = vrh(zavrsna); m.to = vrh(oblasti); m.tt = vrh(terminal);
}

function izmjeri() {
  tok = kretanje.matches; korijen.classList.toggle('tok', tok);
  uskladiSlova(); ocisti();
  const stil = getComputedStyle(korijen), kamera = pocetna.querySelector('.kamera');
  for (const s of [pocetna, profil, zavrsna]) { s.style.height = ''; kadar(s).style.transform = ''; }
  oblasti.style.transform = '';
  m = { vw: korijen.clientWidth, nav: parseFloat(stil.getPropertyValue('--nav')), sina: parseFloat(stil.getPropertyValue('--sina')) };
  m.sirok = m.vw >= 900; m.vh = tok ? kamera.clientHeight : innerHeight;
  m.rub = parseFloat(getComputedStyle($('.uvod')).paddingLeft);
  if (tok) {
    const { vw, vh, sirok } = m, ceo = x => Math.round(x * gustina()) / gustina();
    m.d1 = m.d3 = ceo(1.75 * (sirok ? vw : vh));
    m.drzi = ceo(1.1 * vh); m.kadar2 = kadar(profil).scrollWidth;
    m.drzi3 = ceo(1.2 * vh);
    pocetna.style.height = vh + m.d1 + 'px';
    profil.style.height = vh + m.drzi + m.kadar2 - (sirok ? 0 : vw) + 'px';
    zavrsna.style.height = ceo(vh * 1.15) + m.drzi3 + m.d3 + 'px';
    vrhovi();
    m.blok = oblasti.querySelector('article').offsetHeight;
    m.putX = put.offsetLeft; m.stub = platforme.map(l => [l.offsetLeft + l.offsetWidth / 2, parseFloat(l.style.getPropertyValue('--v')) / 100 * vh]);

    const D = Math.min(gustina(), 3);
    rupa.width = Math.round(vw * D); rupa.height = Math.round(vh * D);
    const okvir = $('.ilustracija'), prostor = Math.min(okvir.clientWidth * .68, (okvir.clientHeight - m.nav) * (sirok ? .68 : .8));
    const v = Math.max(1, Math.round(prostor * D / 200));
    scena.width = scena.height = v * 200; scena.style.width = v * 200 / D + 'px';
    m.ping = cijelo(32, 128); pingvin.style.width = m.ping + 'px'; pingvin.style.height = m.ping * 34 / 32 + 'px';
    mjeriNapredak(nazivi);
  }
  for (const [ime, r, c] of [['traka', 22, 2], ['tacka', 8, 2], ['slika', 40, 3], ['pilula', 48, 3]]) korijen.style.setProperty('--oblik-' + ime, zaobljeno(r, c));
  poravnaj(document.body); slozi(); proslo = {}; lenis.resize();
  if (!tok) { ime.crtaj(0); kraj.crtaj(0, 1); }
}

/* ---------- Dijelovi koje pokreće skrol ---------- */

// Crna rupa prvo ispuni ekran, pa se skupi na svoje mjesto pored teksta.
function crtajProfil(h, pomak, sad, dt) {
  const c = rupa.getContext('2d'), D = rupa.width / m.vw, e = meko(stegni(h * 1.1)), { vw, vh, nav, sina } = m;
  const w = lerp(vw - sina, m.sirok ? vw * .6 - sina : vw, e), x = sina - pomak;
  c.clearRect(0, 0, rupa.width, rupa.height); if (x + w < 0) return;
  crtajRupu(c, x * D, nav * D, w * D, (vh - nav) * D, e, sad, dt, mis.x || mis.y ? mis : null);
}

function pomjeriPingvina(x) {
  const u = x + m.vw * (m.sirok ? .44 : .5) - m.putX, s = m.stub;
  let i = 0; while (i < s.length - 2 && u > s[i + 1][0]) i++;
  const f = stegni((stegni((u - s[i][0]) / (s[i + 1][0] - s[i][0])) - .3) / .5), e = meko(f), leti = f > 0 && f < 1;
  const px = lerp(s[i][0], s[i + 1][0], e), py = lerp(s[i][1], s[i + 1][1], e) - m.vh * .19 * 4 * e * (1 - e);
  pingvin.style.transform = `translate(${px - m.ping / 2}px, ${py - m.ping}px)`;
  if (proslo.leti !== leti) crtajPingvina(pingvin, proslo.leti = leti);
  const na = f >= 1 ? i + 1 : i;
  if (proslo.na !== na) { proslo.na = na; platforme.forEach((l, j) => l.classList.toggle('stao', j <= na)); }
}

const rijeci = [];
for (const p of $$('.bio p')) p.replaceChildren(...p.textContent.split(' ').flatMap(r => { const i = document.createElement('i'); i.textContent = r; return [i, ' ']; }));
rijeci.push(...$$('.bio i'));

function racunaj(s, dt, sad) {
  const D = gustina(), { vw, vh, sirok } = m, naEkranu = (vrh, visina) => s > vrh - vh && s < vrh + visina;

  // 1. Traka "Radovi" prelazi ekran, a pikseli imena slažu naslov.
  const q1 = stegni(((s - m.t1) / m.d1 - .03) / .9);
  if (spremno && naEkranu(m.t1, vh + m.d1) && (proslo.q1 !== q1 || ime.mis || ime.ziv)) {
    kadar(pocetna).style.transform = `translateX(${Math.round(-q1 * vw * D) / D}px)`; ime.crtaj(q1); proslo.q1 = q1;
    $('.uvod').classList.toggle('krenuo', q1 > .08);
  }

  // 2. Crna rupa se skupi, pa sve ide ulijevo do pingvina.
  const d2 = s - m.t2, h2 = stegni(d2 / m.drzi), x2 = stegni(d2 - m.drzi, 0, m.kadar2 - (sirok ? 0 : vw));
  if (naEkranu(m.t2, vh + m.drzi + m.kadar2)) {
    kadar(profil).style.transform = `translateX(${Math.round(-x2 * D) / D}px)`;
    crtajProfil(h2, x2, sad, dt); pomjeriPingvina(x2);
    const doKud = Math.round((sirok ? stegni((h2 - .45) / .5) : stegni(x2 / vw)) * rijeci.length);
    if (proslo.rijec !== doKud) { proslo.rijec = doKud; rijeci.forEach((r, i) => { r.style.opacity = i < doKud ? 1 : ''; }); }
  }

  // 3. Oblasti ulaze zdesna dok se profil još pomjera, a onda normalno idu prema gore.
  const dx = sirok ? m.kadar2 - x2 : 0;
  if (sirok) oblasti.style.transform = dx > 0 ? `translate(${Math.min(dx, vw)}px, ${s - m.to}px)` : '';
  if (s > m.to - Math.max(vw, vh) && s < m.tt) crtajIkonu(scena, (s - m.to) / m.blok, sad);

  // 4. Rute se iscrtaju, pa se karta raspadne u JAVI SE.
  const d3 = s - m.t3, r3 = stegni((d3 + vh * .35) / m.drzi3), q3 = stegni((d3 - m.drzi3) / m.d3);
  if (naEkranu(m.t3, vh * 1.2 + m.drzi3 + m.d3) && (proslo.r3 !== r3 || proslo.q3 !== q3 || kraj.mis || kraj.ziv)) {
    kadar(zavrsna).style.transform = `translateX(${Math.round(-q3 * vw * D) / D}px)`; kraj.crtaj(q3, r3); proslo.r3 = r3; proslo.q3 = q3;
  }

  [q1, 1 - (m.t2 - s) / vh, 1 - dx / vw, 1 - (m.tt - s) / vh, 1 - (m.t3 - s) / vh, q3].forEach((q, i) => otkucaj(sine[i], q));
  sine[0].style.transform = `translateX(${vw * (1 - q1)}px)`;
  sine[1].style.transform = `translateY(${stegni(m.t2 - s, 0, vh)}px)`;
  sine[2].style.transform = `translateX(${stegni(dx, 0, vw)}px)`;
  sine[3].style.transform = `translateY(${stegni(m.tt - s, 0, vh)}px)`;
  sine[4].style.transform = `translateY(${stegni(m.t3 - s, 0, vh)}px)`;
  sine[5].style.transform = `translateX(${vw * (1 - q3)}px)`;
}

// Imena dijelova za traku napretka, istim redom kojim idu na stranici.
const nazivi = ['~/', ...sine.map(s => s.textContent.trim())];
function dioStranice(s) {
  const y = s + m.vh * .5;
  if (s < m.t1 + m.d1 * .5) return 0;
  if (s > m.t3 + m.drzi3 + m.d3 * .5) return 6;
  return y > m.t3 ? 5 : y > m.tt ? 4 : s > m.t2 + m.drzi + m.kadar2 - m.vw * .5 ? 3 : y > m.t2 ? 2 : 1;
}
// Putanja na bočnoj traci se otkuca dok traka dolazi na svoje mjesto.
for (const s of sine) { const t = s.querySelector('span'); t.innerHTML = [...t.childNodes].flatMap(n => [...n.textContent].map(z => `<i${n.nodeName === 'EM' ? ' class="put-do"' : ''}>${z}</i>`)).join(''); const k = napravi('i', 'kursor'); t.append(k); s.slova = [...t.children].slice(0, -1); s.kursor = k; }
function otkucaj(s, q) {
  const n = Math.round(stegni((q - .45) / .5) * s.slova.length); if (s.n === n) return;
  s.n = n; s.slova.forEach((e, i) => { e.style.opacity = +(i < n); });
  s.kursor.style.transform = `translateY(${n === s.slova.length ? 0 : s.slova[n].offsetTop - s.kursor.offsetTop}px)`;
}

/* ---------- Miš: razmicanje piksela i trag kvadratića ---------- */

const mis = { x: 0, y: 0 }, mreza = $('.mreza'), mc = mreza.getContext('2d'), trag = new Map();
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !tok) return;
  mis.x = e.clientX; mis.y = e.clientY;
  for (const r of [ime, kraj]) {
    const o = r.c.getBoundingClientRect();
    r.mis = e.clientY > o.top && e.clientY < o.bottom ? { x: (e.clientX - o.left) * r.dpr, y: (e.clientY - o.top) * r.dpr } : null;
  }
  const v = innerWidth / mreza.width, x = Math.floor(e.clientX / v), y = Math.floor(e.clientY / v);
  if (trag.zadnja !== x + ',' + y) {
    trag.zadnja = x + ',' + y; trag.set(trag.zadnja, 1);
    for (let i = 0; i < 2; i++) if (Math.random() < .5) trag.set(`${x + Math.round(Math.random() * 4 - 2)},${y + Math.round(Math.random() * 4 - 2)}`, .6);
  }
}, { passive: true });
korijen.addEventListener('pointerleave', () => { ime.mis = kraj.mis = null; });

function crtajMrezu(dt) {
  if (!trag.size && !trag.prljav) return;
  mc.clearRect(0, 0, mreza.width, mreza.height); trag.prljav = trag.size > 0;
  for (const [k, z] of trag) {
    const [x, y] = k.split(',');
    mc.fillStyle = `rgba(255,255,255,${Math.ceil(z * 4) / 4 * .13})`; mc.fillRect(x, y, 1, 1);
    z - dt * 1.3 <= 0 ? trag.delete(k) : trag.set(k, z - dt * 1.3);
  }
}

/* ---------- Lista radova: prelazak mišem i naredba koja bira oblast ---------- */

const lista = $('.lista'), radovi = $$('.lista li');
// Sličice se crtaju samo dok se vide, a uz smanjeno kretanje ostaju na jednom kadru.
const naVidiku = new Set(), kadarSlicice = () => 20700 + (mirno.matches ? 0 : performance.now());
const okoSlicica = new IntersectionObserver(u => u.forEach(({ target: c, isIntersecting }) => {
  if (!isIntersecting) return naVidiku.delete(c);
  naVidiku.add(c); crtajSlicicu(c, c.dataset.slicica, kadarSlicice());
}));
const novaSlicica = ime => { const c = napravi('canvas'); c.width = 144; c.height = 88; c.dataset.slicica = ime; c.setAttribute('aria-hidden', 'true'); okoSlicica.observe(c); return c; };
const sviOtvoreni = matchMedia('(max-width: 899px), (hover: none)');
let zadnjiKadar = 0;
function crtajSlicice(sad) {
  if (mirno.matches || sad - zadnjiKadar < 15) return;
  zadnjiKadar = sad;
  for (const c of naVidiku) { const okvir = c.closest('.prikaz'); if (!okvir || sviOtvoreni.matches || okvir.parentElement.matches('.ide, :focus-visible')) { crtajSlicicu(c, c.dataset.slicica, kadarSlicice()); pokidaj(c, sad); } }
}

for (const a of $$('.lista a')) {
  const id = a.dataset.slika, prikaz = napravi('span', 'prikaz', ...UZ_RAD[id].map(novaSlicica)), rez = napravi('span', 'rez'), podloga = napravi('canvas', 'podloga');
  for (const e of [prikaz, rez, podloga]) e.setAttribute('aria-hidden', 'true');
  pripremi(a); a.prepend(podloga); a.append(prikaz, rez);
  $(`#rad-${id} article > p:not(.datum)`).after(napravi('div', 'par', ...UZ_RAD[id].map(s => napravi('span', 'slika', novaSlicica(s)))));
  a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') red(a, true); });
  a.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') red(a, false); });
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) red(a, true); }); a.addEventListener('blur', () => red(a, false));
}
// Na dodir nema prelaska mišem, pa se otvori red koji je u sredini ekrana.
if (matchMedia('(hover: none)').matches) {
  const oko = new IntersectionObserver(u => u.forEach(e => red(e.target, e.isIntersecting)), { rootMargin: '-46% 0px -54% 0px' });
  $$('.lista a').forEach(a => oko.observe(a));
}

function prikazi(promijeni) {
  promijeni(); lenis.resize(); vrhovi(); proslo = {};
  const vidljivi = radovi.filter(l => !l.hidden);
  $('.lista [role="status"]').textContent = korijen.lang === 'en' ? `Showing ${vidljivi.length} of ${radovi.length} works.` : `Prikazano ${vidljivi.length} od ${radovi.length} radova.`;
  const vrh = lista.getBoundingClientRect().top + scrollY - m.nav;
  if (scrollY > vrh) lenis.scrollTo(vrh, { immediate: true, force: true });
  if (kretanje.matches) vidljivi.forEach((l, i) => l.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 260, delay: i * 40, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' }));
}
// Klik na oblast ukuca naredbu, a lista ostavi samo te radove.
const naredba = $('.naredbe p span'); let kucanje;
for (const d of $$('.naredbe button')) d.addEventListener('click', () => {
  if (d.getAttribute('aria-pressed') === 'true') return;
  for (const b of d.parentElement.children) b.setAttribute('aria-pressed', b === d);
  const { oblast } = d.dataset, cijela = oblast === 'sve' ? 'ls' : `ls | grep ${d.textContent}`; let i = mirno.matches ? cijela.length : 2;
  clearInterval(kucanje); naredba.textContent = cijela.slice(0, i);
  if (i < cijela.length) kucanje = setInterval(() => { naredba.textContent = cijela.slice(0, ++i); if (i >= cijela.length) clearInterval(kucanje); }, 28);
  prikazi(() => { for (const l of radovi) l.hidden = oblast !== 'sve' && !l.dataset.oblast.split(' ').includes(oblast); ocisti(); });
});

/* ---------- Pikselni prelaz, prozori i linkovi ---------- */

const zavjesa = $('.prelaz'), zc = zavjesa.getContext('2d'); let uPrelazu = false;
const naVrh = () => { if (zavjesa.matches(':popover-open')) zavjesa.hidePopover(); zavjesa.showPopover(); };
function prelaz(radi) {
  if (!tok || uPrelazu) return radi();
  uPrelazu = true;
  const s = zavjesa.width = Math.ceil(innerWidth / 36), v = zavjesa.height = Math.ceil(innerHeight / 36), T = 320;
  naVrh(); let od = performance.now(), van = false;
  (function korak(sad) {
    const t = stegni((sad - od) / T); zc.clearRect(0, 0, s, v); zc.fillStyle = AKCENT;
    for (let i = 0; i < s * v; i++) {
      const prag = slucaj(i) * .55 + (i / s | 0) / v * .44;
      if (van ? prag >= t : prag < t || t === 1) zc.fillRect(i % s, i / s | 0, 1, 1);
    }
    if (t < 1) return requestAnimationFrame(korak);
    if (van) { zavjesa.hidePopover(); uPrelazu = false; return; }
    van = true; radi(); naVrh(); requestAnimationFrame(n => { od = n; korak(n); });
  })(od);
}

const cilj = id => ({ pocetna: 0, radovi: m.t1 + m.d1, profil: m.t2, oblasti: m.to, terminal: m.tt, kontakt: korijen.scrollHeight })[id];
function skociNa(id) {
  if (tok && cilj(id) !== undefined) lenis.scrollTo(cilj(id), { immediate: true, force: true });
  else document.getElementById(id)?.scrollIntoView();
}

// Druga jezička verzija otvori se na istom dijelu stranice.
$('.jezik').addEventListener('click', e => {
  const id = ['kontakt', 'terminal', 'oblasti', 'profil', 'radovi'].find(i => (tok ? Math.min(cilj(i), lenis.limit) - scrollY : document.getElementById(i).getBoundingClientRect().top) < innerHeight / 2);
  e.currentTarget.hash = id ?? '';
});

let otvorenoOvdje = false, vratiFokus = null;
function uskladi() {
  const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  const novi = el && el.tagName === 'DIALOG' ? el : null, stari = $('dialog[open]');
  if (novi === stari) return;
  prelaz(() => {
    stari?.close();
    if (novi) { novi.showModal(); novi.scrollTop = 0; poravnaj(novi); lenis.stop(); } else { lenis.start(); vratiFokus?.focus({ preventScroll: true }); vratiFokus = null; }
  });
}
function zatvori() {
  if (otvorenoOvdje) { otvorenoOvdje = false; history.back(); }
  else { history.replaceState(null, '', location.pathname); uskladi(); }
}
addEventListener('hashchange', uskladi);
for (const d of $$('dialog')) {
  d.addEventListener('cancel', e => { e.preventDefault(); zatvori(); });
  d.addEventListener('close', () => { // preglednik na drugi Esc zatvori prozor bez pitanja
    if (location.hash === '#' + d.id && !uPrelazu) { history.replaceState(null, '', location.pathname); otvorenoOvdje = false; lenis.start(); }
  });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return;
  const id = a.hash.slice(1);
  if (a.classList.contains('zatvori')) { e.preventDefault(); return zatvori(); }
  if (document.getElementById(id)?.tagName === 'DIALOG') { otvorenoOvdje = true; vratiFokus = document.activeElement; return; } // skok na # inače izgubi fokus
  e.preventDefault();
  if (a.classList.contains('skrolaj') && tok) return lenis.scrollTo(cilj(id), { duration: 3 });
  prelaz(() => {
    $('dialog[open]')?.close(); otvorenoOvdje = false; lenis.start();
    history.replaceState(null, '', '#' + id); skociNa(id);
    if (a.classList.contains('preskoci')) $('.lista a').focus({ preventScroll: true });
  });
});

// Tabom se može doći do linka koji je vodoravno van ekrana, pa se tada skrola do njegovog panela.
document.addEventListener('focusin', e => {
  if (!tok || !e.target.matches(':focus-visible')) return;
  const p = e.target.closest('.uvod, .kontakt'); if (!p) return;
  lenis.scrollTo(p.matches('.uvod') ? 0 : korijen.scrollHeight, { immediate: true, force: true });
});

/* ---------- Pokretanje ---------- */

for (const a of $$('.ime, .jezik, .otvori-meni')) zaokruzi(a);
function napredak(sad, dt) {
  const s = scrollY, kraj = lenis.limit || 1;
  crtajNapredak(sad, dt, stegni(s / kraj), [m.t1 + m.d1, m.t2, m.to, m.tt, m.t3, kraj].map(t => stegni(t / kraj)), dioStranice(s), $('.lista a[data-slika="ctf"]:hover') ? '>_' : null);
}
function petlja(prije) {
  requestAnimationFrame(function okvir(sad) {
    const dt = Math.min(.05, (sad - prije) / 1000); prije = sad;
    lenis.raf(sad);
    if (tok) { racunaj(scrollY, dt, sad); crtajMrezu(dt); }
    crtajSlicice(sad); crtajRedove(sad, dt);
    crtajOvale(sad, dt);
    if (tok) { crtajSignal(sad); napredak(sad, dt); }
    requestAnimationFrame(okvir);
  });
}

async function ucitaj() {
  const saUvodom = kretanje.matches && scrollY < 40 && !location.hash;
  if (saUvodom) { korijen.classList.add('ucitava'); lenis.stop(); }
  // Slova se moraju učitati prije crtanja, a bez njih se nastavlja s rezervnim fontom.
  await Promise.allSettled([...[22, 27, 33].map(n => [`"Tekst ${n}"`, 'KOMŠIĆ']), ...[33, 40, 44].map(n => [`"Naslov ${n}"`, 'KOMŠIĆ']), ['Natpis', 'KOMŠIĆ'], ['Red', 'KOMŠIĆ'], ['Red', 'KOMI']].map(([f, t]) => document.fonts.load(`40px ${f}`, t)));
  izmjeri(); petlja(performance.now()); pokreniTerminal(mirno.matches);
  const mrezaVel = () => { mreza.width = Math.ceil(innerWidth / 48); mreza.height = Math.ceil(innerHeight / (innerWidth / mreza.width)); }; mrezaVel();

  let sirina = m.vw, visina = m.vh;
  const ponovo = () => {
    const kam = tok ? pocetna.querySelector('.kamera').clientHeight : innerHeight;
    // Na telefonu se visina mijenja kad se sakrije adresna traka; to nije razlog za novo slaganje.
    if (korijen.clientWidth === sirina && Math.abs(kam - visina) < 90 && tok === kretanje.matches) return;
    izmjeri(); mrezaVel(); sirina = m.vw; visina = m.vh;
  };
  let cekaj; addEventListener('resize', () => { clearTimeout(cekaj); cekaj = setTimeout(ponovo, 160); });
  kretanje.addEventListener('change', ponovo);

  if (!saUvodom) { spremno = true; if (location.hash) { uskladi(); if (!$('dialog' + location.hash)) skociNa(location.hash.slice(1)); } return; }
  const od = performance.now(), PUNI = 620, LETI = 1250;
  (function uvod(sad) {
    const t = Math.max(0, sad - od);
    if (t < PUNI) ime.punjenje(t / PUNI); else ime.rasprsni(stegni((t - PUNI) / LETI));
    if (t > PUNI + LETI * .6 && korijen.classList.contains('ucitava')) { korijen.classList.remove('ucitava'); lenis.start(); }
    if (t < PUNI + LETI) return requestAnimationFrame(uvod);
    proslo.q1 = null; spremno = true;
  })(od);
}
ucitaj();
