"""Flussläufe der Schweiz (mit Grenzstreifen) aus OpenStreetMap (waterway=river, © OpenStreetMap-Mitwirkende, ODbL).
Ausgabe: <out>/rivers.json: {"v":1,"rivers":[{"n":Name,"w":Breite m,"p":[x0,z0,dx,dz,…]}]} in Spielkoordinaten (ganze Meter)
Aufruf: python3 tools/pipeline/osm_rivers.py out   (braucht osmium-tool und pyosmium)
Wege mit gleichem Namen werden an gemeinsamen Knoten zu Ketten verbunden, Douglas-Peucker 25 m, nur Ketten ≥ 3 km.
Breite: Tabelle für die grossen Flüsse, sonst OSM-Tag width (mindestens 14 m), sonst 14 m (ohne Namen 10 m).
"""
import sys, os, json, time, subprocess, math, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import to_xz, HALF
import osmium

out = sys.argv[1] if len(sys.argv) > 1 else 'out'
os.makedirs(out, exist_ok=True)
work = os.path.join(out, '_rivers'); os.makedirs(work, exist_ok=True)
T0 = time.time()
def log(*a): print(f'[{time.time() - T0:6.0f}s]', *a, flush=True)

def fetch(url, dst):
    if os.path.exists(dst) and os.path.getsize(dst) > 1000: return dst
    for _ in range(2):
        try:
            subprocess.run(['curl', '-sSfL', '--connect-timeout', '20', '--retry', '3', '-o', dst, url], check=True); return dst
        except Exception as ex:
            log('Fehler', url, ex); time.sleep(5)
    return None

