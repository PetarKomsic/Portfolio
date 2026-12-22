// Mali terminal: sadržaj čita sa same stranice, pa isti kod radi na oba jezika.
import { crtajPingvina } from './scene.js';
import { SIRINA, VISINA, crtajMaskiranog } from './maska.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const T = document.documentElement.lang === 'en' ? {
  pomoc: [['help', 'this list'], ['whoami', 'who I am'], ['works', 'my works'], ['open 3', 'opens work number 3'], ['path', 'how I got to CachyOS'], ['neofetch', 'my computer'], ['ctf', 'a flag in three steps'], ['contact', 'my GitHub'], ['clear', 'clears the screen']],
  nema: n => `Command not found: ${n}. Type help.`, koji: n => `Type a number from 1 to ${n}, for example: open 3`, otvaram: n => `Opening: ${n}`,
  sudo: 'visitor is not in the sudoers file. This incident will be reported.',
  zadatak: 'Which word has this MD5 hash? It is on this page, in the part about cybersecurity. Type it here.',
  rijec: 'flag', hes: '327a6c4304ad5938eaf0efb6cc3e53dc', tacno: 'Correct! That was the warm-up. The real flag looks like petar{...}. Its first half is in this folder, but it does not show at first glance. The ls command has a switch for that.',
  trazi: 'Intercepted in 16, shifted by 13. The second half is where the browser reads but shows nothing.', predaj: 'When you have both halves, type: flag petar{...}', nije: 'That is not it. Check both halves.',
  nemaDat: n => n ? `No such file: ${n}` : 'Type a file name, for example: cat .intercepted', dat: '.intercepted', pobjeda: 'Access granted. You found the flag, well done! Write to me on GitHub and send me the flag.',
  sistem: [['OS', 'CachyOS'], ['Compositor', 'Niri'], ['Shell', 'iNiR'], ['GPU', 'RX 5500 XT, 8 GB'], ['RAM', '16 GB'], ['Phone', 'Galaxy S23 Ultra']],
} : {
  pomoc: [['help', 'ovaj spisak'], ['whoami', 'ko sam'], ['radovi', 'moji radovi'], ['otvori 3', 'otvara rad broj 3'], ['put', 'kako sam došao do CachyOS-a'], ['neofetch', 'moj računar'], ['ctf', 'zastavica u tri koraka'], ['kontakt', 'moj GitHub'], ['clear', 'briše ekran']],
  nema: n => `Nema naredbe: ${n}. Upiši help.`, koji: n => `Upiši broj od 1 do ${n}, na primjer: otvori 3`, otvaram: n => `Otvaram: ${n}`,
  sudo: 'posjetilac nije u sudoers datoteci. Ovaj incident će biti prijavljen.',
  zadatak: 'Koja riječ ima ovaj MD5 hash? Nalazi se na ovoj stranici, u dijelu o kibernetičkoj sigurnosti. Upiši je ovdje.',
  rijec: 'zastavica', hes: '60cb05d2eb43342c1b76b657543052df', tacno: 'Tačno! To je bilo zagrijavanje. Prava zastavica izgleda ovako: petar{...}. Prva polovina je u ovom folderu, ali se ne vidi na prvi pogled. Naredba ls ima prekidač za to.',
  trazi: 'Presretnuto u 16, pomjereno za 13. Druga polovina je tamo gdje preglednik čita, a ništa ne prikaže.', predaj: 'Kad imaš obje polovine, upiši: zastavica petar{...}', nije: 'Nije to. Provjeri obje polovine.',
  nemaDat: n => n ? `Nema datoteke: ${n}` : 'Upiši ime datoteke, na primjer: cat .presretnuto', dat: '.presretnuto', pobjeda: 'Pristup odobren. Zastavica je pronađena, svaka čast! Javi mi se na GitHubu i pošalji zastavicu.',
  sistem: [['OS', 'CachyOS'], ['Kompozitor', 'Niri'], ['Shell', 'iNiR'], ['Grafička', 'RX 5500 XT, 8 GB'], ['RAM', '16 GB'], ['Telefon', 'Galaxy S23 Ultra']],
};

const el = (oznaka, klasa, ...djeca) => { const e = document.createElement(oznaka); if (klasa) e.className = klasa; e.append(...djeca); return e; };
const link = (tekst, href) => { const a = el('a', '', tekst); a.href = href; return a; };
const tabela = parovi => el('dl', '', ...parovi.map(([a, b]) => el('div', '', el('dt', '', a), el('dd', '', b))));
const radovi = $$('.lista a');

