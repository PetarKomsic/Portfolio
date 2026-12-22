// Crna rupa: za svaku ćeliju se prati put zrake svjetlosti koju gravitacija savija, pa se iza rupe vidi i zadnja strana diska.
// Slika se računa u maloj rezoluciji i svodi na pet boja tačkanjem, da liči na ostatak stranice.
import { stegni, lerp, AKCENT, SVIJETLA } from './piksel.js';

const SJENCILO = `precision highp float;
uniform vec2 v; uniform float t, nagib, rub; uniform vec2 mis; uniform vec3 a, s;
float h(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float sum(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float vlakna(float r, float k) { vec3 q = vec3(cos(k) * 1.6, sin(k) * 1.6, r * 2.6); return sum(q * 1.5) * .6 + sum(q * 3.7 + 9.) * .4; }
float bajer(vec2 p) { return fract(p.x / 2. + p.y * p.y * .75); }
float tacke(vec2 p) { return bajer(floor(p / 2.)) * .25 + bajer(p); }
void main() {
  vec2 px = floor(gl_FragCoord.xy), uv = (px + .5 - .5 * v) / min(v.y, v.x * .62);
  float kosina = -.2 + mis.x * .05; uv = mat2(cos(kosina), sin(kosina), -sin(kosina), cos(kosina)) * uv;
  float n = nagib + mis.y * .07;
  vec3 naprijed = vec3(0., -sin(n), cos(n)), gore = vec3(0., cos(n), sin(n)), p = -naprijed * 17., d = normalize(naprijed * 1.05 + vec3(uv.x, 0., 0.) + gore * uv.y);
  float L = dot(cross(p, d), cross(p, d)), sjaj = 0., prolaz = 1., upala = 0., najblize = 99.;
  // Zraka krene tek od ruba prostora oko rupe; koja ga promaši ide pravo do zvijezda.
  float b0 = dot(p, d), d0 = b0 * b0 - dot(p, p) + 110.; if (d0 > 0.) p += d * (-b0 - sqrt(d0));
  for (int i = 0; i < 150; i++) {
    if (d0 <= 0.) break;
    float r2 = dot(p, p), r = sqrt(r2);
    if (r < 1.02) { upala = 1.; break; }
    if (r > 10.6 && dot(p, d) > 0.) break;
    najblize = min(najblize, r);
    float korak = r * mix(.035, .11, smoothstep(1.4, 4.2, r));
    vec3 u = -1.5 * L * p / (r2 * r2 * r), q = p + d * korak; d += u * korak;
    if (p.y * q.y < 0.) {
      vec3 c = mix(p, q, p.y / (p.y - q.y)); float R = length(c.xz);
      if (R > 2.3 && R < 9.) {
        // Dvije faze istog uzorka se pretapaju, inače bi se vlakna s vremenom namotala u kašu.
        float k = atan(c.z, c.x), w = 5.2 / pow(R, 1.5), T = 9., f = fract(t / T), g = fract(t / T + .5);
        float gas = mix(vlakna(R, k - w * f * T), vlakna(R + 5., k - w * g * T), abs(2. * f - 1.));
        float jacina = pow(2.9 / R, 1.35) * smoothstep(2.3, 2.9, R) * smoothstep(9., 5.6, R) * (.22 + 1.9 * gas * gas);
        float b = sqrt(.5 / (R - 1.)); vec3 smjer = normalize(vec3(-c.z, 0., c.x)); // strana koja ide prema nama svijetli jače
        jacina *= pow(sqrt(1. - b * b) / (1. + b * dot(smjer, normalize(d))), 2.6);
        sjaj += prolaz * jacina * 1.15; prolaz *= 1. - clamp(gas * 1.25 * smoothstep(9., 6., R), 0., .92);
      }
    }
    p = q;
  }
  if (upala < .5) sjaj += prolaz * 1.2 * exp(-max(0., najblize - 1.52) * 17.); // prsten svjetlosti na rubu sjenke
  float zvijezda = 0.;
  if (upala < .5) {
    vec3 q = normalize(d) * 230.; float z = h(floor(q));
    vec2 kraj = smoothstep(vec2(0.), vec2(.16), .5 - abs(gl_FragCoord.xy / v - .5));
    zvijezda = step(.9988, z) * prolaz * mix(1., kraj.x * kraj.y, rub) * (.45 + .55 * sin(t * 1.7 + z * 9e3));
  }
  float nivo = floor(clamp(1. - exp(-sjaj * 1.5), 0., .999) * 4. + tacke(px) * .98);
  if (zvijezda > .3) nivo = max(nivo, zvijezda > .75 ? 4. : 3.);
  vec3 boja = nivo < .5 ? vec3(0.) : nivo < 1.5 ? a * .42 : nivo < 2.5 ? a : nivo < 3.5 ? s : vec3(1.);
  gl_FragColor = vec4(boja, 1.);
}`;

