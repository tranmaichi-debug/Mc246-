{
const $ = id => document.getElementById(id), D = window.VCP, FL = 3.4, BASE = 6;
const ZONES = {
  central: { ten: 'The Central', mau: '#c8963e', toa: ['c1', 'c2', 'c3'] },
  park: { ten: 'The Park', mau: '#5b9468', toa: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'] },
  landmark: { ten: 'The Landmark', mau: '#3f78ad', toa: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'] },
  plus: { ten: 'Landmark Plus', mau: '#b9604a', toa: ['lp'] },
  l81: { ten: 'Landmark 81', mau: '#4b5f7d', toa: ['l81'] },
  tm: { ten: 'Vincom Center Landmark 81', mau: '#a23f6c', toa: ['tm'] },
};
// tang: số tầng; can: tổng số căn đã công bố; thang: số thang máy
const T = {
  c1: { tang: 38, can: '353', thang: 8 }, c2: { tang: 47, can: '569', thang: 12 }, c3: { tang: 47, can: '525', thang: 10 },
  p1: { tang: 38, thang: 12 }, p2: { tang: 40, thang: 10 }, p3: { tang: 42, thang: 10 },
  p4: { tang: 43 }, p5: { tang: 47 }, p6: { tang: 50 }, p7: { tang: 47 },
  l1: { tang: 47, can: '517' }, l2: { tang: 50, can: '650' }, l3: { tang: 50, can: '650' }, l4: { tang: 50, can: '672' }, l5: { tang: 50, can: '624' }, l6: { tang: 45, can: '585' },
  lp: { tang: 50, thang: 13 }, l81: { tang: 81 }, tm: { tang: 'B1–L5', san: '59.000' },
};
const PN = { 1: '#f4e3b5', 2: '#8cc294', 3: '#66a7d6', 4: '#dd7563' };
const nameOf = k => k === 'lp' ? 'Landmark Plus' : k === 'tm' ? 'Vincom Center' : { c: 'Central ', p: 'Park ', l: 'Landmark ' }[k[0]] + k.slice(1);
for (const z in ZONES) for (const k of ZONES[z].toa) T[k].z = z;
const cen = f => { let a = 0, x = 0, y = 0; f.forEach((p, i) => { const q = f[(i + 1) % f.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); return [x / 3 / a, y / 3 / a]; };
D.toa.tm = { f: D.toa.l81.f }; // khối đế Landmark 81
const C = {}; for (const k in D.toa) C[k] = cen(D.toa[k].f); C.l81 = cen(D.toa.l81.t461);
const S = { k: null, u: null, floor: 20, paint: 'zone', hour: 9, season: 80, view: false };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- cảnh
THREE.ColorManagement.legacyMode = false;
const box = $('scene'); let ren;
try { ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('loadText').textContent = 'Thiết bị này không mở được đồ họa 3D (WebGL). Bạn vẫn xem được mặt bằng từng tòa ở bảng thông tin.'; }
const col = h => new THREE.Color(h);
const scene = new THREE.Scene(); scene.background = col('#e9eef1'); scene.fog = new THREE.Fog(col('#e9eef1'), 1500, 4200);
const cam = new THREE.PerspectiveCamera(36, 1, 5, 6000);
const hemi = new THREE.HemisphereLight(col('#ffffff'), col('#cfc8b8'), .62), sun = new THREE.DirectionalLight(0xffffff, .7);
scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.setScalar(Math.min(innerWidth, innerHeight) < 600 ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -620, right: 620, top: 620, bottom: -620, near: 50, far: 3000 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .6;
const mat = (c, o) => new THREE.MeshLambertMaterial({ color: col(c), ...o });
const V = (x, y, h = 0) => new THREE.Vector3(x, h, -y);
const add = (g, m, cast, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = !!cast; o.receiveShadow = recv; scene.add(o); return o; };

// mặt phẳng nhiều lớp
function flat(list, c, h) {
  const v2 = r => r.map(p => new THREE.Vector2(p[0], p[1]));
  const sh = list.map(q => { const s = new THREE.Shape(v2(q[0])); s.holes = q.slice(1).map(r => new THREE.Path(v2(r))); return s; });
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, h, 0); return add(g, mat(c));
}
const [CX, CY, RAD] = D.tam;
const disc = new THREE.CylinderGeometry(RAD, RAD, 22, 160); disc.translate(CX, -11, -CY);
add(disc, [mat('#c3b89f'), mat('#dcd7ca'), mat('#c3b89f')]);
flat(D.khu, '#ccd8b2', .35); flat(D.congvien, '#aecb90', .6); flat(D.song, '#8dbccb', .5);
flat(D.duong, '#f7f5f0', .95); flat(D.loi, '#ecdfc2', 1.1); flat(D.ho, '#79b9d0', 1.3);

// gộp tường và mái thành một khối; uv theo mét để vẽ cửa sổ
class Geo {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; }
  tri(a, b, c, n, uv, k) { this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) this.n.push(...n); this.t.push(...uv); for (let i = 0; i < 3; i++) this.c.push(k.r, k.g, k.b); }
  prism(f, y0, y1, k, roof = k) {
    if (THREE.ShapeUtils.area(f.map(p => new THREE.Vector2(...p))) < 0) f = f.slice().reverse();
    const nf = (y1 - y0) / FL;
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .05) return;
      const n = [(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l], w = Math.max(1, Math.round(l / 4));
      const A = [a[0], y0, -a[1]], B = [b[0], y0, -b[1]], Bt = [b[0], y1, -b[1]], At = [a[0], y1, -a[1]];
      this.tri(A, B, Bt, n, [0, 0, w, 0, w, nf], k); this.tri(A, Bt, At, n, [0, 0, w, nf, 0, nf], k);
    });
    const v = f.map(p => new THREE.Vector2(...p));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v, [])) this.tri([f[a][0], y1, -f[a][1]], [f[b][0], y1, -f[b][1]], [f[c][0], y1, -f[c][1]], [0, 1, 0], [0, 0, 0, 0, 0, 0], roof);
    return this;
  }
  hip(q, y, h, k) { const m = [0, 1].map(i => q.reduce((s, p) => s + p[i], 0) / 4); q.forEach((a, i) => { const b = q[(i + 1) % 4], A = V(a[0], a[1], y), B = V(b[0], b[1], y), M = V(m[0], m[1], y + h), n = B.clone().sub(A).cross(M.clone().sub(A)).normalize(); if (n.y < 0) { n.negate(); this.tri(B.toArray(), A.toArray(), M.toArray(), n.toArray(), [0, 0, 0, 0, 0, 0], k); } else this.tri(A.toArray(), B.toArray(), M.toArray(), n.toArray(), [0, 0, 0, 0, 0, 0], k); }); }
  done() { const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.t, 2); f('color', this.c, 3); return g; }
}
// ô mặt đứng: kính, ban công, gờ sàn. Góc (0,0) là màu tường trơn để mái không có cửa sổ
function facade(wall, glass, slab) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = wall; x.fillRect(0, 0, 128, 128); x.fillStyle = glass; x.fillRect(16, 26, 60, 74); x.fillRect(86, 26, 28, 74);
  x.fillStyle = '#ffffff66'; x.fillRect(16, 78, 60, 4); x.fillStyle = wall; x.fillRect(44, 26, 4, 74); x.fillStyle = slab; x.fillRect(0, 112, 128, 6);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = ren ? ren.capabilities.getMaxAnisotropy() : 1; return t;
}
const texHome = facade('#ffffff', '#8fa3b8', '#d2d6da');
const matHome = new THREE.MeshLambertMaterial({ map: texHome, vertexColors: true }), matPlain = new THREE.MeshLambertMaterial({ vertexColors: true });

