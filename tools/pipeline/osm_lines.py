"""Strassen, Bahnlinien, Hochspannungsleitungen und Seilbahnen für die ganze Schweiz (mit Grenzstreifen) aus OpenStreetMap
(Auszug openstreetmap.fr bzw. Geofabrik, © OpenStreetMap-Mitwirkende, ODbL).
Ausgabe: <out>/lines.txt (+ _2 …): Base64 einer gzip-Datei «SSL1», <out>/lines_info.json
Aufruf: python3 tools/pipeline/osm_lines.py out   (braucht osmium-tool und pyosmium)

SSL1 (little-endian): b'SSL1', uint32 Länge JSON-Kopf, JSON-Kopf, Ebenen (Längen im Kopf).
Kopf: {v, half, blk, q, kinds:[Name je Art], n (Linien), bl:[bx,bz,anzahl,…] (Blöcke in Datei-Reihenfolge), rails:Anzahl Bahn-Ketten, planes:[[name,länge],…]}
Linien (Strassen und Bahn ohne Tunnel, Leitungen, Seilbahnen) in Stücke ≤ 400 m geschnitten, je Block (2 km, nach Stück-Mitte):
  kind (Art), flag (Bit 0 Brücke, Bit 1 Einbahn, Bit 2 Tunnel (nur Bahn-Ketten), Bits 4–7 Spannungsklasse/Seilbahn-Typ), nv (Punkte, uint16),
  Punkte: erster absolut im Block (uint16 x, z in q), dann Deltas (int16 x, z in q) → Ebenen p (uint16/int16 gemischt, je 2 Byte)
Bahn-Ketten für die Züge (ganze Strecken, auch Tunnel, zusammengehängt): rk (Art 0 Normalspur, 1 Schmalspur), rn (Punkte), rp (int32 x,z in q absolut fürs erste, Deltas int16),
  rt (je Punkt 1 Byte: Bit 0 Tunnel, Bit 1 Brücke)
"""
import sys, os, json, gzip, base64, struct, time, subprocess, math
from array import array
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import LAT0, LON0, KX, KZ, HALF

out = sys.argv[1] if len(sys.argv) > 1 else 'out'
os.makedirs(out, exist_ok=True)
work = os.path.join(out, '_lines'); os.makedirs(work, exist_ok=True)
T0 = time.time()
def log(*a): print(f'[{time.time() - T0:6.0f}s]', *a, flush=True)
def xz(lat, lon): return (lon - LON0) * KX, -(lat - LAT0) * KZ

def fetch(url, dst):
    if os.path.exists(dst) and os.path.getsize(dst) > 1000: return dst
    for k in range(2):
        try:
            subprocess.run(['curl', '-sSfL', '--connect-timeout', '20', '--retry', '3', '-o', dst, url], check=True); return dst
        except Exception as ex:
            log('Fehler', url, ex); time.sleep(5)
    return None

ROADS = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street']
LINKS = {'motorway_link': 'motorway', 'trunk_link': 'trunk', 'primary_link': 'primary', 'secondary_link': 'secondary', 'tertiary_link': 'tertiary'}
KINDS = ROADS + ['rail', 'narrow', 'power', 'aerial']
KI = {k: i for i, k in enumerate(KINDS)}
AER = {'cable_car': 1, 'gondola': 2, 'chair_lift': 3, 'mixed_lift': 2}

