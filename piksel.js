// Zajednički alat: sve na stranici se prvo nacrta u malu 1-bitnu plohu, pa se svaka upaljena ćelija crta kao kvadrat.
export const BIJELA = '#ffffff', SIVA = '#74747f', CRNA = '#000000';
// Naglasak, njegova svijetla i srednja nijansa, i boja slova koja se na njemu čitaju. Iste su i u stil.css.
export const AKCENT = '#ff9d00', SVIJETLA = '#ffd08a', SREDNJA = '#ffb93d', TINTA = '#000000';
export const stegni = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const meko = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
export const izlaz = t => 1 - (1 - t) ** 4;
// Stalni pseudoslučajni broj za redni broj piksela, da se isti let ponovi pri skrolu nazad.
export const slucaj = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const ploha = document.createElement('canvas');
const pc = ploha.getContext('2d', { willReadFrequently: true });

export function celije(w, h, crtaj) {
  ploha.width = w; ploha.height = h;
  pc.save(); crtaj(pc); pc.restore();
  const d = pc.getImageData(0, 0, w, h).data, van = [], poznate = new Map([AKCENT, SVIJETLA].map(b => [parseInt(b.slice(1), 16), b]));
  for (let i = 0, n = 0; i < d.length; i += 4, n++) {
    if (d[i + 3] < 110) continue;
    van.push({ x: n % w, y: n / w | 0, boja: poznate.get(d[i] << 16 | d[i + 1] << 8 | d[i + 2]) ?? (d[i] > 180 ? BIJELA : SIVA) });
  }
  return van;
}

// redovi: [tekst, font, veličina u ćelijama, pomak udesno, nastavlja li se na isti red]
export function natpis(redovi) {
  let w = 0, y = 0;
  const mjesta = redovi.map(([t, f, px, pomak = 0, isti], i) => {
    pc.font = `${px}px ${f}`; pc.letterSpacing = '1px';
    const m = pc.measureText(t);
    const x = (isti ? w + pomak : pomak) + Math.round(m.actualBoundingBoxLeft); // lijevi rub slova, bez praznine iz fonta
    if (!isti) y += Math.ceil(m.actualBoundingBoxAscent) + (i ? Math.round(px * .1) : 0);
    w = Math.max(w, x + Math.ceil(m.width));
    return [t, f, px, x, y];
  });
  // Ako drugi komad u redu strši iznad prvog, cijeli natpis se spusti.
  const vrh = Math.max(...mjesta.map(([t, f, px, , yy]) => { pc.font = `${px}px ${f}`; return pc.measureText(t).actualBoundingBoxAscent - yy; }), 0);
  const h = y + Math.ceil(vrh) + 2;
  const lista = celije(w + 2, h, c => {
    c.fillStyle = '#fff'; c.letterSpacing = '1px';
    for (const [t, f, px, x, yy] of mjesta) { c.font = `${px}px ${f}`; c.fillText(t, x, yy + Math.ceil(vrh)); }
  });
  return { w: Math.max(...lista.map(p => p.x)) + 1, h, lista };
}

// Prevodi ćelije u piksele ekrana.
export const smjesti = (lista, x0, y0, v) => lista.map(p => ({ ...p, x: Math.round(x0 + p.x * v), y: Math.round(y0 + p.y * v), v }));

// Roj: pikseli jednog crteža koji na skrol odlete i slože drugi.
export class Roj {
  constructor(platno, bojaLeta) {
    this.c = platno; this.x = platno.getContext('2d'); this.leti = bojaLeta; this.mis = null; this.ziv = false;
  }
  get bojaLeta() { return this.leti ?? AKCENT; }
  velicina() {
    this.dpr = Math.min(devicePixelRatio || 1, 3);
    this.w = this.c.width = Math.round(this.c.clientWidth * this.dpr);
    this.h = this.c.height = Math.round(this.c.clientHeight * this.dpr);
  }
  postavi(A, B) {
    const poX = (a, b) => a.x - b.x;
    A = [...A].sort(poX); B = [...B].sort(poX);
    const n = Math.max(A.length, B.length), str = Math.ceil(Math.sqrt(n)), v = A[0].v;
    this.p = Array.from({ length: n }, (_, i) => {
      const a = A[Math.floor(i * A.length / n)], b = B[Math.floor(i * B.length / n)], r = slucaj(i);
      return { a, b, r, kad: (1 - a.x / this.w) * .52 + r * .12, luk: (slucaj(i + 9999) - .5) * this.h * .5,
        cx: Math.round(this.w / 2 + (i % str - str / 2) * v), cy: Math.round(this.h / 2 + (str / 2 - Math.floor(i / str)) * v), ox: 0, oy: 0 };
    });
  }
  // Blok koji se puni dok se stranica učitava.
  punjenje(udio) {
    const { x: c, p } = this; c.clearRect(0, 0, this.w, this.h); c.fillStyle = AKCENT;
    for (let i = 0; i < p.length * udio; i++) c.fillRect(p[i].cx, p[i].cy, p[i].a.v, p[i].a.v);
  }
  rasprsni(t) {
    const c = this.x; c.clearRect(0, 0, this.w, this.h);
    for (const q of this.p) {
      const e = izlaz(stegni((t - q.r * .45) / .55)), v = q.a.v;
      c.fillStyle = e > .86 ? BIJELA : AKCENT;
      c.fillRect(Math.round(lerp(q.cx, q.a.x, e) / v) * v, Math.round((lerp(q.cy, q.a.y, e) + q.luk * .5 * Math.sin(Math.PI * e)) / v) * v, v, v);
    }
  }
  // m: 0 prvi crtež, 1 drugi. ruta: dokle su iscrtani pikseli koji imaju svoj red.
  crtaj(m, ruta = 1) {
    const c = this.x, mis = this.mis, R = 92 * this.dpr, sad = performance.now(), prati = 1 - Math.exp(-Math.min(50, sad - (this.prije ?? 0)) / 95); let boja = '', ziv = false;
    this.prije = sad;
    c.clearRect(0, 0, this.w, this.h);
    for (const q of this.p) {
      const { a, b } = q;
      if (m <= 0 && a.red > ruta) continue;
      const t = stegni((m - q.kad) / .34), e = meko(t);
      let x = lerp(a.x, b.x, e), y = lerp(a.y, b.y, e), v = t < .5 ? a.v : b.v, f = a.boja;
      if (t >= 1) f = b.boja;
      else if (t > 0) { y += q.luk * Math.sin(Math.PI * e); x = Math.round(x / v) * v; y = Math.round(y / v) * v; f = this.bojaLeta; }
      if (mis || q.ox || q.oy) {
        let tx = 0, ty = 0;
        if (mis) {
          const dx = x - mis.x, dy = y - mis.y, d = Math.hypot(dx, dy);
          if (d < R) { const s = (1 - d / R) ** 2 * R * .9 / (d || 1); tx = dx * s; ty = dy * s; }
        }
        q.ox += (tx - q.ox) * prati; q.oy += (ty - q.oy) * prati;
        if (Math.abs(q.ox) + Math.abs(q.oy) < .4 && !tx && !ty) q.ox = q.oy = 0;
        else { ziv = true; x += Math.round(q.ox / v) * v; y += Math.round(q.oy / v) * v; if (Math.abs(q.ox) + Math.abs(q.oy) > v * 1.5) f = this.bojaLeta; }
      }
      if (f !== boja) c.fillStyle = boja = f;
      c.fillRect(Math.round(x), Math.round(y), v, v);
    }
    this.ziv = ziv;
  }
}
