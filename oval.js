// Prelazak mišem preko linkova u zaglavlju: oko teksta se od miša na obje strane iscrta oval od piksela, a dok miš stoji, svjetlo kruži po njemu.
import { slucaj, stegni, AKCENT, SVIJETLA, BIJELA } from './piksel.js';
import { cijelo, gustina } from './mjere.js';

const mirno = matchMedia('(prefers-reduced-motion: reduce)'), zivi = new Set();

// Ćelije na obodu, redom u krug. Oval ima malo punije uglove od elipse, pa može stajati tijesno uz tekst, a ne siječe kvačice.
function obod(a, b) {
  const niz = [], n = Math.ceil((a + b) * 8), na = v => Math.sign(v) * Math.abs(v) ** .64;
  for (let i = 0; i < n; i++) {
    const t = i / n * 2 * Math.PI, x = Math.round(a * na(Math.cos(t))), y = Math.round(b * na(Math.sin(t))), z = niz.at(-1);
    if (!z || z[0] !== x || z[1] !== y) niz.push([x, y]);
  }
  // Bez duplih ćelija na stepenicama, da linija svuda bude jednako tanka.
  for (let i = niz.length - 2; i > 0; i--) if (Math.abs(niz[i - 1][0] - niz[i + 1][0]) === 1 && Math.abs(niz[i - 1][1] - niz[i + 1][1]) === 1) niz.splice(i, 1);
  return niz;
}

export function zaokruzi(link) {
  const platno = document.createElement('canvas'), tekst = document.createElement('span'); platno.setAttribute('aria-hidden', 'true');
  tekst.append(...link.childNodes); link.append(platno, tekst); link.classList.add('oval');
  const o = { link, platno, tekst, p: 0, cilj: 0, niz: [], start: 0 };
  const idi = (cilj, e) => {
    if (cilj && !o.p) { // mjeri se tek kad zatreba, jer širina teksta zavisi od fonta i uvećanja
      const D = gustina(), v = o.v = cijelo(1, 2.4), a = Math.round((tekst.offsetWidth / 2 + 9) / v), b = Math.round(Math.min(tekst.offsetHeight * .5 + 8, link.offsetHeight / 2 - 5) / v);
      o.niz = obod(a, b); o.a = a + 2; o.b = b + 2; platno.width = 2 * o.a + 1; platno.height = 2 * o.b + 1;
      const w = platno.width * v, h = platno.height * v, ceo = x => Math.round(x * D) / D;
      Object.assign(platno.style, { width: w + 'px', height: h + 'px', left: ceo(tekst.offsetLeft + (tekst.offsetWidth - w) / 2) + 'px', top: ceo(tekst.offsetTop + (tekst.offsetHeight - h) / 2) + 'px' });
      const r = tekst.getBoundingClientRect(), mx = e ? (e.clientX - r.left - r.width / 2) / v : -a, my = e ? (e.clientY - r.top - r.height / 2) / v : 0;
      o.start = o.niz.reduce((n, [x, y], i) => Math.hypot(x - mx, y - my) < Math.hypot(o.niz[n][0] - mx, o.niz[n][1] - my) ? i : n, 0);
    }
    o.cilj = cilj; zivi.add(o);
  };
  link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') idi(1, e); }); link.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') idi(0); });
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) idi(1); }); link.addEventListener('blur', () => idi(0));
}
export function crtajOvale(sad, dt) {
  for (const o of zivi) {
    o.p = mirno.matches ? o.cilj : stegni(o.p + (o.cilj ? dt / .34 : -dt / .2));
    const c = o.platno.getContext('2d'), n = o.niz.length, dokle = (1 - (1 - o.p) ** 2) * (n / 2 + 1), tik = Math.floor(sad / 90);
    c.clearRect(0, 0, o.platno.width, o.platno.height);
    o.niz.forEach(([x, y], i) => {
      const put = Math.min((i - o.start + n) % n, (o.start - i + n) % n); if (put >= dokle) return;
      const svjetlo = mirno.matches ? 99 : (sad / 16 - i % (n / 2) + n * 1e4) % (n / 2), celo = o.p < 1 && dokle - put < 3;
      // Poneki piksel na tren iskoči iz linije.
      const van = !mirno.matches && slucaj(i * 3 + tik) > .94 ? 1 : 0;
      c.fillStyle = celo || svjetlo < 3 ? BIJELA : svjetlo < 9 ? SVIJETLA : AKCENT; c.fillRect(o.a + x + van * Math.sign(x), o.b + y + van * Math.sign(y), 1, 1);
    });
    if (!o.cilj && !o.p) zivi.delete(o);
  }
}
