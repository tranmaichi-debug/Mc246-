"""Dựng data.js từ các file .geojson do tai_overture.py tải về (chạy trong thư mục chứa chúng).
   python3 dung_du_lieu.py <đường dẫn data.js>
Hệ toạ độ: mét, x = đông, y = bắc, gốc 106.7215E 10.7945N."""
import json, math, random, re, sys
import numpy as np, shapely
from shapely.geometry import shape, Polygon, Point, LineString
from shapely.ops import unary_union
L0, A0 = 106.7215, 10.7945
kx, ky = 111320*math.cos(math.radians(A0)), 110574
def load(n):
    out = []
    for f in json.load(open(n+'.geojson'))['features']:
        g = shapely.transform(shape(f['geometry']), lambda a: np.c_[(a[:, 0]-L0)*kx, (a[:, 1]-A0)*ky])
        out.append((g if g.is_valid else g.buffer(0), f['properties']))
    return out
name = lambda p: (p.get('names') or {}).get('primary') or ''
polys = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 1]
R = lambda cs: [[round(x, 1), round(y, 1)] for x, y in list(cs)[:-1]]
def enc(g, tol=.4, amin=4):
    return [[R(q.exterior.coords)]+[R(h.coords) for h in q.interiors if Polygon(h).area > amin]
            for q in polys(g.simplify(tol)) if q.area > amin]
CX, CY, RAD = 90, -60, 960
disc = Point(CX, CY).buffer(RAD, 64)

B, W, U, S = load('building'), load('water'), load('land_use'), load('segment')
# ---- công trình của dự án
want = {'Central 1': 'c1', 'Central 2': 'c2', 'Central 3': 'c3', 'Landmark Plus': 'lp', 'Vincom Center': 'l81', 'Vinmec': 'vinmec',
        'Trường Tiểu Học Vinschool': 'vinschool', 'Ga Tân Cảng': 'ga', **{f'Park {i}': f'p{i}' for i in range(1, 8)}}
foot, used = {}, set()
for i, (g, p) in enumerate(B):
    n = name(p)
    if n in want: foot[want[n]] = g; used.add(i)
    if n == 'Vinhomes Central Park':     # một MultiPolygon chứa cả 6 tòa Landmark
        used.add(i)
        ref = {'l1': (55, -80), 'l2': (-25, -52), 'l3': (-76, 21), 'l4': (-137, 92), 'l5': (-96, 122), 'l6': (-53, 153)}
        for q in polys(g):
            c = q.centroid; k = min(ref, key=lambda k: math.dist(ref[k], (c.x, c.y)))
            assert k not in foot; foot[k] = q