{ // khu dân cư xung quanh, biệt thự, công trình công cộng
  const g = new Geo(), H = new Geo(), a = col('#d6d1c6'), b = col('#e0dcd2'); D.quanh.forEach(([h, f], i) => (h > 40 ? H : g).prism(f, 0, h, i % 3 ? a : b, col('#e8e4db'))); add(g.done(), matPlain, true); add(H.done(), matHome, true);
  const v = new Geo(), w = col('#faf4e6'), r = col('#b06d50'); D.bietthu.forEach(q => { v.prism(q, 0, 8.5, w); v.hip(q, 8.5, 4, r); }); add(v.done(), matPlain, true);
  const p = new Geo(); p.prism(D.toa.vinmec.f, 0, 28, col('#d3e6e3'), col('#eef4f2')); p.prism(D.toa.vinschool.f, 0, 19, col('#efd9b8'), col('#f8f0e0')); p.prism(D.toa.ga.f, 9, 20, col('#dfe3e8'), col('#c5d3df')); add(p.done(), matHome, true);
  const m = new Geo(), k = col('#c9cdd2'); // metro trên cao
  D.ray.forEach(l => l.slice(1).forEach((q, i) => { const o = l[i], L = Math.hypot(q[0] - o[0], q[1] - o[1]); if (L < .1) return; const nx = -(q[1] - o[1]) / L * 2.6, ny = (q[0] - o[0]) / L * 2.6; m.prism([[o[0] - nx, o[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [o[0] + nx, o[1] + ny]], 10, 12, k); })); add(m.done(), matPlain, true);
}
{ // cây
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), D.cay.length), M = new THREE.Matrix4(), K = ['#6d9a5b', '#7fab66', '#5c8a55', '#93b56d'].map(col);
  D.cay.forEach(([x, y, s], i) => { M.makeScale(2.7 * s, 3.6 * s, 2.7 * s).setPosition(x, 4.2 * s, -y); m.setMatrixAt(i, M); m.setColorAt(i, K[i % 4]); }); m.castShadow = m.receiveShadow = true; scene.add(m);
}
// Landmark 81: lưới 6x6 ống vuông 8,75 m, hàng đầu ở phía bắc. Số tới 81 là tầng mà ống dừng (theo mặt bằng từng tầng 6 đến 45),
// số lớn hơn là cao độ mét ước theo ảnh chụp, 0 là không có ống
const DE = 28, ONG = 8.75, caoTang = f => DE + (f - 6) * 4.73, L81 = [
  [0, 27, 300, 300, 18, 11],
  [44, 392, 392, 392, 31, 22],
  [293, 378, 392, 392, 392, 288],
  [293, 378, 392, 392, 392, 288],
  [22, 42, 378, 378, 378, 45],
  [0, 0, 285, 285, 42, 15]];
