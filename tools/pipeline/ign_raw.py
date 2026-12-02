"""Luftbild aus Frankreich (IGN BD ORTHO über die Géoplateforme, Licence Ouverte Etalab 2.0) zum Ausmessen,
z. B. Basel-Mulhouse (LFSB), wo es kein SWISSIMAGE gibt. Nicht fürs Spiel.
Ausgabe: <out>/raw/<name>.jpg + <name>.json (Zoomstufe, erste Kachel x/y in Web-Mercator, Pixel je Kachel)
Gebiete unten in BOX (WGS84). Aufruf: python3 tools/pipeline/ign_raw.py out"""
import sys, os, json, math, io, time, urllib.request
from PIL import Image

BOX = {'lfsb': (47.5962, 7.5245, 47.6008, 7.5335, 19)}  # Süd, West, Nord, Ost, Zoom
URL = ('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal'
       '&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg')

def tile(lat, lon, z):
    n = 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y

out = os.path.join(sys.argv[1] if len(sys.argv) > 1 else 'out', 'raw')
os.makedirs(out, exist_ok=True)
for name, (s, w, n_, e, z) in BOX.items():
    x0, y0 = [int(v) for v in tile(n_, w, z)]; x1, y1 = [int(v) for v in tile(s, e, z)]
    M = Image.new('RGB', ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256), (40, 40, 40))
    ok = 0
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            for k in range(4):
                try:
                    req = urllib.request.Request(URL.format(z=z, x=x, y=y), headers={'User-Agent': 'swiss-sky-pipeline (github.com/viscabarca69/swiss-sky)'})
                    with urllib.request.urlopen(req, timeout=60) as r:
                        M.paste(Image.open(io.BytesIO(r.read())).convert('RGB'), ((x - x0) * 256, (y - y0) * 256)); ok += 1; break
                except Exception as ex:
                    print(name, x, y, 'Fehler', ex, flush=True); time.sleep(3 * (k + 1))
    M.save(os.path.join(out, name + '.jpg'), quality=90)
    json.dump({'z': z, 'x0': x0, 'y0': y0, 'tile': 256, 'quelle': 'IGN BD ORTHO, Licence Ouverte Etalab 2.0'}, open(os.path.join(out, name + '.json'), 'w'))
    print(name, 'Kacheln', ok, 'Bild', M.size, flush=True)