f = None
for u in ['https://download.openstreetmap.fr/extracts/europe/switzerland-latest.osm.pbf', 'https://download.geofabrik.de/europe/switzerland-latest.osm.pbf']:
    f = fetch(u, os.path.join(work, 'ch.osm.pbf'))
    if f: log('Auszug', u, os.path.getsize(f) // 1e6, 'MB'); break
if not f: sys.exit('kein Auszug')
b = os.path.join(work, 'ch_rivers.osm.pbf')
subprocess.run(['osmium', 'tags-filter', '-O', f, 'w/waterway=river', '-o', b], check=True)
os.remove(f); log('Fluss-Auszug', os.path.getsize(b) // 1e3, 'kB')

# Breiten der grossen Flüsse (Mittelwerte im Schweizer Lauf, m)
WIDE = {'Rhein': 110, 'Rhin': 110, 'Hochrhein': 110, 'Alpenrhein': 90, 'Aare': 65, 'Rhône': 80, 'Rhone': 80, 'Reuss': 50,
        'Limmat': 45, 'Inn': 45, 'En': 45, 'Ticino': 50, 'Thur': 40, 'Saane': 40, 'Sarine': 40, 'Emme': 30, 'Linth': 35,
        'Doubs': 35, 'Glatt': 18, 'Töss': 22, 'Sitter': 25, 'Kleine Emme': 28, 'Broye': 22, 'Orbe': 20, 'Arve': 45,
        'Venoge': 15, 'Maggia': 40, 'Moesa': 30, 'Birs': 25, 'Sihl': 28, 'Simme': 25, 'Kander': 28, 'Lütschine': 22,
        'Landwasser': 22, 'Albula': 25, 'Vorderrhein': 40, 'Hinterrhein': 35, 'Wigger': 18, 'Suhre': 14, 'Wyna': 12,
        'Areuse': 20, 'Vispa': 25, 'Navizence': 15, 'Dranse': 25, 'Tresa': 30, 'Brenno': 30, 'Melezza': 25, 'Muota': 25,
        'Engelberger Aa': 22, 'Sarner Aa': 22, 'Lorze': 18, 'Murg': 18, 'Ergolz': 14, 'Lonza': 15,
        'Rotten': 45, 'La Broye': 20, 'Le Doubs': 35, 'Landquart': 25, 'Sense': 20, 'La Sarine': 40, 'La Thielle': 30, 'Zihl': 30}

class H(osmium.SimpleHandler):
    def __init__(self):
        super().__init__(); self.ways = []
    def way(self, w):
        t = w.tags
        if t.get('tunnel') in ('culvert', 'yes', 'flooded') or t.get('layer', '0').startswith('-'): tun = 1
        else: tun = 0
        try: pts = [(n.ref, n.location.lat, n.location.lon) for n in w.nodes]
        except osmium.InvalidLocationError: return
        name = t.get('name:de') or t.get('name') or ''
        wd = t.get('width', '')
        m = re.match(r'^\s*([0-9]+(?:\.[0-9]+)?)', wd)
        self.ways.append({'name': name, 'w': float(m.group(1)) if m else None, 'pts': pts, 'tun': tun, 'id': w.id})

h = H(); h.apply_file(b, locations=True)
log('Wege', len(h.ways))

def dp(P, tol):
    if len(P) < 3: return P
    keep = [False] * len(P); keep[0] = keep[-1] = True; st = [(0, len(P) - 1)]
    while st:
        a, e = st.pop(); ax, az = P[a]; bx, bz = P[e]; dx, dz = bx - ax, bz - az; L = math.hypot(dx, dz) or 1e-9
        best, bi = -1, -1
        for i in range(a + 1, e):
            d = abs((P[i][0] - ax) * dz - (P[i][1] - az) * dx) / L
            if d > best: best, bi = d, i
        if best > tol: keep[bi] = True; st += [(a, bi), (bi, e)]
    return [p for p, k in zip(P, keep) if k]

# Ketten je Name: Wege an gemeinsamen Endknoten verbinden (Tunnelstücke bleiben draussen → Ketten brechen dort)
groups = {}
for w in h.ways:
    if w['tun']: continue
    key = w['name'] or ('#' + str(w['id']))
    groups.setdefault(key, []).append(w)
rivers = []
for name, ws in groups.items():
    ends = {}
    for i, w in enumerate(ws):
        ends.setdefault(w['pts'][0][0], []).append(i); ends.setdefault(w['pts'][-1][0], []).append(i)
    used = [False] * len(ws)
    for i in range(len(ws)):
        if used[i]: continue
        used[i] = True; ch = list(ws[i]['pts']); wid = [ws[i]['w']] if ws[i]['w'] else []
        for side in (1, 0):  # vorwärts am Ende, dann rückwärts am Anfang
            while True:
                nid = ch[-1][0] if side else ch[0][0]; nxt = None
                for j in ends.get(nid, []):
                    if not used[j]: nxt = j; break
                if nxt is None: break
                used[nxt] = True; p = ws[nxt]['pts']
                if ws[nxt]['w']: wid.append(ws[nxt]['w'])
                if side:
                    ch += (p[1:] if p[0][0] == nid else p[::-1][1:])
                else:
                    ch = (p[:-1] if p[-1][0] == nid else p[::-1][:-1]) + ch
        P = [to_xz(la, lo) for _, la, lo in ch]
        # nur der Teil im Spielgebiet (mit 2 km Rand)
        lim = HALF + 2000; segs, cur = [], []
        for x, z in P:
            if abs(x) <= lim and abs(z) <= lim: cur.append((x, z))
            elif cur: segs.append(cur); cur = []
        if cur: segs.append(cur)
        for s in segs:
            L = sum(math.hypot(s[k + 1][0] - s[k][0], s[k + 1][1] - s[k][1]) for k in range(len(s) - 1))
            if L < 3000: continue
            base = WIDE.get(name) or WIDE.get(name.split(' (')[0])
            dflt = 14 if name and not name.startswith('#') else 10
            wv = base or max(dflt, sorted(wid)[len(wid) // 2] if wid else dflt)
            wv = max(8, min(150, wv))
            q = dp(s, 25)
            flat = [round(q[0][0]), round(q[0][1])]
            px, pz = flat
            for x, z in q[1:]:
                ix, iz = round(x), round(z); flat += [ix - px, iz - pz]; px, pz = ix, iz
            rivers.append({'n': '' if name.startswith('#') else name, 'w': round(wv), 'L': round(L), 'p': flat})
rivers.sort(key=lambda r: -r['L'])
json.dump({'v': 1, 'src': 'OpenStreetMap waterway=river (ODbL)', 'rivers': rivers}, open(os.path.join(out, 'rivers.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
log('Flüsse', len(rivers), 'Punkte', sum(len(r['p']) // 2 for r in rivers), 'km', sum(r['L'] for r in rivers) // 1000,
    'Datei', os.path.getsize(os.path.join(out, 'rivers.json')) // 1000, 'kB')
