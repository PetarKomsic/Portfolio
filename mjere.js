// Ćelija slova i crteža mora biti cijeli broj piksela ekrana, inače se rub zamuti čim je stranica uvećana (npr. na 120 %).
// Zato se za svaku veličinu iz stil.css (--c-...) ovdje bira najbliža mreža fonta i cijelo uvećanje.
const korijen = document.documentElement;
const tekst = [['Tekst 22', 22, 9], ['Tekst 27', 27, 9], ['Tekst 33', 33, 9]];
const naslov = [['Tekst 22', 22, 2, 2], ['Tekst 27', 27, 2, 2], ['Naslov 33', 33, 2], ['Naslov 40', 40, 9], ['Naslov 44', 44, 9]]; // [font, ćelija po em, najveće uvećanje, najmanje]
const ULOGE = { t0: tekst, t1: tekst, tb: tekst, t2: naslov, t3: naslov, tl: naslov };

export const gustina = () => devicePixelRatio || 1;
// Najbliža veličina u CSS pikselima u kojoj svaka od n ćelija zauzme cijeli broj piksela ekrana.
export const cijelo = (n, cilj) => n * Math.max(1, Math.round(cilj * gustina() / n)) / gustina();

export function uskladiSlova() {
  const stil = getComputedStyle(korijen), D = gustina();
  for (const [uloga, mreze] of Object.entries(ULOGE)) {
    const cilj = parseFloat(stil.getPropertyValue('--c-' + uloga)) * D; let izbor = null;
    for (const [font, n, najvise, najmanje = 1] of mreze) {
      for (let k = najmanje; k <= najvise; k++) {
        const greska = Math.abs(Math.log(n * k / cilj)) - n * .0004; // od dvije jednako bliske, gušća mreža
        if (!izbor || greska < izbor.greska) izbor = { font, px: n * k, greska };
      }
    }
    korijen.style.setProperty(`--${uloga}`, izbor.px / D + 'px'); korijen.style.setProperty(`--f${uloga}`, `"${izbor.font}"`);
  }
  korijen.style.setProperty('--zrno', 1 / D + 'px');
}

// Slovo koje počne na pola piksela (centriran ili desno poravnat tekst) dobije mutan rub, pa se svaki tekst pomjeri na najbliži cijeli piksel.
export function poravnaj(dio) {
  const D = gustina(), cvorovi = document.createTreeWalker(dio, NodeFilter.SHOW_TEXT), r = document.createRange(), mjesta = new Map(), pomaci = new Map();
  for (const e of dio.querySelectorAll('[data-pomak]')) { e.style.left = ''; delete e.dataset.pomak; }
  for (let n; (n = cvorovi.nextNode());) if (n.data.trim() && !mjesta.has(n.parentElement)) { r.selectNodeContents(n); const o = r.getClientRects()[0]; if (o) mjesta.set(n.parentElement, o.left * D); }
  for (const [e, x] of mjesta) {
    let vec = 0; for (let p = e.parentElement; p && p !== dio; p = p.parentElement) vec += pomaci.get(p) ?? 0;
    const pomak = Math.round(x + vec) - x - vec; if (Math.abs(pomak) > .04) pomaci.set(e, pomak);
  }
  for (const [e, pomak] of pomaci) if (!/absolute|fixed|sticky/.test(getComputedStyle(e).position)) { e.dataset.pomak = ''; e.style.left = pomak / D + 'px'; }
}