f = None
for u in ['https://download.openstreetmap.fr/extracts/europe/switzerland-latest.osm.pbf', 'https://download.geofabrik.de/europe/switzerland-latest.osm.pbf']:
    f = fetch(u, os.path.join(work, 'ch.osm.pbf'))
    if f: log('Auszug', u, os.path.getsize(f) // 1e6, 'MB'); break
if not f: sys.exit('kein Auszug')
b = os.path.join(work, 'ch_lines.osm.pbf')
subprocess.run(['osmium', 'tags-filter', '-O', f, 'w/highway=' + ','.join(ROADS + list(LINKS)), 'w/railway=rail,narrow_gauge',
                'w/power=line', 'w/aerialway=cable_car,gondola,chair_lift,mixed_lift', '-o', b], check=True)
os.remove(f); log('Linien-Auszug', os.path.getsize(b) // 1e6, 'MB')

def dp(P, tol):
    """Douglas-Peucker (iterativ); P Liste (x, z[, flag])"""
    if len(P) < 3: return P
    keep = [False] * len(P); keep[0] = keep[-1] = True; st = [(0, len(P) - 1)]
    while st:
        a, e = st.pop(); ax, az = P[a][0], P[a][1]; bx, bz = P[e][0], P[e][1]; dx, dz = bx - ax, bz - az; L = math.hypot(dx, dz) or 1e-9
        best, bi = -1, -1
        for i in range(a + 1, e):
            d = abs((P[i][0] - ax) * dz - (P[i][1] - az) * dx) / L
            if len(P[i]) > 2 and P[i][2] != P[a][2]: d = 1e9  # Wechsel Tunnel/Brücke behalten
            if d > best: best, bi = d, i
        if best > tol: keep[bi] = True; st.append((a, bi)); st.append((bi, e))
    return [p for p, k in zip(P, keep) if k]

LINES = []  # (kind, flag, [(x,z)…])
RAILW = []  # (kind, flag, [(x,z,t)…], nodes) für die Ketten
stat = {}
import osmium
class Hd(osmium.SimpleHandler):
    def way(self, w):
        t = w.tags
        try:
            P = [xz(n.lat, n.lon) for n in w.nodes]
        except Exception:
            return
        if len(P) < 2: return
        tun = t.get('tunnel') in ('yes', 'building_passage', 'culvert') or t.get('location') == 'underground' or (t.get('layer') or '0').lstrip('-').isdigit() and int(t.get('layer') or 0) < 0
        bri = t.get('bridge') not in (None, 'no')
        hw = t.get('highway'); rw = t.get('railway'); pw = t.get('power'); aw = t.get('aerialway')
        if hw:
            k = LINKS.get(hw, hw)
            if k not in KI or tun: return
            fl = (1 if bri else 0) | (2 if t.get('oneway') == 'yes' else 0)
            LINES.append((KI[k], fl, dp(P, 2.0))); stat[k] = stat.get(k, 0) + 1
        elif rw:
            if t.get('service') in ('yard', 'siding', 'spur', 'crossover') or t.get('usage') in ('industrial', 'military', 'test'): return
            k = 'narrow' if rw == 'narrow_gauge' or (t.get('gauge') or '1435').split(';')[0] in ('1000', '800', '750') else 'rail'
            ids = [n.ref for n in w.nodes]
            RAILW.append((KI[k], (1 if bri else 0) | (4 if tun else 0), P, ids)); stat[k] = stat.get(k, 0) + 1
            if not tun: LINES.append((KI[k], 1 if bri else 0, dp(P, 2.5)))
        elif pw == 'line':
            v = 0
            try: v = max(int(x) for x in (t.get('voltage') or '0').replace(' ', '').split(';') if x.isdigit())
            except ValueError: pass
            vc = 4 if v >= 300000 else 3 if v >= 200000 else 2 if v >= 100000 else 1  # 380, 220, 110–150 kV, darunter
            if tun or t.get('location') == 'underground' or t.get('line') == 'busbar': return
            LINES.append((KI['power'], vc << 4, P)); stat['power'] = stat.get('power', 0) + 1  # nicht vereinfachen: Punkte = Masten
        elif aw in AER:
            LINES.append((KI['aerial'], AER[aw] << 4, P)); stat['aerial'] = stat.get('aerial', 0) + 1
Hd().apply_file(b, locations=True, idx='flex_mem')
log('Wege', stat)

# ---------- Bahn-Ketten: Wege an gemeinsamen Endknoten zusammenhängen (je Spurweite) ----------
from collections import defaultdict
chains = []
for kind in (KI['rail'], KI['narrow']):
    W = [r for r in RAILW if r[0] == kind]
    ends = defaultdict(list)
    for i, r in enumerate(W):
        ends[r[3][0]].append(i); ends[r[3][-1]].append(i)
    used = [False] * len(W)
    def ang(P, rev):  # Richtung am Anfang (rev=False) bzw. am Ende (rev=True)
        a, c = (P[-2], P[-1]) if rev else (P[0], P[1])
        return math.atan2(c[1] - a[1], c[0] - a[0])
    def extend(node, d0, back):
        """vom Knoten aus weiter: Weg mit der kleinsten Richtungsänderung (≤ 60°) nehmen"""
        res = []
        while True:
            best = None
            for j in ends[node]:
                if used[j]: continue
                P, fl, ids = W[j][2], W[j][1], W[j][3]
                if back:
                    if ids[-1] != node: P, ids = P[::-1], ids[::-1]
                    d = ang(P, True)
                else:
                    if ids[0] != node: P, ids = P[::-1], ids[::-1]
                    d = ang(P, False)
                dd = abs((d - d0 + math.pi) % (2 * math.pi) - math.pi)
                if dd < math.radians(60) and (best is None or dd < best[0]): best = (dd, j, P, fl, ids)
            if best is None: return res
            _, j, P, fl, ids = best; used[j] = True; res.append((P, fl, ids))
            if back: node = ids[0]; d0 = ang(P, False)
            else: node = ids[-1]; d0 = ang(P, True)
    for i in range(len(W)):
        if used[i] or len(W[i][2]) < 2: continue
        used[i] = True
        P0, fl0, ids0 = W[i][2], W[i][1], W[i][3]
        seq = [(P0, fl0, ids0)] + extend(ids0[-1], ang(P0, True), False)
        pre = extend(ids0[0], ang(P0, False), True)[::-1]
        pts = []
        for P, fl, ids in pre + seq:
            tf = (1 if fl & 4 else 0) | (2 if fl & 1 else 0)
            for p in (P if not pts else P[1:]): pts.append((p[0], p[1], tf))
        L = sum(math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]) for k in range(len(pts) - 1))
        if L > 3000: chains.append((kind, dp(pts, 3.0)))
