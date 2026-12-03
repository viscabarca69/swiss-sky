"""Echte Gebäude für die ganze Schweiz (mit Liechtenstein und den Grenzräumen Basel, Genf, Hochrhein/Konstanz, Vorarlberg, Como/Varese)
aus OpenStreetMap (Geofabrik-Auszüge, © OpenStreetMap-Mitwirkende, ODbL); Geschosszahl, Baujahr und Gebäudeklasse aus dem GWR (BFS, öffentliche Daten).
Jedes Gebäude wird zu 1–4 gedrehten Rechtecken (kleinstes umschliessendes Rechteck, L-/U-Formen geteilt), mit Traufhöhe, Dachform, Dach- und Wandfarbe.
Ausgabe: <out>/houses.txt (+ _2, _3 … je ≤ 14 MB): Base64 einer gzip-Datei «SSH2» (houses_pack.py packt das hier beschriebene SSH1), <out>/houses_info.json
Aufruf: python3 tools/pipeline/osm_houses.py out   (braucht osmium-tool und pyosmium)

Format SSH1 (alles little-endian): b'SSH1', uint32 Länge des JSON-Kopfs, JSON-Kopf, dann die Ebenen hintereinander (Längen im Kopf).
Kopf: {v, half, blk (Blockgrösse m), q (m je Einheit), n, bl:[bx,bz,anzahl,…] (Blöcke in Datei-Reihenfolge), cov:{res,n,b64} (1-km-Zellen mit echten Daten),
       planes:[[name,länge],…], esc}
Je Gebäude-Rechteck (in Block-Reihenfolge, im Block nach z, x sortiert):
  dzl/dzh  z-Abstand zum Vorgänger im Block (Einheiten q), x0l/x0h x im Block (q)
  w, d     kurze/lange Seite (q; 255 = Escape → nächster uint16 aus «esc» in q)
  ang      Richtung der langen Seite: a = ang/256·π (three.js: Drehung um y, lokale z-Achse = lange Seite)
  he       Traufhöhe: c ≤ 200 → c·0.25 m, sonst 50 + (c−200)·2.5 m
  hr       Dachhöhe in 0.1 m
  t1       Dachform·32 + Dachfarbe (Form 0 flach, 1 Satteldach, 2 Walmdach, 3 Turmhelm/Zeltdach, 4 Pultdach)
  t2       Fassade·16 + Wandfarbe (Fassade 0 Wohnhaus, 1 ohne Fenster (Scheune, Garage, Halle), 2 Büro/Glas, 3 Kirche)
"""
import sys, os, re, math, json, gzip, base64, struct, time, zipfile, io, csv, sqlite3, subprocess, urllib.request, random
from array import array
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import LAT0, LON0, KX, KZ, HALF

# Schweiz als ganzer Auszug (Geofabrik, sonst Spiegel von openstreetmap.fr); Grenzräume über Overpass in Kacheln (Doppelte über die OSM-ID weg)
CH_URLS = ['https://download.openstreetmap.fr/extracts/europe/switzerland-latest.osm.pbf', 'https://download.geofabrik.de/europe/switzerland-latest.osm.pbf']  # OSM-FR: breiterer Grenzstreifen
BOXES = {  # Süd, West, Nord, Ost
    'basel': (47.42, 7.25, 47.72, 7.80),       # Saint-Louis, Huningue, Blotzheim, Weil am Rhein, Lörrach
    'genf': (46.05, 5.85, 46.45, 6.60),        # Pays de Gex, Annemasse, Saint-Julien
    'hochrhein': (47.52, 7.70, 47.80, 9.25),   # Rheinfelden (D), Waldshut, Jestetten, Singen, Konstanz
    'vorarlberg': (47.20, 9.50, 47.56, 9.80),  # Bregenz, Dornbirn, Feldkirch
    'liechtenstein': (47.04, 9.47, 47.28, 9.64),
    'como': (45.75, 8.70, 46.10, 9.25),        # Como, Varese, Campione
}
# Nachbarn als Auszüge (openstreetmap.fr, Namen geraten – was fehlt, wird übersprungen): schneller als Overpass
OSMFR = 'https://download.openstreetmap.fr/extracts/europe/'
NEIGH = [('haut_rhin', ['france/grand_est/haut_rhin', 'france/alsace/haut_rhin', 'france/haut_rhin'], 'basel'),
         ('baden_wuerttemberg', ['germany/baden_wurttemberg', 'germany/baden-wuerttemberg', 'germany/baden_wuerttemberg', 'germany/baden-wurttemberg', 'GF:germany/baden-wuerttemberg/freiburg-regbez'], 'basel', 'hochrhein'),
         ('haute_savoie', ['france/auvergne_rhone_alpes/haute_savoie', 'france/rhone_alpes/haute_savoie', 'france/haute_savoie'], 'genf'),
         ('ain', ['france/auvergne_rhone_alpes/ain', 'france/rhone_alpes/ain', 'france/ain'], 'genf'),
         ('vorarlberg', ['austria/vorarlberg'], 'vorarlberg'),
         ('lombardia', ['italy/lombardia'], 'como')]
