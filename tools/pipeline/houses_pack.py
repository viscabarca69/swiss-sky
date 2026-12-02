"""Gebäude-Daten kompakter packen: SSH1 (osm_houses.py) → SSH2.
Änderungen: Lage in 0,5 m, Seitenlängen nicht linear (bis 32 m in 0,25 m, darüber 1 m), Richtung in 128 Stufen, Dachhöhe nicht gespeichert
(Neigungsklasse, das Spiel rechnet sie aus der Breite), Farben nicht gespeichert (Art + Ort → Farbe im Spiel).
SSH2-Ebenen: dzl dzh x0l x0h (0,5 m) | w d (c<128: c·0,25 m, c<255: 32+(c−128)·1 m, 255: Escape uint16 in 0,25 m) | ang (c/128·π) | he (wie SSH1)
  | k = Form (Bit 0–2: 0 flach, 1 Sattel, 2 Walm, 3 Turmhelm, 4 Pult) + Neigung·8 (Sattel/Walm/Pult 24/30/37/47°, Turmhelm 0,6/1,2/2,4/3,2 × Breite)
      + Art·32 (0 Wohnhaus, 1 Scheune/Schopf/Garage, 2 Gewerbe/Industrie/Büro, 3 Kirche/Turm)
Aufruf: python3 tools/pipeline/houses_pack.py <ordner mit houses.txt (SSH1)> <ziel-ordner>"""
import sys, os, json, gzip, base64, struct, math
import numpy as np

def read_txt(d):
    t = open(os.path.join(d, 'houses.txt')).read().strip()
    for k in range(2, 9):
        p = os.path.join(d, f'houses_{k}.txt')
        if not os.path.exists(p): break
        t += open(p).read().strip()
    return gzip.decompress(base64.b64decode(t))

def parse(raw):
    assert raw[:4] in (b'SSH1', b'SSH2')
    hl = struct.unpack('<I', raw[4:8])[0]; H = json.loads(raw[8:8 + hl]); o = 8 + hl; P = {}
    for k, n in H['planes']:
        P[k] = np.frombuffer(raw[o:o + n], np.uint8); o += n
    return H, P

PITCH = [24, 30, 37, 47]; SPIRE = [0.6, 1.2, 2.4, 3.2]