const platno = document.createElement('canvas');
const gl = platno.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
const zamjena = new Image(); let u = null;
function pripremi() {
  const dio = (vrsta, kod) => { const d = gl.createShader(vrsta); gl.shaderSource(d, kod); gl.compileShader(d); return d; };
  const p = gl.createProgram(); gl.attachShader(p, dio(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }')); gl.attachShader(p, dio(gl.FRAGMENT_SHADER, SJENCILO)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const mjesto = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(mjesto); gl.vertexAttribPointer(mjesto, 2, gl.FLOAT, false, 0, 0);
  u = Object.fromEntries(['v', 't', 'nagib', 'rub', 'mis', 'a', 's'].map(i => [i, gl.getUniformLocation(p, i)]));
}
if (gl) { pripremi(); platno.addEventListener('webglcontextlost', () => { u = null; zamjena.src = 'slike/rupa.webp'; }); }
if (!u) zamjena.src = 'slike/rupa.webp'; // bez WebGL-a stoji slika

const rgb = b => [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16) / 255);
let dodatak = 0, sporih = 0, zadnji = 0, mx = 0, my = 0, w = 0, h = 0;
// c crta u pikselima ekrana. e: 0 preko cijelog ekrana, 1 na svom mjestu pored teksta.
export function crtajRupu(c, x, y, sirina, visina, e, sad, dt, mis) {
  if (!u) { if (zamjena.naturalWidth) { const m = Math.min(sirina / zamjena.naturalWidth, visina / zamjena.naturalHeight), a = zamjena.naturalWidth * m, b = zamjena.naturalHeight * m; c.save(); c.beginPath(); c.rect(x, y, sirina, visina); c.clip(); c.drawImage(zamjena, x + (sirina - a) / 2, y + (visina - b) / 2, a, b); c.restore(); } return; }
  // Na sporijem uređaju ćelija postane krupnija, da skrol ostane gladak.
  sporih = dt > .03 ? sporih + 1 : Math.max(0, sporih - .5); if (sporih > 12 && dodatak < 4) { dodatak++; sporih = 0; }
  const D = devicePixelRatio || 1, v = Math.max(2, Math.round(1.45 * D)) + dodatak, k = 1 - Math.exp(-dt * 3);
  mx += ((mis ? mis.x / innerWidth * 2 - 1 : 0) - mx) * k; my += ((mis ? mis.y / innerHeight * 2 - 1 : 0) - my) * k;
  const nw = Math.ceil(sirina / v), nh = Math.ceil(visina / v);
  // Najviše 60 slika u sekundi, i kad ekran osvježava brže: dok se skuplja, između dvije slike stoji prethodna.
  if (!w || sad - zadnji > 15) {
    w = nw; h = nh; zadnji = sad;
    if (platno.width < w || platno.height < h) { platno.width = Math.max(platno.width, w); platno.height = Math.max(platno.height, h); }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.v, w, h); gl.uniform1f(u.t, sad / 1000 % 9000); gl.uniform1f(u.nagib, lerp(.46, .125, stegni(e))); gl.uniform1f(u.rub, stegni(e * 1.4)); gl.uniform2f(u.mis, mx, my);
    gl.uniform3fv(u.a, rgb(AKCENT)); gl.uniform3fv(u.s, rgb(SVIJETLA)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  c.imageSmoothingEnabled = false; c.drawImage(platno, 0, platno.height - h, w, h, Math.round(x + (sirina - w * v) / 2), Math.round(y + (visina - h * v) / 2), w * v, h * v);
}
