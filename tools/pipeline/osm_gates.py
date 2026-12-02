"""Terminals, Fluggastbrücken, Gates und Standplätze aus OpenStreetMap (Overpass) für Genf (LSGG) und Basel (LFSB).
Basel liegt in Frankreich (kein SWISSIMAGE, kein swissBUILDINGS3D): die Brücken werden aus diesen Daten abgeleitet,
in Genf dienen sie zur Kontrolle der Messungen im Luftbild.
Ausgabe: <out>/osm_gates.json  {icao: Overpass-JSON mit Geometrie und Tags}   Daten © OpenStreetMap-Mitwirkende (ODbL)
Aufruf: python3 tools/pipeline/osm_gates.py out"""
import sys, os, json, time, urllib.request, urllib.parse

BOX = {'LSGG': (46.220, 6.075, 46.258, 6.135), 'LFSB': (47.572, 7.500, 47.618, 7.548)}
out = sys.argv[1] if len(sys.argv) > 1 else 'out'
os.makedirs(out, exist_ok=True)
res = {}
for ic, (s, w, n, e) in BOX.items():
    b = f'({s},{w},{n},{e})'
    q = (f'[out:json][timeout:180];('
         f'way["building"]{b};relation["building"]{b};'
         f'way["aeroway"~"terminal|jet_bridge|gate|parking_position|apron|hangar"]{b};'
         f'relation["aeroway"~"terminal|apron"]{b};'
         f'node["aeroway"~"gate|parking_position"]{b};'
         f'way["man_made"="bridge"]{b};);out geom;')
    js = None
    for k in range(4):
        try:
            req = urllib.request.Request('https://overpass-api.de/api/interpreter', data=urllib.parse.urlencode({'data': q}).encode(),
                                         headers={'User-Agent': 'swiss-sky-pipeline (github.com/viscabarca69/swiss-sky)'})
            with urllib.request.urlopen(req, timeout=240) as r:
                js = json.loads(r.read()); break
        except Exception as ex:
            print(ic, 'Fehler', ex, flush=True); time.sleep(20 * (k + 1))
    if not js: continue
    res[ic] = js
    el = js.get('elements', [])
    cnt = {}
    for x in el:
        t = x.get('tags', {})
        key = t.get('aeroway') or ('building=' + t['building'] if 'building' in t else t.get('man_made', '?'))
        cnt[key] = cnt.get(key, 0) + 1
    print(ic, len(el), 'Elemente', json.dumps(cnt, ensure_ascii=False), flush=True)
    time.sleep(5)
json.dump(res, open(os.path.join(out, 'osm_gates.json'), 'w'))