assert len(foot) == 21, sorted(foot)
own = unary_union(list(foot.values()))
# ---- bố trí căn điển hình: chép từ sơ đồ 18 tòa (bestvinhomes.com). Mã:số phòng ngủ[*độ rộng]
# 'V' = trục dài chạy dọc trên sơ đồ (đầu danh sách ở phía tây), 'H' = chạy ngang (đầu danh sách ở phía nam)
LAY = {
 'c1': ('V', '4:3 3:1 2:2 9:3 8:4', '5:3 6:1 1:2 10:3 7:4'),
 'c2': ('V', '12:2 11:1 10:1 7:2 6:2 3:1 2:4', '1A:3*2 9:2 8:2 5:2 4:1 1:4'),
 'c3': ('H', '11:3 12:1 7:2 6:2 1:2 2:3', '10:3 9:1 8:2 5:2 4:2 3:3'),
 'p1': ('V', '1:3 8:2 7:2 6:1 12:2 11:2 16:3 15:4', '2:3 3:2 4:2 5:1 9:2 10:2 12A:3 12B:4'),
 'p2': ('V', '7:3 6:2 12A:2 12:3 11:4', '4:3 5:2 8:2 9:3 10:4', '1:2 2:2 3:3', ''),
 'p3': ('V', '7:3 6:2 12A:2 12:3 11:4', '4:3 5:2 8:2 9:3 10:4', '1:3 2:2 3:2', ''),
 'p4': ('V', '1:2 10:2 9:4 8:2 7:4', '2:2 3:2 4:4 5:2 6:4'),
 'p5': ('V', '6:3 5:2 4:2 3:3', '7:3 8:2 1:2 2:3'),
 'p6': ('H', 'B9:2 B1:2 B2:1 B3:2 A3:2 A2:1 A1:2 A9:2', 'B6:2 B5:2 B4:3*2 A4:3*2 A5:2 A6:2', 'B8b:2 B8a:1 B7:4', 'A8b:2 A8a:1 A7:4'),
 'p7': ('H', '10:2 9:2 8:2 7:2 6:2 5:2 4:2', '12B:3 15:3 16:1 17:1 18:3 19:3*2', '11:2 12:2 12A:2', '3:2 2:1 1:2'),
 'l1': ('V', '6:2 5:1 4:2 3:3 2:3 1:4', '7:3*2 8:2 9:3 10:3 11:4'),
 'l2': ('H', '1:3*1.35 2:1 3:3 4:3 5:2 6:1 7:2', '12A:3*1.35 12:1 11:3 10:3 9:2 8:3*2'),
 'l4': ('H', '9:3 10:2 11:1 12:2 12A:1 12B:2 1:3', '8:3 7:2 6:1 5:2 4:1 3:2 2:3'),
 'l6': ('H', '8:3 9:2 10:1 11:2 12:1 12A:2 1:3', '7:4*1.6 6:2 5:2 4:1 3:2 2:3'),
}
LAY['l3'], LAY['l5'] = LAY['l2'], LAY['l4']
def items(s):
    o = []
    for w in s.split():
        n, r = w.split(':'); b, _, k = r.partition('*'); o.append((n, int(b), float(k or 1)))
    return o
def band(its, a, b):
    t = sum(i[2] for i in its); p = a
    for n, pn, w in its:
        q = p+(b-a)*w/t; yield n, pn, p, q; p = q
def frame(g, kind):
    c = np.array(g.minimum_rotated_rectangle.exterior.coords)[:4]
    e1, e2 = c[1]-c[0], c[2]-c[1]
    if np.hypot(*e1) < np.hypot(*e2): c, e1, e2 = np.roll(c, -1, 0), e2, -e1
    u = e1/np.hypot(*e1)
    if (u[0] if kind == 'V' else u[1]) < 0: u = -u
    v = np.array([-u[1], u[0]]) if kind == 'V' else np.array([u[1], -u[0]])
    return u*(c@u).min()+v*(c@v).min(), u*np.ptp(c@u), v*np.ptp(c@v)
def cell(o, T, V, n, pn, t0, t1, s0, s1):
    P = lambda t, s: o+T*t+V*s
    q = [P(t0, s0), P(t1, s0), P(t1, s1), P(t0, s1)]
    lt, ls = np.hypot(*T), np.hypot(*V)          # hướng nhìn: cạnh dài nhất nằm ở mặt ngoài
    ed = [((t1-t0)*lt, -V/ls) if s0 < .01 else None, ((t1-t0)*lt, V/ls) if s1 > .99 else None,
          ((s1-s0)*ls, -T/lt) if t0 < .01 else None, ((s1-s0)*ls, T/lt) if t1 > .99 else None]
    d = max([e for e in ed if e], key=lambda e: e[0])[1]
    return dict(n=n, b=pn, q=[[round(float(a), 2) for a in z] for z in q], d=[round(float(a), 3) for a in d],
                r=[round(x, 4) for x in (t0, s0, t1, s1)])
towers = {}
for k, spec in LAY.items():
    kind, left, right, first, last = (*spec, '', '')[:5]
    o, T, V = frame(foot[k], kind); cells = []; a, b = 0, 1
    z = .2 if kind == 'V' else .12
    if first:
        a = z; cells += [cell(o, T, V, n, pn, 0, z, s, e) for n, pn, s, e in band(items(first), 0, 1)]
    if last:
        b = 1-z; cells += [cell(o, T, V, n, pn, b, 1, s, e) for n, pn, s, e in band(items(last), 0, 1)]
    cells += [cell(o, T, V, n, pn, s, e, 0, .5) for n, pn, s, e in band(items(left), a, b)]
    cells += [cell(o, T, V, n, pn, s, e, .5, 1) for n, pn, s, e in band(items(right), a, b)]
    towers[k] = dict(cells=cells)