def pack(H, P, out):
    assert H['v'] == 'SSH1'
    Q = H['q']; BLK = H['blk']; n = H['n']
    esc = np.frombuffer(P['esc'].tobytes(), np.uint16)
    # Seitenlängen mit Escape zurückrechnen
    w8, d8 = P['w'], P['d']; w = w8.astype(np.float64) * Q; d = d8.astype(np.float64) * Q
    ei = 0
    for i in np.where((w8 == 255) | (d8 == 255))[0]:
        if w8[i] == 255: w[i] = esc[ei] * Q; ei += 1
        if d8[i] == 255: d[i] = esc[ei] * Q; ei += 1
    # Lage: Blöcke und z-Deltas
    bl = np.array(H['bl']).reshape(-1, 3)
    dz = P['dzl'].astype(np.int64) | (P['dzh'].astype(np.int64) << 8); xq = P['x0l'].astype(np.int64) | (P['x0h'].astype(np.int64) << 8)
    zq = np.empty(n, np.int64); s = 0
    for bx, bz, c in bl:
        zq[s:s + c] = np.cumsum(dz[s:s + c]); s += c
    x = xq * Q; z = zq * Q  # Meter im Block
    # neu: 0,5 m, im Block nach z, x sortiert
    Q2 = 0.5; x2 = np.clip(np.round(x / Q2), 0, BLK / Q2 - 1).astype(np.int64); z2 = np.clip(np.round(z / Q2), 0, BLK / Q2 - 1).astype(np.int64)
    bid = np.repeat(np.arange(len(bl)), bl[:, 2])
    order = np.lexsort((x2, z2, bid))
    x2, z2, w, d = x2[order], z2[order], w[order], d[order]
    first = np.ones(n, bool); s = 0
    for c in bl[:, 2]: first[s + 1:s + c] = False; s += c
    dz2 = z2.copy(); nf = np.where(~first)[0]; dz2[nf] = z2[nf] - z2[nf - 1]
    def enc_size(v):
        c = np.where(v < 31.875, np.round(v / 0.25), np.where(v < 158.5, 128 + np.round(v - 32), 255)).clip(1, 255).astype(np.uint8)
        return c
    wc, dc = enc_size(w), enc_size(d); esc2 = []
    for i in np.where((wc == 255) | (dc == 255))[0]:
        if wc[i] == 255: esc2.append(min(65535, int(round(w[i] / 0.25))))
        if dc[i] == 255: esc2.append(min(65535, int(round(d[i] / 0.25))))
    ang = (np.round(P['ang'][order].astype(np.float64) / 2) % 128).astype(np.uint8)
    t1 = P['t1'][order]; t2 = P['t2'][order]; hr = P['hr'][order].astype(np.float64) * 0.1; sh = (t1 >> 5).astype(np.int64)
    # Neigungsklasse aus der gespeicherten Dachhöhe
    tanp = np.where(sh == 4, hr / np.maximum(w, 0.1), hr / np.maximum(w / 2, 0.05))
    pd = np.degrees(np.arctan(tanp))
    pc = np.argmin(np.abs(pd[:, None] - np.array(PITCH)[None, :]), 1)
    sp = np.argmin(np.abs((hr / np.maximum(w, 0.1))[:, None] - np.array(SPIRE)[None, :]), 1)
    pc = np.where(sh == 3, sp, np.where(sh == 0, 0, pc)).astype(np.int64)
    fac, wall = (t2 >> 4).astype(np.int64) & 3, (t2 & 15).astype(np.int64)
    art = np.where(fac == 3, 3, np.where((fac == 2) | ((wall >= 10) & (wall <= 12)), 2, np.where(fac == 1, 1, 0)))
    k = (np.minimum(sh, 7) + pc * 8 + art * 32).astype(np.uint8)
    planes = [('dzl', (dz2 & 255).astype(np.uint8)), ('dzh', (dz2 >> 8).astype(np.uint8)), ('x0l', (x2 & 255).astype(np.uint8)), ('x0h', (x2 >> 8).astype(np.uint8)),
              ('w', wc), ('d', dc), ('ang', ang), ('he', P['he'][order]), ('k', k), ('esc', np.array(esc2, np.uint16))]
    H2 = {k: v for k, v in H.items() if k not in ('planes', 'v', 'q', 'esc')}
    H2.update({'v': 'SSH2', 'q': Q2, 'esc': len(esc2), 'planes': [[k, int(v.nbytes)] for k, v in planes]})
    hj = json.dumps(H2, separators=(',', ':')).encode()
    raw = b'SSH2' + struct.pack('<I', len(hj)) + hj + b''.join(v.tobytes() for k, v in planes)
    try:
        import zopfli.gzip as zg; gz = zg.compress(raw, numiterations=5)
    except Exception:
        gz = gzip.compress(raw, 9)
    b64 = base64.b64encode(gz).decode()
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.startswith('houses') and f.endswith('.txt'): os.remove(os.path.join(out, f))
    PART = 14_000_000
    parts = [b64[i:i + PART] for i in range(0, len(b64), PART)]
    for k, p in enumerate(parts): open(os.path.join(out, 'houses.txt' if k == 0 else f'houses_{k + 1}.txt'), 'w').write(p)
    info = {'n': n, 'roh_MB': len(raw) / 1e6, 'gz_MB': len(gz) / 1e6, 'b64_MB': len(b64) / 1e6, 'teile': len(parts),
            'ebenen_gz_KB': {k: len(gzip.compress(v.tobytes(), 6)) // 1024 for k, v in planes}}
    print(json.dumps(info)); return info

if __name__ == '__main__':
    H, P = parse(read_txt(sys.argv[1]))
    pack(H, P, sys.argv[2])
