"""Luftbild-Kacheln (LV95, 1 km, wie ortho_fetch.py) dort, wo SWISSIMAGE nicht hinreicht: Frankreich bei Basel-Mulhouse und Genf.
Quelle Frankreich: IGN BD ORTHO über die Géoplateforme (WMTS, Web-Mercator Zoom 18 ≈ 0,4 m; Licence Ouverte Etalab 2.0, «IGN – BD ORTHO»).
Je Kachel: SWISSIMAGE (falls vorhanden) + IGN, zusammengesetzt mit weichem Übergang; Bild ins LV95-Raster umgerechnet (swisstopo-Näherungsformeln).
Ausgabe: <out>/ortho/<E>_<N>_h.webp (2048²) und _l.webp (512²), <out>/ortho/ign.json
Aufruf: python3 tools/pipeline/ign_ortho.py out [gebiet ...]"""
import sys, os, io, json, math, time, subprocess, tempfile, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortho_fetch import search, CFG

TILES = {'bsl': [(e, n) for e in range(2603, 2611) for n in range(1268, 1275)],  # bis Saint-Louis/Huningue
         'bsl2': [(e, n) for e in range(2609, 2611) for n in range(1268, 1275)],  # Nachtrag Ostrand
         'gva': [(2495, 1123), (2496, 1123)]}
Z = 18
URL = ('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal'
       '&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg')
S = 2048

def lv2wgs(E, N):
    y = (E - 2600000) / 1e6; x = (N - 1200000) / 1e6
    lam = (2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3) * 100 / 36
    phi = (16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x ** 3) * 100 / 36
    return phi, lam

CACHE = {}
def get_tile(xy):
    if xy in CACHE: return CACHE[xy]
    x, y = xy; im = None
    for k in range(5):
        try:
            req = urllib.request.Request(URL.format(z=Z, x=x, y=y), headers={'User-Agent': 'swiss-sky-pipeline (github.com/viscabarca69/swiss-sky)'})
            with urllib.request.urlopen(req, timeout=60) as r:
                im = np.asarray(Image.open(io.BytesIO(r.read())).convert('RGB')); break
        except urllib.error.HTTPError as e:
            if e.code in (400, 404): break
            time.sleep(2 * (k + 1))
        except Exception:
            time.sleep(2 * (k + 1))
    CACHE[xy] = im
    return im

def ign_tile(e, n):
    """IGN-Bild für die LV95-Kachel e,n (S×S, Zeile 0 = Norden) + Gültigkeitsmaske"""
    t = (np.arange(S) + 0.5) / S * 1000
    E = e * 1000 + t[None, :]; N = (n + 1) * 1000 - t[:, None]
    E = np.broadcast_to(E, (S, S)); N = np.broadcast_to(N, (S, S))
    lat, lon = lv2wgs(E, N)
    nn = 2 ** Z * 256
    X = (lon + 180) / 360 * nn
    r = np.radians(lat); Y = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * nn
    tx0, tx1 = int(X.min() // 256), int(X.max() // 256); ty0, ty1 = int(Y.min() // 256), int(Y.max() // 256)
    keys = [(x, y) for x in range(tx0, tx1 + 1) for y in range(ty0, ty1 + 1)]
    with ThreadPoolExecutor(8) as ex: list(ex.map(get_tile, keys))
    W, H = (tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256
    M = np.full((H, W, 3), 255, np.uint8); V = np.zeros((H, W), bool)
    for (x, y) in keys:
        im = CACHE.get((x, y))
        if im is None: continue
        ok = ~((im.min(2) >= 248) | (im.max(2) <= 3))
        if im.std() < 2.5: ok[:] = False
        M[(y - ty0) * 256:(y - ty0 + 1) * 256, (x - tx0) * 256:(x - tx0 + 1) * 256] = im
        V[(y - ty0) * 256:(y - ty0 + 1) * 256, (x - tx0) * 256:(x - tx0 + 1) * 256] = ok
    px = X - tx0 * 256 - 0.5; py = Y - ty0 * 256 - 0.5
    x0 = np.clip(np.floor(px).astype(int), 0, W - 2); y0 = np.clip(np.floor(py).astype(int), 0, H - 2)
    fx = np.clip(px - x0, 0, 1)[..., None]; fy = np.clip(py - y0, 0, 1)[..., None]
    Mf = M.astype(np.float32)
    img = (Mf[y0, x0] * (1 - fx) * (1 - fy) + Mf[y0, x0 + 1] * fx * (1 - fy) + Mf[y0 + 1, x0] * (1 - fx) * fy + Mf[y0 + 1, x0 + 1] * fx * fy)
    val = V[y0, x0] & V[y0, x0 + 1] & V[y0 + 1, x0] & V[y0 + 1, x0 + 1]
    return img, val

def swiss_tile(e, n):
    f = search(e, n)
    if not f: return None, None
    with tempfile.TemporaryDirectory() as td:
        png = os.path.join(td, 't.png')
        r = subprocess.run(['gdal_translate', '-q'] + CFG + ['-projwin', str(e * 1000), str((n + 1) * 1000), str((e + 1) * 1000), str(n * 1000),
                            '-outsize', str(S), str(S), '-r', 'average', '-b', '1', '-b', '2', '-b', '3', '-of', 'PNG', '/vsicurl/' + f[1], png])
        if r.returncode: return None, None
        im = np.asarray(Image.open(png).convert('RGB')).astype(np.float32)
    ok = ~((im.min(2) >= 250) | (im.max(2) <= 2))
    return im, ok

def soft(mask, rad):
    return np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rad))).astype(np.float32) / 255

