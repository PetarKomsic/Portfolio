"""Pravi pikselne fontove "Tekst", "Naslov" i "Natpis" od fonta Inter Tight (OFL).

Svako slovo se rasterizuje na malu mrežu, pa se od upaljenih ćelija složi obris.
Broj u imenu je broj ćelija po em. Font je oštar samo kad je ćelija cijeli broj piksela ekrana,
pa mjere.js za svaku veličinu i uvećanje stranice izabere mrežu koja se najbolje uklapa.
Tekst ima liniju od jedne ćelije, Naslov od dvije, a Natpis je za velike riječi koje se crtaju na platnu.

Pokretanje (izvor je InterTight[wght].ttf s Google Fontsa):
uv run --with freetype-py --with fonttools --with brotli --with uharfbuzz python napravi-font.py InterTight.ttf
"""
import io, pathlib, sys
import freetype as ft
import uharfbuzz as hb
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

OVDJE = pathlib.Path(__file__).parent
CELIJA = 100
ZNAKOVI = {chr(k) for k in range(32, 127)} | set('čćšžđČĆŠŽĐ–—…„“”’·×°')
# Strelica nacrtana ručno, da joj linija bude ista kao kod slova. Prvi broj je visina gornjeg reda iznad osnovne linije.
CRTANI = {
    '→': (10, ['.......X...', '........X..', '.........X.', 'XXXXXXXXXXX', '.........X.', '........X..', '.......X...']),
}


def otpakuj():
    podaci = pathlib.Path(sys.argv[1]).read_bytes()
    return TTFont(io.BytesIO(podaci)), podaci


def bitmapa(lice, znak):
    lice.load_char(znak, ft.FT_LOAD_RENDER | ft.FT_LOAD_TARGET_MONO | ft.FT_LOAD_FORCE_AUTOHINT)
    g, b = lice.glyph, lice.glyph.bitmap
    celije = {(g.bitmap_left + x, g.bitmap_top - 1 - y) for y in range(b.rows) for x in range(b.width)
              if b.buffer[y * b.pitch + (x >> 3)] >> (7 - (x & 7)) & 1}
    return celije, round(g.linearHoriAdvance / 65536)


def obris(celije):
    """Prati rub upaljenih ćelija; dodir samo uglovima ostaje razdvojen, da se obrisi ne ukrste."""
    ivice = {}
    def dodaj(a, b): ivice.setdefault(a, []).append(b)
    for x, y in celije:
        if (x, y + 1) not in celije: dodaj((x, y + 1), (x + 1, y + 1))
        if (x + 1, y) not in celije: dodaj((x + 1, y + 1), (x + 1, y))
        if (x, y - 1) not in celije: dodaj((x + 1, y), (x, y))
        if (x - 1, y) not in celije: dodaj((x, y), (x, y + 1))
    pero = TTGlyphPen(None)
    while ivice:
        pocetak = min(ivice); put, smjer = [pocetak], None
        while True:
            a = put[-1]; izbor = ivice[a]
            # Na uglu gdje se dvije ćelije dodiruju skreće udesno i tako ostaje na istoj ćeliji.
            b = izbor[0] if len(izbor) == 1 else next(q for q in izbor if (q[0] - a[0], q[1] - a[1]) == (smjer[1], -smjer[0]))
            izbor.remove(b)
            if not izbor: del ivice[a]
            smjer = (b[0] - a[0], b[1] - a[1])
            if b == pocetak: break
            put.append(b)
        uglovi = [p for i, p in enumerate(put) if (p[0] - put[i - 1][0], p[1] - put[i - 1][1]) !=
                  (put[(i + 1) % len(put)][0] - p[0], put[(i + 1) % len(put)][1] - p[1])]
        pero.moveTo((uglovi[0][0] * CELIJA, uglovi[0][1] * CELIJA))
        for x, y in uglovi[1:]: pero.lineTo((x * CELIJA, y * CELIJA))
        pero.closePath()
    return pero.glyph()


