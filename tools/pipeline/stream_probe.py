"""Was liefern die Luftbild-Server, die das Spiel live lädt (stream.js), an der Grenze? Nicht fürs Spiel.
Je Gebiet und Zoomstufe: Mosaik SWISSIMAGE (wmts.geo.admin.ch, 3857) und IGN (data.geopf.fr, PM) + Liste HTTP-Status/Grösse je Kachel.
Ausgabe: <out>/probe/<name>_z<z>_<quelle>.jpg + probe.json   Aufruf: python3 tools/pipeline/stream_probe.py out"""
import sys, os, json, math, io, urllib.request, time
from PIL import Image

BOX = {  # Süd, West, Nord, Ost, Zoomstufen
    'genf_sw': (46.10, 5.90, 46.26, 6.20, (12, 14)),
    'chancy': (46.135, 5.94, 46.165, 6.00, (16,)),
    'jura_vallorbe': (46.68, 6.30, 46.76, 6.42, (14,)),
    'basel': (47.52, 7.48, 47.62, 7.62, (14,)),
}
SRC = {
    'ch': 'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg',
    'fr': ('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal'
           '&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg'),
}

def txy(lat, lon, z):
    n = 2 ** z
    return ((lon + 180) / 360 * n,
            (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)

out = os.path.join(sys.argv[1] if len(sys.argv) > 1 else 'out', 'probe')
os.makedirs(out, exist_ok=True)
info = {}
for name, (s, w, n_, e, zs) in BOX.items():
    for z in zs:
        x0, y0 = txy(n_, w, z); x1, y1 = txy(s, e, z)
        X0, X1, Y0, Y1 = int(x0), int(x1), int(y0), int(y1)
        for src, url in SRC.items():
            key = f'{name}_z{z}_{src}'
            W, H = (X1 - X0 + 1) * 256, (Y1 - Y0 + 1) * 256
            M = Image.new('RGB', (W, H), (255, 0, 255))
            tiles = []
            for X in range(X0, X1 + 1):
                for Y in range(Y0, Y1 + 1):
                    u = url.format(z=z, x=X, y=Y); st, sz, ct = 0, 0, ''
                    for a in range(3):
                        try:
                            r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'swiss-sky-probe'}), timeout=30)
                            b = r.read(); st = r.status; sz = len(b); ct = r.headers.get('Content-Type', '')
                            im = Image.open(io.BytesIO(b)).convert('RGB')
                            if im.size != (256, 256): im = im.resize((256, 256))
                            M.paste(im, ((X - X0) * 256, (Y - Y0) * 256)); break
                        except urllib.error.HTTPError as ex:
                            st = ex.code; break
                        except Exception as ex:
                            st = -1; ct = str(ex)[:80]; time.sleep(1)
                    tiles.append([X, Y, st, sz, ct])
            if W * H > 4096 * 4096: M = M.resize((W // 2, H // 2))
            M.save(os.path.join(out, key + '.jpg'), quality=88)
            info[key] = {'z': z, 'X0': X0, 'Y0': Y0, 'nx': X1 - X0 + 1, 'ny': Y1 - Y0 + 1, 'tiles': tiles}
            print(key, 'Kacheln', len(tiles), 'ok', sum(1 for t in tiles if t[2] == 200), 'Status', sorted({t[2] for t in tiles}), flush=True)
json.dump(info, open(os.path.join(out, 'probe.json'), 'w'))
