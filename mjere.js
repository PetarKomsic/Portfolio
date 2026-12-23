// Ćelija crteža mora biti cijeli broj piksela ekrana, inače se rub zamuti čim je stranica uvećana (npr. na 120 %).
export const gustina = () => devicePixelRatio || 1;
// Najbliža veličina u CSS pikselima u kojoj svaka od n ćelija zauzme cijeli broj piksela ekrana.
export const cijelo = (n, cilj) => n * Math.max(1, Math.round(cilj * gustina() / n)) / gustina();

// Piksel ekrana u CSS pikselima, za zaokruživanje mjera u stil.css.
export const uskladiZrno = () => document.documentElement.style.setProperty('--zrno', 1 / gustina() + 'px');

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