def razmaci(podaci, debljina, slova, ppem):
    """Razmaci između parova iz izvornog fonta, zaokruženi na cijelu ćeliju."""
    lice = hb.Face(podaci); font = hb.Font(lice); font.set_variations({'wght': debljina})
    def sirina(t):
        b = hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(font, b, {'liga': False})
        return sum(p.x_advance for p in b.glyph_positions)
    sama = {z: sirina(z) for z in slova}
    van = {}
    for a in slova:
        for b in slova:
            k = round((sirina(a + b) - sama[a] - sama[b]) / lice.upem * ppem)
            if k < 0: van[a, b] = k
    return van


def napravi(ime, datoteka, ppem, debljina, samo=None):
    izvor, podaci = otpakuj()
    lice = ft.Face(io.BytesIO(podaci)); lice.set_var_design_coords([debljina]); lice.set_pixel_sizes(0, ppem)
    znakovi = [chr(k) for k in sorted(izvor.getBestCmap()) if chr(k) in (samo or ZNAKOVI)]
    glifi, sirine, mapa = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (ppem // 2 * CELIJA, 0)}, {}
    for z in znakovi:
        celije, korak = bitmapa(lice, z); n = f'u{ord(z):04X}'
        if samo: celije = {(x, y) for x, y in celije if y >= 0}  # velika slova ne strše ispod osnovne linije
        glifi[n] = obris(celije); mapa[ord(z)] = n
        sirine[n] = (korak * CELIJA, min((x for x, _ in celije), default=0) * CELIJA)
    if samo is None:
        for z, (vrh, redovi) in CRTANI.items():
            celije = {(x + 1, vrh - 1 - y) for y, r in enumerate(redovi) for x, c in enumerate(r) if c == 'X'}
            n = f'u{ord(z):04X}'; glifi[n] = obris(celije); mapa[ord(z)] = n
            sirine[n] = ((len(redovi[0]) + 2) * CELIJA, min(x for x, _ in celije) * CELIJA)
    fb = FontBuilder(ppem * CELIJA, isTTF=True)
    fb.setupGlyphOrder(list(glifi)); fb.setupCharacterMap(mapa); fb.setupGlyf(glifi); fb.setupHorizontalMetrics(sirine)
    gore, dolje = round(ppem * 1.0) * CELIJA, -round(ppem * .27) * CELIJA
    fb.setupHorizontalHeader(ascent=gore, descent=dolje)
    fb.setupNameTable({'familyName': ime, 'styleName': 'Regular', 'copyright': izvor['name'].getDebugName(0),
                       'licenseDescription': 'Prerada fonta Inter Tight, SIL Open Font License 1.1', 'licenseInfoURL': 'https://openfontlicense.org'})
    fb.setupOS2(sTypoAscender=gore, sTypoDescender=dolje, usWinAscent=gore, usWinDescent=-dolje, usWeightClass=400)
    fb.setupPost()
    slova = [z for z in znakovi if z.isalpha() and (ord(z) < 128 or z in 'čćšžđČĆŠŽĐ')]
    par = razmaci(podaci, debljina, slova, ppem)
    if par:
        redovi = '\n'.join(f'  pos u{ord(a):04X} u{ord(b):04X} {k * CELIJA};' for (a, b), k in par.items())
        addOpenTypeFeaturesFromString(fb.font, f'feature kern {{\n{redovi}\n}} kern;')
    fb.font.flavor = 'woff2'; fb.font.save(OVDJE / datoteka)
    print(datoteka, len(mapa), 'znakova,', len(par), 'parova,', (OVDJE / datoteka).stat().st_size, 'B')


for ppem in (22, 27, 33): napravi(f'Tekst {ppem}', f'tekst-{ppem}.woff2', ppem, 200)
for ppem, debljina in ((33, 380), (40, 310), (44, 300)): napravi(f'Naslov {ppem}', f'naslov-{ppem}.woff2', ppem, debljina)
napravi('Natpis', 'natpis.woff2', 44, 170, set('ABCDEFGHIJKLMNOPQRSTUVWXYZČĆŠŽĐ '))