# Landmark Plus: hình chữ L, hai cánh
A_, B_, C_, D_, E_, F_ = [np.array(p) for p in list(foot['lp'].exterior.coords)[:6]]
pts = [np.array(p) for p in list(foot['lp'].exterior.coords)[:-1]]
near = lambda x, y: min(pts, key=lambda p: math.dist(p, (x, y)))
a, b, f = near(-199, 7), near(-152, 39), near(-237, 62)
w1, w2 = 22.5, 21.5
u1, u2 = (f-a)/np.hypot(*(f-a)), (b-a)/np.hypot(*(b-a))
T1, V1, T2, V2 = f-a, u2*w1, b-a, u1*w2
c7 = [i/7 for i in range(8)]; cells = []
for i, x in enumerate('16:3 17:1 18:1 19:1 20:2 1:2 2:2'.split()):
    n, pn = x.split(':'); cells.append(cell(a, T1, V1, n, int(pn), c7[i], c7[i+1], 0, .36))
cells.append(cell(a, T1, V1, '3', 1, c7[6], 1, .36, .66)); cells.append(cell(a, T1, V1, '4', 2, c7[6], 1, .66, 1))
t8 = w2/np.hypot(*T1)
for n, pn, s, e in [('5', 2, c7[5], c7[6]), ('6', 2, c7[4], c7[5]), ('7', 1, c7[3], c7[4]), ('8', 2, t8, c7[3])]:
    cells.append(cell(a, T1, V1, n, pn, s, e, .66, 1))
t15 = .36*w1/np.hypot(*T2); st = (1-t15)/4
for i, (n, pn) in enumerate([('15', 1), ('12B', 2), ('12A', 1), ('12', 3)]):
    cells.append(cell(a, T2, V2, n, pn, t15+i*st, t15+(i+1)*st, 0, .36))
cells.append(cell(a, T2, V2, '11', 1, t15+3*st, 1, .36, .66)); cells.append(cell(a, T2, V2, '10', 2, t15+3*st, 1, .66, 1))
cells.append(cell(a, T2, V2, '9', 2, w1/np.hypot(*T2), t15+3*st, .66, 1))
for c in cells: c.pop('r')
towers['lp'] = dict(cells=cells)
for k, t in towers.items():
    for c in t['cells']: c.pop('r', None)
for k in foot: towers.setdefault(k, {})['f'] = R(foot[k].simplify(.3).exterior.coords)
for g, p in load('building_part'):
    h = p.get('height')
    if h in (150.0, 300.0, 461.2) and foot['l81'].buffer(5).contains(g): towers['l81'][f't{int(h)}'] = R(g.minimum_rotated_rectangle.exterior.coords)

# ---- mặt nước, cây xanh
river = unary_union([g for g, p in W if p['subtype'] in ('river', 'canal') and g.area > 0 and 'olygon' in g.geom_type]).intersection(disc)
pond = unary_union([g for g, p in W if p['subtype'] not in ('river', 'canal', 'ocean') and 'olygon' in g.geom_type]).intersection(disc).difference(river)
park = unary_union([g for g, p in U if 'olygon' in g.geom_type and p['subtype'] in ('park', 'recreation', 'horticulture', 'golf') ]).intersection(disc).difference(unary_union([river, pond]))
site_parts = [g for g, p in U if 'Vinhomes Central Park' in name(p) and 'olygon' in g.geom_type]
# ---- đường
WID = dict(motorway=16, trunk=15, primary=13, secondary=11, tertiary=9, residential=6, living_street=5, unclassified=6, service=4.5, pedestrian=4, footway=2, path=2, steps=2, cycleway=2.5)
road, path, rail = [], [], []
for g, p in S:
    if 'Line' not in g.geom_type or not g.intersects(disc): continue
    if p['subtype'] == 'rail':
        if p.get('class') in ('subway', 'light_rail', 'standard_gauge', 'unknown'): rail.append(g)
    elif p['subtype'] == 'road':
        c = p.get('class') or ''; c = c.replace('_link', ''); w = WID.get(c)
        if w: (path if w < 4 else road).append(g.buffer(w/2, 3, cap_style='round'))