JOBS = []
try:
    JOBS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'jobs.txt')).read().split()
except OSError:
    pass
if 'nobox' in JOBS: BOXES = {}
BLK, Q = 2000, 0.25
NB = int(2 * HALF // BLK) + 1
out = sys.argv[1] if len(sys.argv) > 1 else 'out'
os.makedirs(out, exist_ok=True)
work = os.path.join(out, '_osm'); os.makedirs(work, exist_ok=True)
T0 = time.time()
subprocess.run(['osmium', '--version'])
def log(*a): print(f'[{time.time() - T0:6.0f}s]', *a, flush=True)

def fetch(url, dst, tries=3):
    if os.path.exists(dst) and os.path.getsize(dst) > 1000: return dst
    for k in range(tries):
        try:
            subprocess.run(['curl', '-sSfL', '--connect-timeout', '20', '--retry', '3', '-o', dst, url], check=True); return dst
        except Exception as ex:
            log('Fehler', url, ex); time.sleep(5 * (k + 1))
    return None

def xz(lat, lon): return (lon - LON0) * KX, -(lat - LAT0) * KZ

# ---------- 1) Schweiz: Auszug holen, auf Gebäude zuschneiden ----------
pbfs = []
f = None
for u in CH_URLS:
    f = fetch(u, os.path.join(work, 'switzerland.osm.pbf'))
    if f: log('Auszug', u, os.path.getsize(f) // 1e6, 'MB'); break
if f:
    b = os.path.join(work, 'switzerland_b.osm.pbf')
    subprocess.run(['osmium', 'tags-filter', '-O', f, 'a/building', 'a/building:part=tower,steeple,bell_tower,campanile', 'a/man_made=tower', '-o', b], check=True)
    pbfs.append(('switzerland', b, None)); log('Gebäude-Auszug', os.path.getsize(b) // 1e6, 'MB'); os.remove(f)

COVB = dict(BOXES)
if 'nooverpass' in JOBS:
    COVB = {}
    for nm, paths, *boxes in NEIGH:
        f = None
        for pth in paths:
            u = ('https://download.geofabrik.de/europe/' + pth[3:]) if pth.startswith('GF:') else OSMFR + pth
            f = fetch(u + '-latest.osm.pbf', os.path.join(work, nm + '.osm.pbf'), tries=1)
            if f: break
        if not f: log('Nachbar fehlt', nm); continue
        for bn in boxes:
            s_, w_, n_, e_ = BOXES[bn]; cut = os.path.join(work, f'{nm}_{bn}.osm.pbf'); b = cut[:-8] + '_b.osm.pbf'
            subprocess.run(['osmium', 'extract', '-O', '-s', 'complete_ways', '-b', f'{w_},{s_},{e_},{n_}', f, '-o', cut], check=True)
            subprocess.run(['osmium', 'tags-filter', '-O', cut, 'a/building', 'a/building:part=tower,steeple,bell_tower,campanile', 'a/man_made=tower', '-o', b], check=True)
            pbfs.append((f'{nm}/{bn}', b, None)); os.remove(cut)  # Abdeckung im Ausland: Zellen mit Gebäuden (das Spiel rechnet sie selbst)
        log('Nachbar', nm, os.path.getsize(f) // 1e6, 'MB'); os.remove(f)
    BOXES = {}  # kein Overpass

# Abdeckung: 1-km-Zellen innerhalb der Schweizer Grenze (js/area_ch.js) oder eines Grenzraum-Rechtecks
NC = int(2 * HALF // 1000)
cov = bytearray(NC * NC)
try:
    import numpy as np
    from common import ROOT, _json_after
    BORDER = _json_after(open(os.path.join(ROOT, 'js', 'area_ch.js'), encoding='utf-8').read(), 'BORDER')
    cx = (np.arange(NC) + 0.5) * 1000 - HALF
    X, Z = np.meshgrid(cx, cx)
    inside = np.zeros(X.shape, bool)
    for r in BORDER:
        xa, za = np.array(r[0::2], float), np.array(r[1::2], float); xb, zb = np.roll(xa, -1), np.roll(za, -1)
        for i in range(len(xa)):
            c = ((za[i] > Z) != (zb[i] > Z)) & (X < (xb[i] - xa[i]) * (Z - za[i]) / (zb[i] - za[i] + 1e-12) + xa[i])
            inside ^= c
    log('Schweiz-Zellen', int(inside.sum()))
    for name, (s_, w_, n_, e_) in COVB.items():
        x0, z1 = xz(s_, w_); x1, z0 = xz(n_, e_)
        inside |= (X > x0) & (X < x1) & (Z > z0) & (Z < z1)
    cov = bytearray(inside.astype(np.uint8).ravel())
    log('Abdeckung', int(inside.sum()), 'km²-Zellen')
except Exception as ex:
    log('Abdeckung Fehler', repr(ex))

# ---------- 2) GWR: Geschosse, Klasse, Baujahr (Punkte in LV95) ----------
GW = {}  # (gx, gz) 40-m-Zelle -> [(x, z, geschosse, klasse, baujahr)]
def lv2wgs(E, N):
    y = (E - 2600000) / 1e6; x = (N - 1200000) / 1e6
    lam = (2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3) * 100 / 36
    phi = (16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x ** 3) * 100 / 36
    return phi, lam
def num(v):
    try: return float(v)
    except Exception: return None
def gwr_rows():
    zf = fetch('https://public.madd.bfs.admin.ch/ch.zip', os.path.join(work, 'gwr.zip'))
    if not zf: return
    Z = zipfile.ZipFile(zf); names = Z.namelist(); log('GWR-Archiv', names[:12])
    sq = [n for n in names if n.endswith('.sqlite') or n.endswith('.db')]
    if sq:
        p = Z.extract(sq[0], work); con = sqlite3.connect(p)
        tabs = [r[0] for r in con.execute("select name from sqlite_master where type='table'")]; log('Tabellen', tabs)
        t = next((t for t in tabs if t.lower() in ('building', 'gebaeude', 'batiment')), tabs[0])
        cols = [r[1] for r in con.execute(f'pragma table_info({t})')]; log('Spalten', cols[:40])
        lc = {c.lower(): c for c in cols}
        want = ['gkode', 'gkodn', 'gastw', 'gklas', 'gbauj', 'gstat']
        sel = ','.join(lc.get(w, 'NULL') for w in want)
        for r in con.execute(f'select {sel} from {t}'): yield r
        return
    cs = [n for n in names if 'gebaeude' in n.lower() and n.lower().endswith(('.csv', '.txt'))] or [n for n in names if n.lower().endswith('.csv')]
    with Z.open(cs[0]) as fh:
        txt = io.TextIOWrapper(fh, encoding='utf-8', errors='replace'); head = txt.readline()
        delim = '\t' if '\t' in head else ';' if ';' in head else ','
        hd = [h.strip().lower() for h in head.split(delim)]; log('Spalten', hd[:40])
        ix = [hd.index(w) if w in hd else None for w in ['gkode', 'gkodn', 'gastw', 'gklas', 'gbauj', 'gstat']]
        for row in csv.reader(txt, delimiter=delim):
            yield tuple(row[i] if i is not None and i < len(row) else None for i in ix)
try:
    n = 0
    for E, N, fl, kl, bj, st in gwr_rows():
        E, N = num(E), num(N)
        if not E or not N: continue
        st = num(st)
        if st and st not in (1004, 1003): continue  # bestehend / im Bau
        lat, lon = lv2wgs(E, N); x, z = xz(lat, lon)
        GW.setdefault((int(x // 40), int(z // 40)), []).append((x, z, num(fl) or 0, int(num(kl) or 0), int(num(bj) or 0)))
        n += 1
    log('GWR-Gebäude', n)
except Exception as ex:
    log('GWR Fehler', repr(ex))

def gwr_in(poly, x0, z0, x1, z1):
    best = None
    for gx in range(int(x0 // 40), int(x1 // 40) + 1):
        for gz in range(int(z0 // 40), int(z1 // 40) + 1):
            for p in GW.get((gx, gz), ()):
                if pip(p[0], p[1], poly) and (best is None or p[2] > best[2]): best = p
    return best

def pip(x, z, P):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        xi, zi = P[i]; xj, zj = P[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi: c = not c
        j = i
    return c

# ---------- 3) Geometrie: kleinstes umschliessendes Rechteck, bei L/U-Formen teilen ----------
def area(P):
    s = 0.0
    for i in range(len(P)):
        x0, z0 = P[i - 1]; x1, z1 = P[i]; s += x0 * z1 - x1 * z0
    return abs(s) / 2

def min_rect(P):
    best = None
    n = len(P)
    if n > 40:  # grosse Umrisse: nur konvexe Hülle prüfen
        P = hull(P); n = len(P)
    for i in range(n):
        ax, az = P[i - 1]; bx, bz = P[i]; dx, dz = bx - ax, bz - az; L = math.hypot(dx, dz)
        if L < 0.3: continue
        ux, uz = dx / L, dz / L
        u0 = v0 = 1e18; u1 = v1 = -1e18
        for x, z in P:
            u = x * ux + z * uz; v = -x * uz + z * ux
            if u < u0: u0 = u
            if u > u1: u1 = u
            if v < v0: v0 = v
            if v > v1: v1 = v
        A = (u1 - u0) * (v1 - v0)
        if best is None or A < best[0]: best = (A, ux, uz, u0, u1, v0, v1)
    return best

def hull(P):
    pts = sorted(set(P))
    if len(pts) < 3: return pts
    def cr(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]

from PIL import Image, ImageDraw
import numpy as np
def split_rects(outer, inners, R, depth=0):
    """Rechteck R=(A,ux,uz,u0,u1,v0,v1) mit schlechter Füllung in 2 Teile schneiden (rekursiv bis 4)."""
    A, ux, uz, u0, u1, v0, v1 = R
    L, W = u1 - u0, v1 - v0
    r = max(0.5, math.sqrt(L * W) / 70)
    nu, nv = max(2, int(math.ceil(L / r))), max(2, int(math.ceil(W / r)))
    im = Image.new('L', (nu, nv), 0); dr = ImageDraw.Draw(im)
    tr = lambda P: [((x * ux + z * uz - u0) / r, (-x * uz + z * ux - v0) / r) for x, z in P]
    dr.polygon(tr(outer), fill=1)
    for h in inners: dr.polygon(tr(h), fill=0)
    M = np.asarray(im, bool)
    return [(ux, uz, u0 + a * r, u0 + b * r, v0 + c * r, v0 + d * r) for a, b, c, d in cut(M, depth)]

def bbox(M):
    rows, cols = np.where(M.any(1))[0], np.where(M.any(0))[0]
    if not len(rows): return None
    return cols[0], cols[-1] + 1, rows[0], rows[-1] + 1
def cut(M, depth):
    """Maske M (Zeilen v, Spalten u) in bis zu 4 Rechtecke [(u0,u1,v0,v1) in Pixeln]. Schnitte nur an Stufen des Umrisses (einspringende Ecken),
    je Schnitt wird weiter unterteilt; genommen wird die beste Füllung, und nur wenn sie deutlich besser ist als ein Rechteck"""
    bb = bbox(M)
    if bb is None: return []
    a, b, c, d = bb; M = M[c:d, a:b]; tot = M.sum(); fill = tot / M.size
    if fill > 0.82 or depth >= 2 or tot < 40: return [(a, b, c, d)]
    best = None
    for axis in (0, 1):
        MM = M if axis == 0 else M.T
        n = MM.shape[1]
        if n < 4: continue
        ch = np.abs(np.diff(MM.astype(np.int8), axis=1)).sum(0)  # Stufe zwischen Spalte k-1 und k
        ch[0] = 0; ch[-1] = 0
        for i in np.argsort(ch)[::-1][:3 if depth == 0 else 2]:
            if ch[i] < max(3, 0.12 * MM.shape[0]): break
            k = int(i) + 1
            parts = [(M[:, :k], 0, 0), (M[:, k:], k, 0)] if axis == 0 else [(M[:k, :], 0, 0), (M[k:, :], 0, k)]
            res = []
            for P, oa, oc in parts:
                for (pa, pb, pc, pd) in cut(P, depth + 1): res.append((a + oa + pa, a + oa + pb, c + oc + pc, c + oc + pd))
            eff = tot / max(1, sum((q[1] - q[0]) * (q[3] - q[2]) for q in res))
            if best is None or eff > best[0]: best = (eff, res)
    return best[1] if best and best[0] >= fill + 0.12 else [(a, b, c, d)]

# ---------- 4) Höhe, Dach, Farben ----------
def fnum(v):
    if not v: return None
    m = re.match(r'\s*(-?\d+(?:[.,]\d+)?)', v)
    if not m: return None
    f = float(m.group(1).replace(',', '.'))
    if 'ft' in v or "'" in v: f *= 0.3048
    return f
FLAT_T = {'industrial', 'warehouse', 'retail', 'commercial', 'supermarket', 'office', 'school', 'university', 'college', 'hospital', 'garage', 'garages',
          'carport', 'service', 'transformer_tower', 'kindergarten', 'public', 'civic', 'government', 'manufacture', 'sports_hall', 'parking', 'train_station',
          'transportation', 'fire_station', 'storage_tank', 'silo', 'hangar', 'bunker', 'data_center', 'grandstand', 'stadium', 'sports_centre'}
FARM_T = {'farm_auxiliary', 'barn', 'stable', 'cowshed', 'sty', 'shed', 'agricultural', 'hut', 'cabin', 'alpine_hut', 'boathouse', 'outbuilding'}
RES_T = {'house', 'detached', 'residential', 'semidetached_house', 'terrace', 'farm', 'bungalow', 'yes', 'chalet', 'apartments', 'dormitory', 'hotel'}
CH_T = {'church', 'chapel', 'cathedral', 'religious', 'monastery', 'temple', 'mosque', 'synagogue', 'shrine'}
def hsh(x, z): return ((int(x * 7.31) * 73856093) ^ (int(z * 3.17) * 19349663)) & 0xffff

def classify(t, A, L, W, x, z, gw):
    b = t.get('building', 'yes'); h = hsh(x, z)
    kl = gw[3] if gw else 0; bj = gw[4] if gw else 0
    fl = fnum(t.get('building:levels')) or (gw[2] if gw and gw[2] else None)
    H = fnum(t.get('height')); rs = t.get('roof:shape', '')
    tower = b in ('tower', 'bell_tower', 'campanile') or t.get('man_made') == 'tower' or t.get('tower:type') == 'bell_tower'
    church = b in CH_T or kl == 1272 or t.get('amenity') == 'place_of_worship'
    farm = b in FARM_T or kl == 1271 or (b == 'farm_auxiliary')
    big_flat = b in FLAT_T or kl in (1220, 1230, 1251, 1252, 1261, 1262, 1263, 1264, 1265, 1241, 1242, 1274) or b == 'apartments' and A > 700
    fac = 0
    # Dachform
    if rs:
        shape = 0 if rs in ('flat',) else 2 if rs in ('hipped', 'half-hipped', 'mansard', 'side_hipped') else 3 if rs in ('pyramidal', 'dome', 'onion', 'cone', 'spire') \
            else 4 if rs in ('skillion', 'lean_to') else 1
    elif tower: shape = 3
    elif church: shape = 1
    elif big_flat and not farm: shape = 0
    elif A > 1500 and not farm: shape = 0
    elif A < 22: shape = 0 if b in ('garage', 'garages', 'carport') else 1
    elif kl == 1122 and bj >= 1985 and h % 100 < 70: shape = 0           # neuere Mehrfamilienhäuser: meist Flachdach
    elif kl in (1110, 1121) and bj >= 2000 and h % 100 < 40: shape = 0   # neuere Einfamilienhäuser: oft Flachdach
    elif kl == 0 and b == 'apartments' and h % 100 < 50: shape = 0
    else: shape = 2 if (L / max(W, 0.1) < 1.3 and A < 450) or (h % 100 < 18 and A < 400) else 1
    # Neigung → Dachhöhe
    if shape == 0: hr = 0.5 if A > 60 else 0.3
    elif shape == 3: hr = (fnum(t.get('roof:height')) or (W * 2.4 if tower else W * 0.6))
    else:
        pitch = 50 if church else 28 if farm else 45 if 0 < bj < 1920 else 22 if shape == 4 else 36 if bj == 0 or bj < 1980 else 32
        hr = (W / (1 if shape == 4 else 2)) * math.tan(math.radians(pitch))
        hr = min(hr, 11.0 if church else 7.5)
        if fnum(t.get('roof:height')): hr = fnum(t.get('roof:height'))
        elif fnum(t.get('roof:levels')): hr = max(hr, fnum(t.get('roof:levels')) * 2.7)
    # Traufhöhe
    if H:
        he = max(2.3, H - (hr if shape else 0))
    elif fl:
        he = fl * 2.95 + 0.4
    elif tower: he = 28 + h % 12
    elif church: he = 12 if A > 250 else 7
    elif b in ('garage', 'garages', 'carport', 'shed', 'service', 'kiosk', 'toilets', 'hut', 'cabin') or A < 30: he = 2.8
    elif farm: he = 5.5 if A > 120 else 3.5
    elif b == 'apartments': he = 11.8 + (h % 3) * 2.95
    elif b in ('industrial', 'warehouse', 'manufacture'): he = 8 + (h % 5)
    elif b in ('retail', 'commercial', 'supermarket', 'office', 'school', 'hospital', 'university', 'public', 'civic', 'hotel'): he = 9 + (h % 4) * 1.5
    elif b in ('greenhouse',): he = 3.2
    elif A < 250: he = 5.6 + (h % 7) * 0.25
    elif A < 600: he = 8.5 + (h % 4) * 0.8
    else: he = 9.5
    if church and tower: he = max(he, 20)
    # Fassade und Farben
    if tower or church: fac = 3
    elif farm or b in ('garage', 'garages', 'carport', 'shed', 'silo', 'storage_tank', 'hangar', 'greenhouse', 'service', 'transformer_tower'): fac = 1
    elif b in ('office', 'commercial', 'retail') or kl in (1220, 1230): fac = 2
    if fac == 3: wall = 14
    elif farm: wall = 8 if h % 3 else 9
    elif fac == 1 and b in ('industrial', 'warehouse', 'hangar', 'manufacture', 'silo', 'storage_tank'): wall = 10 + h % 3
    elif fac == 2: wall = (3, 6, 12, 0)[h % 4]
    elif b in ('industrial', 'warehouse', 'manufacture') or kl == 1251: wall = 10 + h % 3
    else: wall = (0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 1)[h % 12]
    if shape == 0: roof = (9, 9, 10, 11, 12, 9, 10, 13)[h % 8]
    elif shape == 3: roof = 7 if church or tower else 4
    elif church: roof = (0, 4, 1)[h % 3]
    elif farm: roof = (5, 5, 3, 4, 0, 8)[h % 6]
    elif b == 'greenhouse': roof = 14
    else: roof = (0, 0, 0, 1, 1, 2, 3, 4, 5, 0, 2, 1)[h % 12]
    if t.get('roof:colour'):
        c = t['roof:colour'].lower()
        roof = 0 if c in ('red', 'darkred', 'brown') and shape else 4 if c in ('grey', 'gray', 'darkgrey', 'black', 'anthracite') else roof
    return he, hr, shape, roof, wall, fac

# ---------- 5) alle Auszüge lesen ----------
import osmium
REC = {k: array('f') for k in ('x', 'z', 'w', 'd', 'ux', 'uz', 'he', 'hr')}
REC_B = {k: array('B') for k in ('shape', 'roof', 'wall', 'fac')}
stat = {'gelesen': 0, 'klein': 0, 'aussen': 0, 'geteilt': 0, 'gwr': 0, 'teile': 0, 'hoehe_tag': 0, 'geschosse_tag': 0}
TG0 = ('building', 'building:part', 'building:levels', 'height', 'roof:shape', 'roof:height', 'roof:levels', 'man_made', 'tower:type', 'amenity', 'roof:colour', 'location', 'layer', 'tunnel')
SKIP_B = {'no', 'roof', 'ruins', 'construction', 'proposed', 'demolished', 'destroyed', 'abandoned', 'collapsed', 'disused', 'razed', 'entrance', 'bridge'}

def add_area(t, outers, inners):
    """t: Tags (dict), outers: Liste äusserer Ringe [(lat, lon)…], inners: je äusserem Ring die Liste innerer Ringe"""
    b = t.get('building')
    if not b and (t.get('building:part') in ('tower', 'steeple', 'bell_tower', 'campanile') or (t.get('man_made') == 'tower' and t.get('tower:type') == 'bell_tower')):
        b = 'tower'  # Kirchtürme sind oft nur als Gebäudeteil erfasst
    if not b or b in SKIP_B: return
    if t.get('location') in ('underground', 'underwater') or (fnum(t.get('layer')) or 0) < 0 or t.get('tunnel'): return
    tg = {k: t.get(k) for k in ('building', 'building:part', 'building:levels', 'height', 'roof:shape', 'roof:height', 'roof:levels', 'man_made', 'tower:type', 'amenity', 'roof:colour') if t.get(k)}
    tg['building'] = b
    for ring, inn in zip(outers, inners):
        P = [xz(la, lo) for la, lo in ring]
        if len(P) > 1 and P[0] == P[-1]: P = P[:-1]
        if len(P) < 3: continue
        add(P, [[xz(la, lo) for la, lo in r] for r in inn], tg)

class Hd(osmium.SimpleHandler):
    def area(self, a):
        try:
            key = ('w' if a.from_way() else 'r', a.orig_id())
            if key in SEEN: return  # schon aus einem anderen Auszug (Grenzstreifen)
            SEEN.add(key)
            t = {k: a.tags.get(k) for k in TG0 if a.tags.get(k)}
            outs, inns = [], []
            for ring in a.outer_rings():
                outs.append([(n.lat, n.lon) for n in ring]); inns.append([[(n.lat, n.lon) for n in r] for r in a.inner_rings(ring)])
        except Exception:
            return
        add_area(t, outs, inns)

def add(P, inn, t):
    stat['gelesen'] += 1
    A = area(P) - sum(area(h) for h in inn)
    if A < 15: stat['klein'] += 1; return
    xs = [p[0] for p in P]; zs = [p[1] for p in P]
    x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
    if x0 < -HALF + 50 or x1 > HALF - 50 or z0 < -HALF + 50 or z1 > HALF - 50: stat['aussen'] += 1; return
    R = min_rect(P)
    if not R: return
    Ar, ux, uz, u0, u1, v0, v1 = R
    gw = gwr_in(P, x0, z0, x1, z1) if GW else None
    if gw: stat['gwr'] += 1
    if t.get('height'): stat['hoehe_tag'] += 1
    if t.get('building:levels'): stat['geschosse_tag'] += 1
    rects = [(ux, uz, u0, u1, v0, v1)]
    if A / max(Ar, 1) < 0.78 and A > 120:
        try:
            rr = split_rects(P, inn, R)
            if len(rr) > 1: rects = rr; stat['geteilt'] += 1
        except Exception:
            pass
    L, W = max(u1 - u0, v1 - v0), min(u1 - u0, v1 - v0)
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    he, hr, shape, roof, wall, fac = classify(t, A, L, W, cx, cz, gw)
    for (ux, uz, a0, a1, b0, b1) in rects:
        lu, lv = a1 - a0, b1 - b0
        if lu < 1.2 or lv < 1.2: continue
        um, vm = (a0 + a1) / 2, (b0 + b1) / 2
        x = um * ux - vm * uz; z = um * uz + vm * ux
        if lu >= lv: d, w, dx, dz = lu, lv, ux, uz
        else: d, w, dx, dz = lv, lu, -uz, ux
        h2 = hr
        if shape in (1, 2) and len(rects) > 1:  # Teilstück: Dachhöhe aus der eigenen Breite
            h2 = min(hr, (w / 2) * hr / max(W / 2, 0.5) * 1.0)
        REC['x'].append(x); REC['z'].append(z); REC['w'].append(w); REC['d'].append(d); REC['ux'].append(dx); REC['uz'].append(dz)
        REC['he'].append(he); REC['hr'].append(h2 if shape else hr)
        REC_B['shape'].append(shape); REC_B['roof'].append(roof); REC_B['wall'].append(wall); REC_B['fac'].append(fac)
        stat['teile'] += 1

SEEN = set()
for name, f, box in pbfs:
    n0 = stat['teile']
    Hd().apply_file(f, locations=True, idx='flex_mem')
    log(name, 'Rechtecke', stat['teile'] - n0, stat)

# Grenzräume: Overpass in Kacheln zu 0,15°; was schon aus dem Schweizer Auszug kam (gleiche OSM-ID), wird übersprungen
import urllib.parse
def overpass(q):
    for k in range(5):
        for host in ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'):
            try:
                req = urllib.request.Request(host, data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'swiss-sky-pipeline (github.com/viscabarca69/swiss-sky)'})
                with urllib.request.urlopen(req, timeout=300) as r: return json.loads(r.read())
            except Exception as ex:
                log('Overpass Fehler', host, repr(ex)[:120]); time.sleep(10 * (k + 1))
    return None
TG = ('building', 'building:part', 'building:levels', 'height', 'roof:shape', 'roof:height', 'roof:levels', 'man_made', 'tower:type', 'amenity', 'roof:colour', 'location', 'layer', 'tunnel')
for name, (s_, w_, n_, e_) in BOXES.items():
    n0 = stat['teile']; st = 0.15
    la = s_
    while la < n_ - 1e-9:
        lo = w_
        while lo < e_ - 1e-9:
            bb = f'{la:.3f},{lo:.3f},{min(n_, la + st):.3f},{min(e_, lo + st):.3f}'
            q = (f'[out:json][timeout:240][maxsize:1073741824];(way["building"]({bb});way["building:part"~"^(tower|steeple|bell_tower|campanile)$"]({bb});'
                 f'relation["building"]["type"="multipolygon"]({bb}););out geom;')
            js = overpass(q)
            for el in (js or {}).get('elements', []):
                key = ('w' if el['type'] == 'way' else 'r', el['id'])
                if key in SEEN: continue
                SEEN.add(key)
                t = {k: v for k, v in (el.get('tags') or {}).items() if k in TG}
                try:
                    if el['type'] == 'way':
                        g = el.get('geometry') or []
                        if len(g) < 4 or g[0] != g[-1]: continue
                        add_area(t, [[(p['lat'], p['lon']) for p in g]], [[]])
                    else:
                        outs, inns = [], []
                        for m in el.get('members', []):
                            g = m.get('geometry') or []
                            if len(g) < 4 or g[0] != g[-1]: continue
                            (outs if m.get('role') != 'inner' else inns).append([(p['lat'], p['lon']) for p in g])
                        if outs: add_area(t, outs, [inns] + [[] for _ in outs[1:]])
                except Exception:
                    pass
            lo += st; time.sleep(1)
        la += st
    log(name, 'Rechtecke', stat['teile'] - n0)

# ---------- 6) kodieren ----------
x = np.frombuffer(REC['x'], np.float32).astype(np.float64); z = np.frombuffer(REC['z'], np.float32).astype(np.float64)
N = len(x); log('Rechtecke gesamt', N)
bx = np.clip(((x + HALF) // BLK).astype(np.int64), 0, NB - 1); bz = np.clip(((z + HALF) // BLK).astype(np.int64), 0, NB - 1)
xq = np.clip(np.round((x + HALF - bx * BLK) / Q), 0, BLK / Q - 1).astype(np.int64)
zq = np.clip(np.round((z + HALF - bz * BLK) / Q), 0, BLK / Q - 1).astype(np.int64)
order = np.lexsort((xq, zq, bx, bz))
bid = (bz * NB + bx)[order]; xq = xq[order]; zq = zq[order]
first = np.ones(N, bool); first[1:] = bid[1:] != bid[:-1]
dzq = zq.copy(); dzq[~first] = zq[~first] - zq[np.where(~first)[0] - 1]
ub, cnt = np.unique(bid, return_counts=True)
bl = []
for b_, c_ in zip(ub, cnt): bl += [int(b_ % NB), int(b_ // NB), int(c_)]
esc = []
def size_plane(v):
    q = np.round(np.asarray(v)[order] / Q).astype(np.int64); o = np.where(q > 254, 255, np.maximum(q, 1)).astype(np.uint8)
    return o, q
w8, wq = size_plane(np.frombuffer(REC['w'], np.float32)); d8, dq = size_plane(np.frombuffer(REC['d'], np.float32))
for i in np.where((w8 == 255) | (d8 == 255))[0]:
    if w8[i] == 255: esc.append(min(65535, int(wq[i])))
    if d8[i] == 255: esc.append(min(65535, int(dq[i])))
ux_ = np.frombuffer(REC['ux'], np.float32)[order].astype(np.float64); uz_ = np.frombuffer(REC['uz'], np.float32)[order].astype(np.float64)
ang = np.arctan2(ux_, uz_) % math.pi
ang8 = (np.round(ang / math.pi * 256) % 256).astype(np.uint8)
he = np.frombuffer(REC['he'], np.float32)[order].astype(np.float64)
he8 = np.where(he <= 50, np.round(he / 0.25), 200 + np.round((he - 50) / 2.5)).clip(4, 255).astype(np.uint8)
hr8 = np.round(np.frombuffer(REC['hr'], np.float32)[order] / 0.1).clip(0, 255).astype(np.uint8)
t1 = (np.frombuffer(REC_B['shape'], np.uint8)[order].astype(np.int64) * 32 + np.frombuffer(REC_B['roof'], np.uint8)[order]).astype(np.uint8)
t2 = (np.frombuffer(REC_B['fac'], np.uint8)[order].astype(np.int64) * 16 + np.frombuffer(REC_B['wall'], np.uint8)[order]).astype(np.uint8)
planes = [('dzl', (dzq & 255).astype(np.uint8)), ('dzh', (dzq >> 8).astype(np.uint8)), ('x0l', (xq & 255).astype(np.uint8)), ('x0h', (xq >> 8).astype(np.uint8)),
          ('w', w8), ('d', d8), ('ang', ang8), ('he', he8), ('hr', hr8), ('t1', t1), ('t2', t2), ('esc', np.array(esc, np.uint16))]
head = {'v': 'SSH1', 'half': HALF, 'blk': BLK, 'q': Q, 'n': int(N), 'bl': bl, 'esc': len(esc),
        'cov': {'res': 1000, 'n': NC, 'b64': base64.b64encode(gzip.compress(bytes(cov), 9)).decode()},
        'planes': [[k, int(v.nbytes)] for k, v in planes],
        'quelle': 'OpenStreetMap-Mitwirkende (ODbL), GWR BFS'}
hj = json.dumps(head, separators=(',', ':')).encode()
raw = b'SSH1' + struct.pack('<I', len(hj)) + hj + b''.join(v.tobytes() for k, v in planes)
# kompakt packen (SSH2, siehe houses_pack.py): Spiel liest nur SSH2
from houses_pack import parse, pack
H1, P1 = parse(raw)
info = pack(H1, P1, out)
info.update(stat)
json.dump(info, open(os.path.join(out, 'houses_info.json'), 'w'), indent=1)
log('fertig', info)
import shutil; shutil.rmtree(work, ignore_errors=True)