const popisRadova = () => tabela(radovi.map((a, i) => [String(i + 1), link(a.querySelector('b').textContent, a.hash)]));
const otvori = broj => {
  const a = radovi[broj - 1]; if (!a) return T.koji(radovi.length);
  a.click(); return T.otvaram(a.querySelector('b').textContent);
};
const kontakt = () => tabela([['GitHub', link('PetarKomsic', $('#github').href)]]);
const put = () => $$('.put h3').map(h => h.textContent).join(' → ');
function neofetch() {
  const slika = el('canvas'); slika.setAttribute('aria-hidden', 'true'); crtajPingvina(slika, false);
  return el('div', 'neofetch', slika, el('div', '', el('p', '', 'petar@cachyos'), tabela(T.sistem), el('p', 'boje', ...'1234'.split('').map(() => el('i')))));
}
// Skrivena zastavica: ls -a, pa cat, pa izvorni kod stranice. Ovdje je samo otisak rješenja.
const otisak = s => { let h = 2166136261; for (const z of s) h = Math.imul(h ^ z.charCodeAt(), 16777619); return h >>> 0; };
const ls = (...a) => a.some(x => /^-\w*a/.test(x)) ? el('div', '', el('p', '', T.dat), popisRadova()) : popisRadova();
const cat = ime => ime === T.dat ? el('div', '', el('p', '', '63 72 67 6e 65 7b 63 76 61 74 69 76 61 5f'), el('p', '', T.trazi), el('p', '', T.predaj)) : T.nemaDat(ime);
function predaj(zastavica) {
  if (!zastavica) return T.predaj;
  if (otisak(zastavica) !== 3938899119) return T.nije;
  const slika = el('canvas'), c = slika.getContext('2d'); slika.width = (SIRINA + 4) * 4; slika.height = (VISINA + 8) * 4; slika.setAttribute('aria-hidden', 'true');
  let k = 0; const plesi = () => { c.clearRect(0, 0, slika.width, slika.height); crtajMaskiranog(c, 8, (6 - k % 2 * 3) * 4, 4, { korak: k % 2 ? 1 : -1, mase: k % 2, oci: k % 8 > 5 ? 'vv' : '^^' }); k++; };
  plesi(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(plesi, 190);
  document.documentElement.classList.add('root'); $('.ispis label').textContent = 'root ~ #';
  return el('div', 'pobjeda', slika, el('p', '', T.pobjeda));
}
const NAREDBE = {
  help: () => tabela(T.pomoc.map(([n, opis]) => [n, opis])), whoami: () => $('.bio p').textContent, neofetch, put, path: put, kontakt, contact: kontakt,
  radovi: popisRadova, works: popisRadova, ls, cat, zastavica: predaj, flag: predaj, otvori, open: otvori, sudo: () => T.sudo, ctf: () => el('div', '', el('p', '', T.hes), el('p', '', T.zadatak)),
};

const ispis = $('.ispis'), redovi = $('.redovi'), forma = $('.ispis form'), unos = $('#naredba');
const istorija = []; let mjesto = 0, dirnuto = false;

function izvrsi(tekst) {
  const [ime, ...ostalo] = tekst.trim().toLowerCase().split(/\s+/); if (!ime) return;
  istorija.push(tekst.trim()); mjesto = istorija.length;
  if (ime === 'clear') return redovi.replaceChildren();
  const odgovor = ime === T.rijec && !ostalo.length ? T.tacno : Object.hasOwn(NAREDBE, ime) ? NAREDBE[ime](...ostalo) : T.nema(ime);
  redovi.append(el('div', 'unos', el('p', 'naredba', tekst.trim()), typeof odgovor === 'string' ? el('p', '', odgovor) : odgovor));
  // Najstariji redovi odu kad ponestane mjesta, pa se skrola samo odgovor koji je sam viši od prozora.
  while (ispis.scrollHeight > ispis.clientHeight && redovi.children.length > 1) redovi.firstChild.remove();
  ispis.scrollTop = ispis.scrollHeight;
}

export function pokreniTerminal(mirno) {
  forma.addEventListener('submit', e => { e.preventDefault(); dirnuto = true; izvrsi(unos.value); unos.value = ''; });
  unos.addEventListener('input', () => { dirnuto = true; });
  unos.addEventListener('keydown', e => {
    const smjer = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!smjer) return;
    e.preventDefault(); mjesto = Math.min(istorija.length, Math.max(0, mjesto + smjer)); unos.value = istorija[mjesto] ?? '';
  });
  for (const d of $$('.prijedlozi button')) d.addEventListener('click', () => { dirnuto = true; unos.value = ''; izvrsi(d.textContent); });
  $('.prozor').addEventListener('click', e => { if (!e.target.closest('a, button') && getSelection().isCollapsed) unos.focus({ preventScroll: true }); });

  // Kad terminal prvi put dođe na ekran, sam ukuca prvu naredbu.
  const oko = new IntersectionObserver(([u]) => {
    if (!u.isIntersecting) return;
    oko.disconnect(); if (dirnuto) return;
    if (mirno) return izvrsi('neofetch');
    let i = 0;
    const kucaj = setInterval(() => {
      if (dirnuto) return clearInterval(kucaj);
      unos.value = 'neofetch'.slice(0, ++i);
      if (i > 11) { clearInterval(kucaj); unos.value = ''; izvrsi('neofetch'); }
    }, 75);
  }, { threshold: .55 });
  oko.observe($('.prozor'));
}