out = os.path.join(sys.argv[1] if len(sys.argv) > 1 else 'out', 'ortho')
os.makedirs(out, exist_ok=True)
info = {}
rids = sys.argv[2:] or ['bsl', 'gva']
# 1) Farbangleich: wo beide Bilder vorhanden sind, IGN → SWISSIMAGE affin anpassen (3×3 + Versatz, kleinste Quadrate)
A = None
try:
    XS, YS = [], []
    for rid in rids:
        for e, n in TILES[rid]:
            sw, sv = swiss_tile(e, n)
            if sw is None or sv.mean() < 0.05: continue
            ig, iv = ign_tile(e, n); CACHE.clear()
            m = sv & iv
            if m.sum() < 10000: continue
            idx = np.flatnonzero(m.ravel())[::37]
            XS.append(ig.reshape(-1, 3)[idx]); YS.append(sw.reshape(-1, 3)[idx])
    if XS:
        X = np.concatenate(XS); Y = np.concatenate(YS)
        Xa = np.hstack([X, np.ones((len(X), 1))])
        A, *_ = np.linalg.lstsq(Xa, Y, rcond=None)
        info['farbangleich'] = {'punkte': int(len(X)), 'A': A.tolist(), 'vorher_mae': float(np.abs(X - Y).mean()), 'nachher_mae': float(np.abs(Xa @ A - Y).mean())}
        print('Farbangleich', info['farbangleich'], flush=True)
except Exception as ex:
    print('Farbangleich Fehler', ex, flush=True); A = None
def fix(ig):
    if A is None: return ig
    return np.clip(ig.reshape(-1, 3) @ A[:3] + A[3], 0, 255).reshape(ig.shape)
for rid in rids:
    for e, n in TILES[rid]:
        ig, iv = ign_tile(e, n); ig = fix(ig)
        sw, sv = swiss_tile(e, n)
        if sw is None:
            img = ig; cov = iv
        else:
            # SWISSIMAGE zuerst, IGN dort, wo SWISSIMAGE nichts hat; Übergang ~15 m weich
            wsw = np.minimum(soft(sv.astype(np.float32), 12) * sv, 1.0)
            wsw = np.where(iv, wsw, sv.astype(np.float32))
            img = sw * wsw[..., None] + ig * (1 - wsw[..., None]); cov = sv | iv
        if not cov.any(): print(rid, e, n, 'kein Bild', flush=True); continue
        if not cov.all():  # Lücken mit der mittleren Farbe füllen, weich
            mean = img[cov].mean(0); wc = soft(cov.astype(np.float32), 6) * cov
            img = img * wc[..., None] + mean * (1 - wc[..., None])
        im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
        im.save(os.path.join(out, f'{e}_{n}_h.webp'), 'WEBP', quality=72, method=6)
        im.resize((512, 512), Image.BOX).save(os.path.join(out, f'{e}_{n}_l.webp'), 'WEBP', quality=80, method=6)
        info[f'{e}_{n}'] = {'ign': float(iv.mean()), 'swiss': float(sv.mean()) if sv is not None else 0.0}
        print(rid, e, n, 'IGN %.0f %%' % (100 * iv.mean()), 'SWISSIMAGE %.0f %%' % (100 * (sv.mean() if sv is not None else 0)),
              os.path.getsize(os.path.join(out, f'{e}_{n}_h.webp')) // 1024, 'KB', flush=True)
        CACHE.clear()
json.dump(info, open(os.path.join(out, 'ign.json'), 'w'), indent=1)
