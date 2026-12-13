"""Draws an illustrative base map (not real geography) as 256 px tiles, for recording the
video on a machine that cannot reach OpenStreetMap. Usage: python3 basemap.py OUT_DIR
Lakes, parks and roads are rough shapes placed near Bengaluru so the map reads as a map."""
import math, os, sys, random
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else 'tiles'
S = 2  # supersampling
LAND, WATER, PARK, ROAD, CASE, MINOR = (238, 233, 223), (184, 214, 226), (214, 228, 203), (255, 255, 255), (214, 206, 192), (250, 248, 243)
LAKES = [(77.665, 12.935, .022, .012), (77.643, 12.921, .006, .004), (77.622, 12.907, .008, .005), (77.603, 12.876, .006, .004), (77.621, 12.981, .006, .004),
         (77.573, 13.010, .005, .003), (77.700, 12.960, .010, .006), (77.560, 12.900, .007, .004), (77.680, 12.880, .005, .004), (77.520, 12.960, .008, .005)]
PARKS = [(77.585, 12.950, .008, .007), (77.595, 12.976, .007, .008), (77.555, 13.020, .010, .006), (77.640, 12.860, .009, .006)]
C0 = (77.59, 12.97)

def world(lon, lat, z):
    n = 256 * 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y

def roads():
    out = []
    for a in range(0, 360, 30):  # radial roads with a gentle bend
        pts = []
        for i in range(0, 40):
            r = i * 0.012
            ang = math.radians(a + 8 * math.sin(i / 5 + a))
            pts.append((C0[0] + r * math.cos(ang), C0[1] + r * math.sin(ang) * 0.98))
        out.append((pts, 3))
    for rad, w in ((0.075, 3), (0.16, 2.4)):  # ring roads
        out.append(([(C0[0] + rad * 1.05 * math.cos(math.radians(t)) + 0.006 * math.sin(t / 9), C0[1] + rad * math.sin(math.radians(t))) for t in range(0, 365, 4)], w))
    return out
ROADS = roads()

def draw_tile(z, tx, ty):
    img = Image.new('RGB', (256 * S, 256 * S), LAND); d = ImageDraw.Draw(img)
    ox, oy = tx * 256, ty * 256
    P = lambda lon, lat: ((world(lon, lat, z)[0] - ox) * S, (world(lon, lat, z)[1] - oy) * S)
    sc = 2 ** (z - 12)
    if z >= 13:  # minor street grid, deterministic per block
        step = 0.0045
        x0, y0 = ox, oy
        lonA = x0 / (256 * 2 ** z) * 360 - 180; lonB = (x0 + 256) / (256 * 2 ** z) * 360 - 180
        def lat_of(y):
            n = math.pi - 2 * math.pi * y / (256 * 2 ** z); return math.degrees(math.atan(math.sinh(n)))
        latA, latB = lat_of(y0 + 256), lat_of(y0)
        wmin = max(1, int(1.2 * sc * S))
        i = math.floor(lonA / step) - 1
        while i * step < lonB + step:
            rnd = random.Random(i * 7919)
            j = math.floor(latA / step) - 1
            while j * step < latB + step:
                r2 = random.Random(i * 104729 + j)
                if r2.random() < 0.8:
                    lo = i * step + rnd.uniform(-.0006, .0006)
                    d.line([P(lo, j * step), P(lo + r2.uniform(-.0008, .0008), (j + 1) * step)], fill=MINOR, width=wmin)
                if r2.random() < 0.8:
                    la = j * step + r2.uniform(-.0005, .0005)
                    d.line([P(i * step, la), P((i + 1) * step, la + r2.uniform(-.0006, .0006))], fill=MINOR, width=wmin)
                j += 1
            i += 1
    for lon, lat, rx, ry in PARKS:
        x1, y1 = P(lon - rx, lat + ry); x2, y2 = P(lon + rx, lat - ry); d.rounded_rectangle([x1, y1, x2, y2], radius=int(6 * sc * S) + 1, fill=PARK)
    for lon, lat, rx, ry in LAKES:
        pts = [P(lon + rx * math.cos(t) * (1 + .18 * math.sin(3 * t + lon * 50)), lat + ry * math.sin(t) * (1 + .15 * math.cos(2 * t + lat * 40))) for t in [k / 24 * 2 * math.pi for k in range(24)]]
        d.polygon(pts, fill=WATER)
    for pts, w in ROADS:
        xy = [P(*p) for p in pts]
        ww = max(2, int(w * sc ** .75 * S))
        d.line(xy, fill=CASE, width=ww + 2 * S, joint='curve'); d.line(xy, fill=ROAD, width=ww, joint='curve')
    return img.resize((256, 256), Image.LANCZOS)

def tiles(z, lon1, lat1, lon2, lat2):
    x1, y1 = world(lon1, lat2, z); x2, y2 = world(lon2, lat1, z)
    for tx in range(int(x1 // 256), int(x2 // 256) + 1):
        for ty in range(int(y1 // 256), int(y2 // 256) + 1):
            p = os.path.join(OUT, str(z), str(tx)); os.makedirs(p, exist_ok=True)
            draw_tile(z, tx, ty).save(os.path.join(p, f'{ty}.png'), optimize=True)

for z in range(8, 13): tiles(z, 77.0, 12.5, 78.2, 13.4)
for z in (13, 14): tiles(z, 77.45, 12.78, 77.78, 13.06)
tiles(15, 77.53, 12.84, 77.72, 13.0)
print('done', sum(len(f) for _, _, f in os.walk(OUT)), 'tiles')