log('Bahn-Ketten', len(chains), 'Punkte', sum(len(c[1]) for c in chains))

# ---------- Linien in Stücke ≤ 400 m schneiden und Blöcken zuordnen ----------
BLK, Q = 2000, 0.5
NB = int(2 * HALF // BLK) + 1
pieces = defaultdict(list)
for kind, fl, P in LINES:
    cur = [P[0]]; L = 0
    for k in range(1, len(P)):
        cur.append(P[k]); L += math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1])
        if (L > 400 and k < len(P) - 1) or k == len(P) - 1:
            mx = sum(p[0] for p in cur) / len(cur); mz = sum(p[1] for p in cur) / len(cur)
            bx, bz = int((mx + HALF) // BLK), int((mz + HALF) // BLK)
            if 0 <= bx < NB and 0 <= bz < NB: pieces[bz * NB + bx].append((kind, fl, cur))
            cur = [P[k]]; L = 0
kind_p, flag_p, nv_p = array('B'), array('B'), array('H'); pts_p = array('h'); bl = []
for bid in sorted(pieces):
    bx, bz = bid % NB, bid // NB; x0, z0 = bx * BLK - HALF, bz * BLK - HALF; L = pieces[bid]
    L.sort(key=lambda r: (r[0], r[2][0][1]))
    bl += [bx, bz, len(L)]
    for kind, fl, P in L:
        q = [(int(round((p[0] - x0) / Q)), int(round((p[1] - z0) / Q))) for p in P]
        # doppelte Punkte weg
        qq = [q[0]] + [q[i] for i in range(1, len(q)) if q[i] != q[i - 1]]
        if len(qq) < 2: qq = q[:2]
        kind_p.append(kind); flag_p.append(fl); nv_p.append(len(qq))
        px, pz = qq[0]; pts_p.append(max(-32768, min(32767, px - 16384))); pts_p.append(max(-32768, min(32767, pz - 16384)))
        for (ax, az), (cx, cz) in zip(qq, qq[1:]):
            pts_p.append(max(-32768, min(32767, cx - ax))); pts_p.append(max(-32768, min(32767, cz - az)))
rk, rn, rt = array('B'), array('I'), array('B'); rp = array('i')
for kind, P in chains:
    rk.append(kind); rn.append(len(P))
    q = [(int(round(p[0] / Q)), int(round(p[1] / Q))) for p in P]
    rp.append(q[0][0]); rp.append(q[0][1])
    for (ax, az), (cx, cz) in zip(q, q[1:]): rp.append(cx - ax); rp.append(cz - az)
    for p in P: rt.append(p[2])
planes = [('kind', kind_p.tobytes()), ('flag', flag_p.tobytes()), ('nv', nv_p.tobytes()), ('p', pts_p.tobytes()),
          ('rk', rk.tobytes()), ('rn', rn.tobytes()), ('rp', rp.tobytes()), ('rt', rt.tobytes())]
head = {'v': 'SSL1', 'half': HALF, 'blk': BLK, 'q': Q, 'kinds': KINDS, 'n': len(kind_p), 'bl': bl, 'rails': len(rk),
        'planes': [[k, len(v)] for k, v in planes], 'quelle': 'OpenStreetMap-Mitwirkende (ODbL)'}
hj = json.dumps(head, separators=(',', ':')).encode()
raw = b'SSL1' + struct.pack('<I', len(hj)) + hj + b''.join(v for k, v in planes)
try:
    import zopfli.gzip as zg; gz = zg.compress(raw, numiterations=5)
except Exception:
    gz = gzip.compress(raw, 9)
b64 = base64.b64encode(gz).decode(); PART = 14_000_000
parts = [b64[i:i + PART] for i in range(0, len(b64), PART)]
for k, p in enumerate(parts): open(os.path.join(out, 'lines.txt' if k == 0 else f'lines_{k + 1}.txt'), 'w').write(p)
info = {'linien': len(kind_p), 'punkte': len(pts_p) // 2, 'bahn_ketten': len(rk), 'roh_MB': len(raw) / 1e6, 'gz_MB': len(gz) / 1e6, 'b64_MB': len(b64) / 1e6, **stat,
        'ebenen_gz_KB': {k: len(gzip.compress(v, 6)) // 1024 for k, v in planes}}
json.dump(info, open(os.path.join(out, 'lines_info.json'), 'w'), indent=1)
log('fertig', info)
import shutil; shutil.rmtree(work, ignore_errors=True)