const texTube = (() => { // kính xanh thép, nẹp đứng sáng, vạch sàn mảnh
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#86a0b8'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#6d8aa6'; x.fillRect(0, 34, 128, 56); x.fillStyle = '#c9d6e1'; x.fillRect(0, 116, 128, 12); x.fillStyle = '#a9bccd'; x.fillRect(62, 0, 5, 128); x.fillStyle = '#f3f6f8'; x.fillRect(0, 0, 16, 128); x.fillRect(118, 0, 10, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = ren ? ren.capabilities.getMaxAnisotropy() : 1; return t;
})(), texSpire = (() => { // giàn thép đỉnh tháp
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#eef3f7'; x.lineWidth = 9; x.strokeRect(0, 0, 64, 64); x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.moveTo(64, 0); x.lineTo(0, 64); x.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return t;
})(), texMall = (() => { // mặt dựng kính lớn
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#9fc0d6'; x.fillRect(6, 0, 122, 104); x.fillStyle = '#c4dae8'; x.fillRect(6, 0, 122, 40);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, .62); t.encoding = THREE.sRGBEncoding; t.anisotropy = ren ? ren.capabilities.getMaxAnisotropy() : 1; return t;
})();
const matTube = new THREE.MeshLambertMaterial({ map: texTube, vertexColors: true }), matSpire = new THREE.MeshLambertMaterial({ map: texSpire, vertexColors: true, transparent: true }), matMall = new THREE.MeshLambertMaterial({ map: texMall, vertexColors: true });
const topOf = k => k === 'l81' ? 461 : k === 'tm' ? DE : BASE + T[k].tang * FL;
const mix = (a, b, t) => col(a).lerp(col(b), t), meshes = {}, inset = (f, c, s) => f.map(p => [c[0] + (p[0] - c[0]) * s, c[1] + (p[1] - c[1]) * s]);
for (const k in T) {
  const g = new THREE.Group(); g.userData.k = k; scene.add(g); meshes[k] = g;
  const part = (geo, m) => { const o = new THREE.Mesh(geo.done(), m); o.castShadow = o.receiveShadow = true; o.userData.k = k; g.add(o); return o; };
  const z = ZONES[T[k].z].mau, t = D.toa[k];
  if (k === 'tm') { // khối đế trung tâm thương mại
    const G = new Geo(); G.prism(t.f, 0, DE - 1.6, mix('#ffffff', z, .18), mix('#ffffff', z, .55)); part(G, matMall);
    part(new Geo().prism(inset(t.f, C.tm, 1.012), DE - 4.2, DE - 1.2, col(z), mix('#ffffff', z, .5)), matPlain);
  } else if (k === 'l81') {
    const [o, a, , b] = t.t150, unit = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, u = unit(o, a), r = unit(o, b), m = cen(t.t300);
    const P = (x, y) => [m[0] + r[0] * x + u[0] * y, m[1] + r[1] * x + u[1] * y], G = new Geo(), B = new Geo(), xanh = col('#a3bf86'), mai = col('#dfe6ec'), toi = col('#4d5d6e');
    const tube = (i, j, d) => { const x0 = (j - 3) * ONG - d, x1 = (j - 2) * ONG + d, y0 = (2 - i) * ONG - d, y1 = (3 - i) * ONG + d, e = 1.3; return [P(x0 + e, y0), P(x1 - e, y0), P(x1, y0 + e), P(x1, y1 - e), P(x1 - e, y1), P(x0 + e, y1), P(x0, y1 - e), P(x0, y0 + e)]; };
    L81.forEach((row, i) => row.forEach((v, j) => { if (!v) return; const h = v <= 81 ? caoTang(v) : v;
      G.prism(tube(i, j, -.12), DE - 1, h, mix('#ffffff', '#dbe5ee', (i + j) % 2), v <= 81 ? xanh : mai);
      B.prism(tube(i, j, .06), DE - 1, DE + 4, toi); if (v > 81 && v < 310) B.prism(tube(i, j, .06), 274, 279, toi); if (v > 310) B.prism(tube(i, j, .06), h - 9, h - 6, toi); }));
    part(G, matTube); B.prism([P(-7, -7), P(7, -7), P(7, 7), P(-7, 7)], 391, 397, col('#cfd6dc')); B.prism(inset(t.t461, C.l81, .5), 396, 453, col('#aebccb')); part(B, matPlain);
    part(new Geo().prism(t.t461, 396, 455, col('#ffffff')), matSpire);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.35, .7, 8, 8), mat('#dfe6ec')); sp.position.copy(V(...C.l81, 457)); sp.userData.k = k; g.add(sp);
  } else {
    const top = topOf(k), c = C[k], w = mix('#ffffff', z, .34);
    const o = part(new Geo().prism(t.f, 0, top, w, mix('#ffffff', z, .6)), matHome); g.userData.zone = o;
    const cr = k === 'lp' ? t.cells.filter(q => ['17', '18', '19'].includes(q.n)).map(q => q.q) : [inset(t.f, c, .5)];
    const G = new Geo(); cr.forEach(f => G.prism(f, top, top + 6, col('#f4f3ef'))); part(G, matPlain);
  }
}
const ghost = new Map([matHome, matTube, matSpire, matMall, matPlain].map(m => { const g = m.clone(); g.transparent = true; g.opacity = .24; return [m, g]; }));
function dim() { for (const k in meshes) meshes[k].traverse(o => { if (!o.isMesh || !ghost.has(o.userData.m ||= o.material)) return; o.material = S.k && S.k !== k && !(S.k === 'l81' && k === 'tm') && !S.view ? ghost.get(o.userData.m) : o.userData.m; }); draw(); }
let pnMeshes = {};
function paint() {
  for (const k in pnMeshes) { meshes[k].remove(pnMeshes[k]); pnMeshes[k].geometry.dispose(); } pnMeshes = {};
  const on = S.paint !== 'zone', only = +S.paint || 0;
  for (const k in T) { const z = meshes[k].userData.zone; if (!z) continue; z.visible = !on; if (!on) continue;
    const G = new Geo(), top = topOf(k); G.prism(D.toa[k].f.slice(), 0, k === 'lp' ? top - .6 : 1, col('#f2f1ed'));
    D.toa[k].cells.forEach(c => { const hit = !only || c.b === only, m = hit ? col(PN[c.b]) : col('#f2f1ed'); G.prism(c.q, 0, top, hit ? mix('#ffffff', PN[c.b], .85) : m, m); });
    const o = new THREE.Mesh(G.done(), matHome); o.castShadow = o.receiveShadow = true; o.userData.k = k; meshes[k].add(o); pnMeshes[k] = o; }
  document.querySelectorAll('#paint .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.paint)); dim(); shade();
}

// ---------- đánh dấu tòa, căn
const mark = new THREE.Group(); scene.add(mark);
const matGold = new THREE.MeshBasicMaterial({ color: col('#e8a21c') }), matSee = new THREE.MeshBasicMaterial({ color: col('#e8a21c'), transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false });
const unitOf = () => S.k && S.u && D.toa[S.k].cells?.find(c => c.n === S.u);
const yOf = f => BASE + (f - 1) * FL;
function marks() {
  mark.children.slice().forEach(o => { o.geometry.dispose(); mark.remove(o); }); dim(); if (!S.k) return;
  const f = D.toa[S.k].f, c = C[S.k], out = f.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (p[0] - c[0]) / l * 7, p[1] + (p[1] - c[1]) / l * 7]; });
  const v2 = r => r.map(p => new THREE.Vector2(...p)), s = new THREE.Shape(v2(out)); s.holes = [new THREE.Path(v2(f.map((p, i) => [p[0] + (out[i][0] - p[0]) * .45, p[1] + (out[i][1] - p[1]) * .45])))];
  const r = new THREE.ShapeGeometry(s); r.rotateX(-Math.PI / 2); r.translate(0, 1.8, 0); mark.add(new THREE.Mesh(r, matGold));
  const u = unitOf(); if (!u) return;
  const y = yOf(S.floor), m = cen(u.q); mark.add(new THREE.Mesh(new Geo().prism(inset(u.q, m, 1.12), y - 1.5, y + FL + 1.5, col('#fff')).done(), matGold));
  const [dx, dy] = u.d, e = edge(u), g = new THREE.BufferGeometry(), R = 190, a = [], N = 14; // quạt tầm nhìn 100 độ
  const at = t => { const w = (t - .5) * 1.75, x = dx * Math.cos(w) - dy * Math.sin(w), z = dx * Math.sin(w) + dy * Math.cos(w); return [e[0] + x * R, y + 2, -(e[1] + z * R)]; };
  for (let i = 0; i < N; i++) a.push(e[0], y + 2, -e[1], ...at(i / N), ...at((i + 1) / N)); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); const see = new THREE.Mesh(g, matSee); see.renderOrder = 5; mark.add(see);
}
function edge(u) { const m = cen(u.q), r = Math.max(...u.q.map(p => (p[0] - m[0]) * u.d[0] + (p[1] - m[1]) * u.d[1])); return [m[0] + u.d[0] * r, m[1] + u.d[1] * r]; }