road = unary_union(road).intersection(disc); path = unary_union(path).intersection(disc).difference(road)
rail = [q for r in rail for q in getattr(r.intersection(disc), 'geoms', [r.intersection(disc)]) if q.geom_type == 'LineString' and q.length > 40]
# ---- công trình xung quanh, biệt thự
vil = Polygon([(125, 10), (215, -40), (300, 40), (430, 290), (310, 358), (180, 205), (140, 110)])
rnd = random.Random(81); ctx, villas, solid = [], [], []
for i, (g, p) in enumerate(B):
    if i in used or 'olygon' not in g.geom_type or not disc.buffer(-6).contains(g) or g.area < 14: continue
    if g.intersection(own).area > .3*g.area or g.centroid.within(river): continue
    solid.append(g)
    c = g.centroid; q = max(polys(g), key=lambda q: q.area, default=None)
    if q is None: continue
    if vil.contains(c) and 60 < g.area < 420: villas.append(R(q.minimum_rotated_rectangle.exterior.coords)); continue
    h = p.get('height') or (p.get('num_floors') or 0)*3.4 or (rnd.uniform(5, 15) if g.area < 250 else rnd.uniform(8, 16))
    ctx.append([round(h, 1), R(q.simplify(.6).exterior.coords)])
# ---- cây
block = unary_union([river.buffer(3), pond.buffer(2.5), road.buffer(1.5), path.buffer(1), own.buffer(4), unary_union(solid).buffer(2.5)])
lawn = [Point(337, -108).buffer(66)]
bigpark = max(polys(park), key=lambda q: q.area)
trees = []
def scatter(area, n, gap, tries=60):
    a = area.difference(block).difference(unary_union(lawn)); shapely.prepare(a); x0, y0, x1, y1 = a.bounds; k = 0
    for _ in range(n*tries):
        p = (rnd.uniform(x0, x1), rnd.uniform(y0, y1))
        if all((p[0]-t[0])**2+(p[1]-t[1])**2 > gap*gap for t in trees[-900:]) and a.contains(Point(p)):
            trees.append([round(p[0], 1), round(p[1], 1), round(rnd.uniform(.75, 1.35), 2)]); k += 1
            if k == n: break
scatter(bigpark, 900, 6)
site = unary_union(site_parts+[own.buffer(26)]).buffer(1)
scatter(site.difference(bigpark), 750, 5.5)
scatter(vil.difference(unary_union(solid)), 260, 6)
scatter(park.difference(bigpark).difference(site), 420, 9)
out = dict(tam=[CX, CY, RAD], toa=towers, song=enc(river, .8), ho=enc(pond, .3, 12), congvien=enc(park, .5), khu=enc(site.intersection(disc).difference(river), .8),
           duong=enc(road, .35, 20), loi=enc(path, .3, 15), ray=[[[round(x, 1), round(y, 1)] for x, y in r.simplify(.5).coords] for r in rail], quanh=ctx, bietthu=villas, cay=trees)
open(sys.argv[1], 'w').write('// Sinh bởi tools/dung_du_lieu.py. Hình học: Overture Maps 2026-12-16 / © OpenStreetMap contributors (ODbL)\nwindow.VCP='+json.dumps(out, separators=(',', ':'), ensure_ascii=False)+';\n')
print({k: len(v) for k, v in out.items()}); print({k: len(t.get('cells', [])) for k, t in towers.items()}); print('sông ha', river.area/1e4, 'park ha', bigpark.area/1e4, len(rail))
