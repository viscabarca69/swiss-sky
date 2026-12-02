"""Einzelne SWISSIMAGE-Kacheln unverändert und schärfer (Standard 4096² = 0,24 m) zum Ausmessen, z. B. Standplätze mit
abgestellten Flugzeugen (die Spiel-Kacheln in data/ortho sind davon gereinigt). Nicht fürs Spiel.
Ausgabe: <out>/raw/<E>_<N>.jpg   Kacheln: tools/pipeline/raw_ids.txt (z. B. «2497_1121 2497_1120»), optional Grösse als 2. Argument
Aufruf: python3 tools/pipeline/ortho_raw.py out [4096]"""
import sys, os, subprocess, tempfile
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortho_fetch import search, CFG

out = os.path.join(sys.argv[1] if len(sys.argv) > 1 else 'out', 'raw')
size = int(sys.argv[2]) if len(sys.argv) > 2 else 4096
ids = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'raw_ids.txt')).read().split()
os.makedirs(out, exist_ok=True)
for t in ids:
    e, n = [int(v) for v in t.split('_')]
    f = search(e, n)
    if not f:
        print(t, 'keine Kachel', flush=True); continue
    y, href = f
    with tempfile.TemporaryDirectory() as td:
        png = os.path.join(td, 't.png')
        subprocess.run(['gdal_translate', '-q'] + CFG + ['-projwin', str(e * 1000), str((n + 1) * 1000), str((e + 1) * 1000), str(n * 1000),
                        '-outsize', str(size), str(size), '-r', 'average', '-b', '1', '-b', '2', '-b', '3', '-of', 'PNG', '/vsicurl/' + href, png], check=True)
        dst = os.path.join(out, f'{t}.jpg')
        Image.open(png).convert('RGB').save(dst, 'JPEG', quality=88)
    print(t, y, os.path.getsize(dst) // 1024, 'KB', flush=True)