// ---------- nắng
function solar(h, day) {
  const r = Math.PI / 180, B = 2 * Math.PI * (day - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const w = (h + (eot + 4 * (106.72 - 105)) / 60 - 12) * 15 * r, d = 23.45 * r * Math.sin(2 * Math.PI * (284 + day) / 365), p = 10.7945 * r;
  return { up: Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(w), e: -Math.cos(d) * Math.sin(w), n: Math.cos(p) * Math.sin(d) - Math.sin(p) * Math.cos(d) * Math.cos(w) };
}
const hh = h => Math.floor(h) + ':' + String(Math.round(h % 1 * 60)).padStart(2, '0');
function shade() {
  const s = solar(S.hour, S.season), up = Math.max(s.up, .06), lo = 1 - Math.min(1, up / .5);
  sun.target.position.copy(V(120, -70)); sun.position.copy(sun.target.position).add(new THREE.Vector3(s.e, up, -s.n).normalize().multiplyScalar(1500));
  sun.color.copy(mix('#fff8ea', '#ffc182', lo)); sun.intensity = .7 - .15 * lo; hemi.intensity = .55 - .04 * lo;
  $('hourOut').textContent = hh(S.hour); if (ren) ren.shadowMap.needsUpdate = true; draw();
}
function sunHours(d) { const o = []; for (let h = 6; h <= 18; h += .25) { const s = solar(h, S.season); if (s.up > .05 && s.e * d[0] + s.n * d[1] > .08) o.push(h); } return o; }
const DIR = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'], dirName = d => DIR[(Math.round(Math.atan2(d[0], d[1]) / (Math.PI / 4)) + 8) % 8];

// ---------- máy quay
let ctl, fly = null, dirty = true;
const draw = () => { dirty = true; };
function go(pos, tgt, ms = 1100) {
  if (!ctl) return; if (calm) ms = 0;
  fly = { a: cam.position.clone(), b: pos, c: ctl.target.clone(), d: tgt, t0: performance.now(), ms }; draw();
}
const fit = () => Math.max(1, 1.25 / cam.aspect);
const CAMS = { all: () => { const c = V(120, -60, 125); return [c.clone().add(new THREE.Vector3(700, 560, 860).multiplyScalar(fit())), c]; }, river: () => { const c = V(60, -90, 95); return [c.clone().add(new THREE.Vector3(1010, 190, 330).multiplyScalar(fit())), c]; }, top: () => { const doc = cam.aspect < 1, h = 1520 * fit() * (doc ? .82 : 1), c = V(125, -75 - (doc ? .1 * 2 * h * Math.tan(cam.fov * Math.PI / 360) : 0)); return [c.clone().add(new THREE.Vector3(0, h, 1)), c]; } };
const camTo = c => { leave(false); go(...CAMS[c]()); };
function focus() {
  const u = unitOf(), c = C[S.k], h = topOf(S.k), t = V(...c, u ? yOf(S.floor) * .8 : h * .45);
  const d = u ? new THREE.Vector3(u.d[0], .42, -u.d[1]) : new THREE.Vector3(.72, .52, .62);
  if (u) d.applyAxisAngle(new THREE.Vector3(0, 1, 0), .55); go(t.clone().add(d.normalize().multiplyScalar((S.k === 'l81' ? 1050 : 560) * Math.sqrt(fit()))), t);
}
function lookOut() {
  const u = unitOf(); if (!u || !ctl) return; S.view = true; fly = null; dim(); const e = edge(u), y = yOf(S.floor) + 1.6;
  cam.fov = 62; cam.near = .8; cam.updateProjectionMatrix(); cam.position.copy(V(e[0] + u.d[0] * 1.5, e[1] + u.d[1] * 1.5, y)); ctl.target.copy(cam.position).add(new THREE.Vector3(u.d[0], -.16, -u.d[1]));
  Object.assign(ctl, { enableZoom: false, enablePan: false, rotateSpeed: -.35, minDistance: 0, maxPolarAngle: Math.PI * .75 }); ctl.update();
  $('view').hidden = false; $('bar').hidden = $('labels').hidden = true; mark.visible = false; $('viewText').innerHTML = `<b>${nameOf(S.k)}, căn ${S.u}, tầng ${S.floor}</b> nhìn hướng ${dirName(u.d)}. Kéo để nhìn quanh.`; draw();
}
function leave(back = true) {
  if (!S.view) return; S.view = false; cam.fov = 36; cam.near = 5; cam.updateProjectionMatrix(); Object.assign(ctl, { enableZoom: true, enablePan: true, rotateSpeed: .8, minDistance: 90, maxPolarAngle: 1.5 });
  $('view').hidden = true; $('bar').hidden = $('labels').hidden = false; mark.visible = true; dim(); if (back) focus();
}

// ---------- nhãn
const labels = [];
function label(html, pos, pr, k, cls) { const e = document.createElement(k ? 'button' : 'span'); e.innerHTML = html; if (cls) e.className = cls; if (k) { e.type = 'button'; e.dataset.k = k; e.onclick = () => pick(k); } $('labels').append(e); labels.push({ e, pos, pr, k }); }
for (const k in T) label(`<i style="background:${ZONES[T[k].z].mau}"></i><span class="dai">${nameOf(k)}</span><span class="ngan">${k === 'tm' ? 'TTTM' : k.toUpperCase()}</span>`, k === 'tm' ? V(64, 12, DE + 8) : V(...C[k], topOf(k) + (k === 'l81' ? 6 : 14)), k === 'l81' ? 9 : k === 'lp' || k === 'tm' ? 8 : 6, k);
[['Vinmec', ...C.vinmec, 34], ['Vinschool', ...C.vinschool, 26], ['Ga metro Tân Cảng', ...C.ga, 30], ['Công viên ven sông', 337, -108, 6], ['Bến du thuyền', 440, 40, 6], ['Khu biệt thự The Villas', 285, 160, 18], ['Đường Nguyễn Hữu Cảnh', -365, -150, 6]].forEach(a => label(a[0], V(a[1], a[2], a[3]), 3));
label('Sông Sài Gòn', V(560, -330, 3), 4, null, 'nuoc');
const v3 = new THREE.Vector3(), eye = new THREE.Raycaster();
let wasCao = false;
function place() {
  const W = box.clientWidth, H = box.clientHeight, used = [], bar = $('bar').getBoundingClientRect(), y0 = box.getBoundingClientRect().top;
  const ls = labels.map(l => { v3.copy(l.pos).project(cam); return { l, x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H, z: v3.z, p: l.pr + (l.k && l.k === S.k ? 100 : 0) - v3.z * .5 }; }).sort((a, b) => b.p - a.p);
  const solid = Object.values(meshes);
  // nhìn từ trên xuống: nhãn thu nhỏ còn mã tòa, đặt ngay giữa mái
  const cao = cam.position.y - ctl.target.y > .85 * cam.position.distanceTo(ctl.target), g = cao ? 0 : 4;
  if ($('labels').classList.toggle('cao', cao) !== wasCao) { wasCao = cao; labels.forEach(l => { l.w = l.h = 0; }); }
  for (const { l, x, y, z } of ls) {
    if (!l.w) { l.e.classList.remove('gon'); l.w = l.e.offsetWidth; l.h = l.e.offsetHeight; if (l.k) { l.e.classList.add('gon'); l.w2 = l.e.offsetWidth; } }
    const at = w => { const b = cao && l.k ? y + l.h / 2 : y, r = [x - w / 2, b - l.h, x + w / 2, b]; return z < 1 && r[0] > 2 && r[2] < W - 2 && r[1] > 2 && r[3] < bar.top - y0 - 2 && !(r[2] > W - 74 && r[1] < 74) && !used.some(u => r[0] < u[2] + g && r[2] > u[0] - g && r[1] < u[3] + g && r[3] > u[1] - g) && r; };
    let r = at(l.w); const mini = !r && l.k; if (mini) r = at(l.w2);
    if (r && !l.k) { const v = l.pos.clone().sub(cam.position), n = v.length(); eye.set(cam.position, v.divideScalar(n)); eye.far = n; if (eye.intersectObjects(solid, true).length) r = null; }
    l.e.classList.toggle('gon', !!mini); l.e.style.visibility = r ? '' : 'hidden'; if (r) { used.push(r); l.e.style.transform = `translate(${r[0].toFixed(1)}px,${r[1].toFixed(1)}px)`; }
  }
  const d = ctl.target.clone().sub(cam.position); $('needle').setAttribute('transform', `rotate(${(-Math.atan2(d.x, -d.z) * 180 / Math.PI).toFixed(1)} 26 26)`);
}

// ---------- bảng thông tin
const chip = (t, a, c) => `<button type="button" class="chip" ${a}>${c ? `<i style="background:${c}"></i>` : ''}${t}</button>`;
$('paint').innerHTML = chip('Phân khu', 'data-p="zone"') + chip('Mọi loại căn', 'data-p="all"') + [1, 2, 3, 4].map(n => chip(n + ' PN', `data-p="${n}"`, PN[n])).join('');
$('zones').innerHTML = Object.entries(ZONES).map(([z, o]) => `<div class="zone"><button type="button" data-k0="${o.toa[0]}" data-z="${z}"><i style="background:${o.mau}"></i>${o.ten}</button>${o.toa.length > 1 ? `<div class="row">${o.toa.map(k => chip(k.toUpperCase(), `data-k="${k}" aria-label="${nameOf(k)}"`)).join('')}</div>` : ''}</div>`).join('');
$('key').innerHTML = [1, 2, 3, 4].map(n => `<span><i style="background:${PN[n]}"></i>${n} PN</span>`).join('');
const near = (c, poly) => { let m = 1e9; for (const q of poly) for (const r of q) r.forEach((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(c[0] - a[0] - t * dx, c[1] - a[1] - t * dy)); }); return m; };
function info() {
  const k = S.k; $('home').hidden = !!k; $('tower').hidden = !k; document.querySelectorAll('#labels button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); if (!k) return;
  const t = T[k], cells = D.toa[k].cells; $('tName').textContent = nameOf(k);
  $('tNums').innerHTML = [[t.tang, 'tầng'], cells && [cells.length, 'căn mỗi tầng'], t.can && [t.can, 'căn cả tòa'], !t.can && t.thang && [t.thang, 'thang máy'], t.san && [t.san, 'm² sàn'], k === 'l81' && ['461 m', 'chiều cao']].filter(Boolean).map(a => `<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join('');
  $('planBox').hidden = !cells; if (cells) plan(); unitBox();
  const d = [['Bờ sông', near(C[k], D.song)], ['Vincom', k === 'l81' ? 0 : Math.hypot(C[k][0] - C.tm[0], C[k][1] - C.tm[1])], ['Vinmec', Math.hypot(C[k][0] - C.vinmec[0], C[k][1] - C.vinmec[1])], ['Vinschool', Math.hypot(C[k][0] - C.vinschool[0], C[k][1] - C.vinschool[1])], ['Ga Tân Cảng', Math.hypot(C[k][0] - C.ga[0], C[k][1] - C.ga[1])]].filter(a => a[1] > 1);
  $('dist').innerHTML = d.map(a => `<span>${a[0]}</span><u style="width:${(a[1] / 10).toFixed(0)}%"></u><b>${Math.round(a[1] / 10) * 10} m</b>`).join('');
}
function plan() { // xoay trục dài nằm ngang, bắc chỉ bằng mũi tên
  const t = D.toa[S.k], f = t.f; let L = 0, a = 0; f.forEach((p, i) => { const q = f[(i + 1) % f.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > L) { L = l; a = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
  if (Math.cos(a) < 0) a += Math.PI; const r = p => [p[0] * Math.cos(a) + p[1] * Math.sin(a), p[0] * Math.sin(a) - p[1] * Math.cos(a)];
  const P = f.map(r), xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, n = r([0, 1]), nx = x0 + w + 9, ny = y0 + h / 2;
  const s = p => p.map(q => q.map(v => v.toFixed(1)).join()).join(' ');
  $('plan').innerHTML = `<svg viewBox="${x0 - 1} ${y0 - 1} ${w + 18} ${h + 2}" role="group" aria-label="Mặt bằng tầng điển hình ${nameOf(S.k)}"><polygon points="${s(P)}" fill="#e6e9ee"/>` + t.cells.map(c => { const q = c.q.map(r), m = cen(q), on = c.n === S.u; return `<g role="button" tabindex="0" data-u="${c.n}" aria-label="Căn ${c.n}, ${c.b} phòng ngủ" aria-pressed="${on}"><polygon points="${s(q)}" fill="${on ? '#002349' : PN[c.b]}" stroke="#14243a" stroke-width=".35"/><text x="${m[0]}" y="${m[1] + 1.3}" font-size="${c.n.length > 2 ? 3.3 : 4}" ${on ? 'style="fill:#fff"' : ''}>${c.n}</text></g>`; }).join('') +
    `<g transform="translate(${nx} ${ny}) rotate(${Math.atan2(n[0], -n[1]) * 180 / Math.PI})" style="pointer-events:none"><path d="M0-6L2.6 4 0 2.4-2.6 4z" fill="#b5442f"/></g><text x="${nx}" y="${ny + 12}" font-size="4">Bắc</text></svg>`;
}
function unitBox() {
  const u = unitOf(), b = $('unit'); b.hidden = false; if (!D.toa[S.k].cells) { b.hidden = true; return; }
  if (!u) { b.innerHTML = '<p>Chạm vào một căn trên mặt bằng để thấy vị trí, hướng nhìn và giờ có nắng.</p>'; return; }
  const h = sunHours(u.d);
  b.innerHTML = `<h3>Căn ${u.n}, ${u.b} phòng ngủ</h3><p>Mặt thoáng chính quay hướng <b>${dirName(u.d)}</b>. <span id="sunText"></span></p><label for="floor"><span>Tầng</span><b id="floorOut">${S.floor}</b></label><input id="floor" type="range" min="2" max="${T[S.k].tang}" value="${S.floor}"><button type="button" class="btn" id="look">Nhìn ra từ căn này</button>`;
  sunText(); $('floor').oninput = e => { S.floor = +e.target.value; $('floorOut').textContent = S.floor; marks(); draw(); }; $('floor').onchange = () => S.view ? lookOut() : focus(); $('look').onclick = lookOut;
}
function sunText() { const e = $('sunText'), u = unitOf(); if (!e || !u) return; const h = sunHours(u.d), m = $('season').selectedOptions[0].textContent.toLowerCase(); e.textContent = h.length ? `Vào ${m}, nắng có thể chiếu mặt này khoảng ${hh(h[0])} đến ${hh(h[h.length - 1])}.` : `Vào ${m}, mặt này gần như không có nắng trực tiếp.`; }
function pick(k, u = null, move = true) {
  leave(false); S.k = k; S.u = u; if (k && D.toa[k].cells) S.floor = Math.min(S.floor, T[k].tang); info(); marks(); $('side').scrollTop = 0; if (k && move) focus();
  try { history.replaceState(null, '', k ? '#' + k : location.pathname + location.search); } catch (e) {} draw();
}
function pickUnit(n) { S.u = S.u === n ? null : n; const v = S.view; leave(false); plan(); unitBox(); marks(); if (v && S.u) lookOut(); else focus(); $('plan').querySelector(`[data-u="${n}"]`)?.focus({ preventScroll: true }); }
$('zones').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) return pick(b.dataset.k); const z = ZONES[b.dataset.z]; if (z.toa.length < 2) return pick(z.toa[0]); const m = z.toa.reduce((s, k) => [s[0] + C[k][0] / z.toa.length, s[1] + C[k][1] / z.toa.length], [0, 0]), t = V(...m, 70); go(t.clone().add(new THREE.Vector3(430, 430, 400).multiplyScalar(fit())), t); };
$('paint').onclick = e => { const b = e.target.closest('button'); if (b) { S.paint = b.dataset.p; paint(); } };
$('plan').onclick = e => { const g = e.target.closest('[data-u]'); if (g) pickUnit(g.dataset.u); };
$('plan').onkeydown = e => { const g = e.target.closest('[data-u]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickUnit(g.dataset.u); } };
$('back').onclick = () => { pick(null); camTo('all'); };
$('cams').onclick = e => { const b = e.target.closest('button'); if (b) camTo(b.dataset.c); };
$('viewOut').onclick = () => leave();
addEventListener('keydown', e => { if (e.key === 'Escape') S.view ? leave() : S.k && $('back').click(); });
$('hour').oninput = e => { S.hour = +e.target.value; shade(); }; $('season').onchange = e => { S.season = +e.target.value; shade(); sunText(); };
$('north').onclick = () => { if (S.view) return; const d = cam.position.clone().sub(ctl.target), r = Math.hypot(d.x, d.z); go(ctl.target.clone().add(new THREE.Vector3(0, d.y, Math.max(r, 1))), ctl.target.clone(), 600); };
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (T[k] && k !== S.k) pick(k); });

// ---------- chạy
function size() { const w = box.clientWidth, h = box.clientHeight; cam.aspect = w / h; cam.updateProjectionMatrix(); ren.setSize(w, h); labels.forEach(l => { l.w = l.h = 0; }); draw(); }
function start(saved) {
  Object.assign(S, Object.fromEntries(Object.entries(saved || {}).filter(([k]) => k in S))); S.view = false; if (!T[S.k]) S.k = null;
  const h = location.hash.slice(1); if (T[h] && h !== S.k) { S.k = h; S.u = null; }
  $('hour').value = S.hour; $('season').value = S.season; info();
  if (!ren) return;
  ren.outputEncoding = THREE.sRGBEncoding; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; box.prepend(ren.domElement);
  ctl = new THREE.OrbitControls(cam, ren.domElement); Object.assign(ctl, { enableDamping: !calm, dampingFactor: .09, rotateSpeed: .8, minDistance: 90, maxDistance: 3200, maxPolarAngle: 1.5, screenSpacePanning: false }); ctl.addEventListener('change', draw); ctl.addEventListener('start', () => { fly = null; });
  size(); const [p, t] = CAMS.all(); cam.position.copy(p); ctl.target.copy(t); ctl.update(); paint(); marks(); if (S.k) focus();
  const ro = new ResizeObserver(size); ro.observe(box);
  let down = null; const ray = new THREE.Raycaster(); ren.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  ren.domElement.addEventListener('pointerup', e => { if (!down || S.view || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const r = box.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const hit = ray.intersectObjects(Object.values(meshes), true).find(o => o.object.visible); if (hit) pick(hit.object.userData.k); });
  const tick = now => {
    requestAnimationFrame(tick);
    if (fly) { const q = fly.ms ? Math.min(1, (now - fly.t0) / fly.ms) : 1, s = q * q * (3 - 2 * q); cam.position.lerpVectors(fly.a, fly.b, Math.max(0, s)); ctl.target.lerpVectors(fly.c, fly.d, Math.max(0, s)); if (q >= 1) fly = null; dirty = true; }
    ctl.update(); if (!dirty) return; dirty = false; ren.render(scene, cam); if (!S.view) place();
  };
  requestAnimationFrame(tick); $('load').hidden = true; document.fonts?.ready.then(() => { labels.forEach(l => { l.w = l.h = 0; }); draw(); });
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ ...S }));
hot?.ready ? hot.ready(start) : start(hot?.data);
window.__vcp = { go, V, S, pick, pickUnit, lookOut, leave, camTo };
}
