"""Flussläufe ins Spiel übernehmen: <in>/rivers.json (osm_rivers.py) → RIVERS in js/area_ch.js.
Format im Spiel: {"n":Name,"w":Breite,"osm":1,"p":[x0,z0,dx,dz,…]} – swissdata.js entpackt «p» zu pts.
Breiten wie in osm_rivers.py (Tabelle, sonst mindestens 14 m bzw. 10 m ohne Namen).
Aufruf: python3 tools/pipeline/rivers_build.py <rivers.json> [js/area_ch.js]"""
import sys, json, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'area_ch.js')
exec(re.search(r"WIDE = \{.*?\}\n", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'osm_rivers.py'), encoding='utf-8').read(), re.S).group(0))
R = json.load(open(src, encoding='utf-8'))['rivers']
out = []
for r in R:
    n = r['n']; base = WIDE.get(n)
    w = base or max(14 if n else 10, r['w'] if r['w'] != 22 else 0)
    out.append({'n': n, 'w': w, 'osm': 1, 'p': r['p']})
s = open(dst, encoding='utf-8').read()
i = s.index('RIVERS=') + 7; dec = json.JSONDecoder(); _, end = dec.raw_decode(s[i:])
s = s[:i] + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + s[i + end:]
open(dst, 'w', encoding='utf-8').write(s)
print('Flüsse', len(out), 'Punkte', sum(len(r['p']) // 2 for r in out), 'area_ch.js', os.path.getsize(dst) // 1000, 'kB')
