// Masks and helmets: clean shells sculpted over a smoothed copy of the wearer's head, with lenses, backing and fittings as real parts.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), { abs, max, min, sin, cos, hypot, PI, floor, round } = Math, cl = T.MathUtils.clamp, mix = T.MathUtils.lerp;
const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), smax = (a, b, k) => { const h = cl(.5 + .5 * (a - b) / k, 0, 1); return mix(b, a, h) + k * h * (1 - h) };
const W = 176, H = 132, N = W * (H + 1), C0 = V(0, 1.70, 0), TH = i => { const s = i / W * 2 - 1; return PI * s * (.5 + .5 * s * s) }, PH = j => .02 + j / H * 2.62;

const blur = (r, n) => { for (let k = 0; k < n; k++) { const o = new Float32Array(N); for (let j = 0; j <= H; j++) for (let i = 0; i < W; i++) { const a = (i + 1) % W, b = (i + W - 1) % W, u = max(0, j - 1), d = min(H, j + 1); o[i + j * W] = (r[i + j * W] * 2 + r[a + j * W] + r[b + j * W] + r[i + u * W] + r[i + d * W]) / 6 } r = o } return r };
const grow = (r, n) => { for (let k = 0; k < n; k++) { const o = r.slice(); for (let j = 0; j <= H; j++) for (let i = 0; i < W; i++) o[i + j * W] = max(r[i + j * W], r[(i + 1) % W + j * W], r[(i + W - 1) % W + j * W], r[i + max(0, j - 1) * W], r[i + min(H, j + 1) * W]); r = o } return r };

// how far the head reaches in every direction
function headMap(geo) {
  const P = geo.attributes.position, ix = geo.index.array, inv = new Float32Array(721), p = [V(), V(), V()], q = V(); let r = new Float32Array(N);
  for (let k = 0; k <= 720; k++) { const th = (k / 720 * 2 - 1) * PI; let a = 0, b = W; for (let n = 0; n < 18; n++) { const m = (a + b) / 2; TH(m) < th ? a = m : b = m } inv[k] = (a + b) / 2 }
  for (let t = 0; t < ix.length; t += 3) { for (let e = 0; e < 3; e++) p[e].fromBufferAttribute(P, ix[t + e]); const M = 7; for (let a = 0; a <= M; a++) for (let b = 0; b <= M - a; b++) { q.set(0, 0, 0).addScaledVector(p[0], a / M).addScaledVector(p[1], b / M).addScaledVector(p[2], 1 - (a + b) / M).sub(C0); const l = q.length(), j = round((Math.acos(cl(q.y / l, -1, 1)) - .02) / 2.62 * H), i = round(inv[round((Math.atan2(q.x, q.z) / PI + 1) * 360)]) % W; if (j >= 0 && j <= H) r[i + j * W] = max(r[i + j * W], l) } }
  for (let n = 0; n < 60; n++) { let c = 0; const o = r.slice(); for (let j = 0; j <= H; j++) for (let i = 0; i < W; i++) if (!r[i + j * W]) { let s = 0, k = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const J = j + b; if (J < 0 || J > H) continue; const v = r[(i + a + W) % W + J * W]; if (v) { s += v; k++ } } if (k) o[i + j * W] = s / k; c++ } r = o; if (!c) break }
  return r;
}

// one surface over the head, cut where f drops below nothing, with a rim of real thickness
function surf(R, f, part, d) {
  const P = new Float32Array(N * 3), F = new Float32Array(N), p = V(), u = V();
  for (let j = 0; j <= H; j++) for (let i = 0; i < W; i++) { const n = i + j * W, th = TH(i), s = sin(PH(j)); u.set(s * sin(th), cos(PH(j)), s * cos(th)); p.copy(u).multiplyScalar(R[n]).add(C0); p.toArray(P, n * 3); F[n] = f(p, abs(th)) }
  const O = [], I = [], vm = new Map(), cm = new Map(), rim = [];
  const vert = i => { let j = vm.get(i); if (j === undefined) { vm.set(i, j = O.length / 3); O.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) } return j }, edge = (a, b) => { const q = a < b ? a * 1e5 + b : b * 1e5 + a; let j = cm.get(q); if (j === undefined) { const t = cl(F[a] / (F[a] - F[b]), .02, .98); cm.set(q, j = O.length / 3); for (let e = 0; e < 3; e++) O.push(mix(P[a * 3 + e], P[b * 3 + e], t)) } return j };
  const tri = (a, b, c) => { const q = [a, b, c], s = q.map(v => F[v] >= 0), m = s[0] + s[1] + s[2]; if (!m) return; if (m == 3) { I.push(vert(a), vert(b), vert(c)); return } const k = m == 1 ? s.indexOf(true) : s.indexOf(false), A = q[k], B = q[(k + 1) % 3], C = q[(k + 2) % 3], e1 = edge(A, B), e2 = edge(A, C); if (m == 1) { I.push(vert(A), e1, e2); rim.push(e1, e2) } else { I.push(e1, vert(B), vert(C), e1, vert(C), e2); rim.push(e2, e1) } };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = i + j * W, b = (i + 1) % W + j * W, c = a + W, e = b + W; tri(a, c, b); tri(b, c, e) }
  if (F[0] >= 0) { const c = O.length / 3; let y = 0; for (let i = 0; i < W; i++) y += P[i * 3 + 1] / W; O.push(0, y + .0003, 0); for (let i = 0; i < W; i++) I.push(vert(i), vert((i + 1) % W), c) }
  if (d) for (let n = 0; n < rim.length; n += 2) { const at = i => [O[i * 3], O[i * 3 + 1], O[i * 3 + 2]], a = at(rim[n]), b = at(rim[n + 1]), inn = v => { const l = hypot(v[0], v[1] - C0.y, v[2]), q = 1 - d / l; return [v[0] * q, C0.y + (v[1] - C0.y) * q, v[2] * q] }, o = O.length / 3; O.push(...a, ...b, ...inn(a), ...inn(b)); I.push(o + 1, o, o + 2, o + 1, o + 2, o + 3) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(O, 3)); g.setIndex(I); g.computeVertexNormals(); return tag(g, part);
}
const tag = (g, k) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); g.setAttribute('part', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g };

// eye openings, seen from the front: positive inside
const EX = .0312, EY = 1.6965, almond = (p, w, h, tilt = .16) => { const x = (abs(p.x) - EX) / w, y = (p.y - EY - tilt * (abs(p.x) - EX)) / h; return p.z > 0 ? (1 - Math.pow(abs(x), 2.2) - abs(y) * (1 + .25 * x)) * h : -1 }, slot = (p, w, h, tilt) => p.z > 0 ? min(w - abs(abs(p.x) - .0325), h - abs(p.y - EY - tilt * (abs(p.x) - .0325))) : -1;
const strap = (p, a) => a > 1.0 ? .0058 - abs(p.y - 1.716) : -1;

// t gap to the skin, b how far his own features are smoothed away, d edge thickness, o sculpted height, f what is kept
// stretch masks stop at the jaw: from there down the neck itself wears the cloth. NC is that line, lower under the chin than at the nape
const NC = z => 1.602 - .030 * ss(-.03, .06, z);
const M = {
  domino: { t: .0062, b: 9, d: .0045, k: .003, o: p => .0022 * bump(p.y, 1.7165 + .12 * abs(p.x), .006),
    f: p => { const x = abs(p.x); return p.z < 0 ? -1 : min(1.7150 + .15 * max(0, x - .02) - .007 * bump(x, 0, .012) - p.y, p.y - (1.6795 + .0065 * bump(x, 0, .015) + .75 * max(0, x - .054)), .0905 - x, -almond(p, .0178, .0082)) }, lens: p => almond(p, .0205, .0105) },
  // after Doctor Doom: a flat riveted steel face, heavy straight brow, square eye slots, barred mouth
  plate: { t: .0125, b: 60, d: .010, k: .008,
    o: p => { const x = abs(p.x), y = p.y, bl = 1.7075 + .07 * x; return .0085 * ss(bl - .0012, bl + .0012, y) * (1 - ss(bl + .010, bl + .034, y)) * (1 - ss(.060, .084, x)) + .0130 * (1 - ss(.0045, .0125, x)) * ss(1.7120, 1.664, y) * ss(1.6480, 1.6510, y) + .0030 * ss(0, .0014, x - (.0165 + .55 * max(0, 1.684 - y) * .35)) * ss(1.6850, 1.6835, y) * ss(1.5975, 1.5990, y) * (1 - ss(.064, .072, x)) + .0050 * (1 - ss(.0350, .0362, x)) * ss(1.6000, 1.6012, y) * (1 - ss(1.6390, 1.6402, y)) },
    f: (p, a) => { const x = abs(p.x), bars = min(min(.0285 - x, .0125 - abs(p.y - 1.6196)), .0024 - abs(((x + .0041) % .0082) - .0041)); return max(strap(p, a), min(1.26 - a - .14 * bump(p.y, 1.59, .035), p.y - 1.5690 - .014 * ss(.025, .06, x), 1.7860 - .16 * x - p.y, -slot(p, .0180, .0082, .10), -bars)) }, back: p => p.z > 0 ? min(.033 - abs(p.x), .016 - abs(p.y - 1.6196)) : -1 },
  cowl: { t: .0080, b: 30, d: .005, k: .004, o: p => { const x = abs(p.x), y = p.y; return .0050 * bump(y, 1.7165 + .20 * (x - .03), .0075) * (p.z > .03 ? 1 : 0) * (1 - ss(.06, .085, x)) + .0030 * (1 - ss(.0060, .0075, x)) * ss(1.7285, 1.7300, p.z > 0 ? y : 1.8) + .004 * (1 - ss(0, .011, x)) * ss(1.715, 1.690, y) * ss(1.664, 1.672, y) },
    f: (p, a) => { const x = abs(p.x), op = p.z > -.01 ? max(p.y - (1.667 + .010 * bump(x, 0, .014) - .22 * max(0, x - .030)), a - 1.05 - .16 * ss(1.58, 1.66, p.y)) : 1; return min(p.y - NC(p.z), op, -almond(p, .0178, .0078, .24)) }, n: 1, lens: p => almond(p, .0205, .0102, .24) },
  // smooth stretch masks: one with the mouth left open, one over the whole face
  hopen: { t: .0060, b: 16, d: .0035, k: .004, o: () => 0,
    f: (p, a) => { const x = abs(p.x), op = p.z > -.01 ? max(p.y - (1.6640 + .008 * bump(x, 0, .014) - .20 * max(0, x - .026)), a - 1.02 - .18 * ss(1.58, 1.66, p.y)) : 1; return min(p.y - 1.518, op, -almond(p, .0172, .0066, .24)) }, lens: p => almond(p, .0200, .0092, .24) },
  hfull: { t: .0095, b: 30, d: .0035, k: .006, o: () => 0, n: 1, f: p => min(p.y - NC(p.z), -almond(p, .0165, .0064, .26)), lens: p => almond(p, .0195, .0090, .26) },
  skull: { t: .0100, b: 30, d: .009, k: .006,
    o: p => { const x = abs(p.x), y = p.y; return .0085 * bump(hypot((x - .0325) / .0235, (y - 1.6950) / .0225), 1, .22) * ss(1.672, 1.690, y) + .0095 * bump(y, 1.6690 - .10 * (x - .05), .0085) * ss(.030, .046, x) * (1 - ss(.072, .088, x)) - .0085 * bump(x, .0540, .0140) * bump(y, 1.6330, .0200) - .0035 * bump(x, .070, .015) * bump(y, 1.722, .016) + (abs(y - 1.6215) < .0145 && x < .036 ? .0040 + .0030 * Math.sqrt(abs(cos(x / .0074 * PI))) - .0055 * bump(y, 1.6212 - 3 * x * x, .0013) : 0) + .005 * (1 - ss(.010, .030, x)) * (1 - ss(1.590, 1.602, y)) },
    f: (p, a) => { const x = abs(p.x), nose = p.z > 0 ? min(p.y - 1.6500 - .30 * max(0, .004 - x), 1.6760 - p.y - x * 1.25, x - .0008) : -1; return max(strap(p, a), min(1.24 - a - .26 * bump(p.y, 1.625, .040) - .14 * bump(p.y, 1.785, .03), p.y - 1.5760 - .030 * ss(.03, .065, x), 1.7820 - .2 * x - p.y, p.z > 0 ? (hypot((x - .0325) / .0178, (p.y - 1.6950 + .15 * (x - .032)) / .0160) - 1) * .016 : 1, -nose)) }, back: p => p.z > 0 ? max(.0225 - hypot(abs(p.x) - .0325, p.y - 1.695), min(.017 - abs(p.x), .018 - abs(p.y - 1.662))) : -1 },
  visor: { t: .0200, b: 120, d: .008, k: .010, o: (p, a) => -.0030 * ss(0, .0015, glass(p, a)), f: p => p.y - 1.545 - .010 * ss(.02, -.06, p.z) },
  resp: { t: .0100, b: 34, d: .007, k: .006, o: p => { const x = abs(p.x); return .0125 * (1 - ss(.012, .034, x)) * bump(p.y, 1.628, .026) + .0022 * bump(p.y, 1.6660 - .25 * max(0, x - .016), .0035) * ss(.0, .012, x) },
    f: (p, a) => { const x = abs(p.x), m = min(1.12 - a, 1.6770 + .010 * bump(x, 0, .012) - .25 * max(0, x - .018) - p.y, p.y - 1.5700 - .02 * ss(.03, .065, x)), st = p.z < .05 ? .0070 - abs(p.y - 1.660 - .12 * max(0, -p.z)) : -1; return max(m, st) } },
  horned: { t: .0105, b: 34, d: .009, k: .006,
    o: p => { const x = abs(p.x), y = p.y, bl = 1.7065 + .46 * max(0, x - .010); return .0135 * ss(bl - .002, bl + .003, y) * (1 - ss(bl + .006, bl + .021, y)) * (1 - ss(.058, .080, x)) + .0140 * (1 - ss(.002, .0135, x)) * ss(1.7120, 1.668, y) * ss(1.6490, 1.6545, y) + .0060 * bump(x, .0135, .0060) * bump(y, 1.6580, .0065) + .0090 * bump(x, .0530, .0145) * bump(y, 1.6720, .0120) - .0050 * bump(y, 1.6500 - .75 * (x - .030), .0050) * ss(.018, .026, x) * (1 - ss(.052, .066, x)) + .0055 * bump(hypot(x / .0370, (y - 1.6195 - .22 * x) / .0145), 1, .20) + .008 * (1 - ss(0, .017, x)) * (1 - ss(1.586, 1.602, y)) - .0035 * (1 - ss(.0, .004, x)) * bump(y, 1.7350, .012) },
    f: (p, a) => { const x = abs(p.x); return max(strap(p, a), min(1.18 - a - .30 * bump(p.y, 1.60, .042), p.y - 1.5690 - .028 * ss(.012, .065, x), 1.7800 + .016 * bump(x, .046, .018) - .15 * x - p.y, -almond(p, .0180, .0066, .36), -mouth(p))) }, lens: p => almond(p, .0205, .0092, .36), back: p => mouth(p) + .0035 },
  knight: { t: .0165, b: 110, d: .009, k: .008, o: p => { const x = abs(p.x), fr = p.z > -.02 ? 1 : 0; return .0100 * (1 - ss(.0, .0140, x)) * fr * ss(1.560, 1.600, p.y) * (1 - ss(1.690, 1.75, p.y)) + .0036 * fr * (1 - ss(.0150, .0165, abs(p.y - EY))) + .0036 * fr * (1 - ss(.0075, .0090, x)) * ss(1.570, 1.575, p.y) + .0070 * (1 - ss(.001, .008, x)) * ss(1.715, 1.755, p.z > 0 ? p.y : 1.8) },
    f: p => { const x = abs(p.x), br = p.z > .02 && p.y < 1.664 && p.y > 1.594 && x > .013 && x < .058 ? hypot((x % .0140) - .0070, ((p.y - 1.594) % .0140) - .0070) - .0026 : 1, sl = p.z > 0 ? min(.0062 - abs(p.y - EY), .062 - x, x - .0085) : -1; return min(p.y - (1.594 - .047 * ss(-.06, .05, p.z)), br, -sl) }, back: p => p.z > .0 ? min(.066 - abs(p.x), max(.010 - abs(p.y - EY), .040 - abs(p.y - 1.629))) : -1 },
};
function mouth(p) { const x = abs(p.x); return p.z > 0 ? min(.0088 * (1 - ss(.026, .036, x)) + .0004 - abs(p.y - 1.6195 - .22 * x), .035 - x) : -1 }
function glass(p, a) { return min(1.06 - a - .35 * max(0, 1.66 - p.y), p.y - 1.594 - .03 * ss(.3, 1, a), 1.752 - p.y) }

const made = new Map(), heads = {};
export function maskGeo(k, fe, headGeo) {
  const id = k + fe; if (made.has(id)) return made.get(id);
  const r0 = heads[fe] || (heads[fe] = headMap(headGeo())), D = M[k], base = blur(r0, D.b), skin = blur(grow(r0, 1), 5), R = new Float32Array(N), B = new Float32Array(N), p = V(), u = V();
  for (let j = 0; j <= H; j++) for (let i = 0; i < W; i++) { const n = i + j * W, th = TH(i), s = sin(PH(j)); u.set(s * sin(th), cos(PH(j)), s * cos(th)); const w = D.f == M.plate.f || /skull|horned|resp/.test(k) ? ss(1.10, 1.34, abs(th)) : 0, r = mix(base[n] + D.t, skin[n] + .0025, w); p.copy(u).multiplyScalar(r).add(C0); const tp = D.n ? 1 - ss(NC(p.z) + .002, NC(p.z) + .036, p.y) : 0; R[n] = mix(smax(r + D.o(p, abs(th)), skin[n] + .0055, D.k), skin[n] + .0016, tp); B[n] = max(r - .0040, skin[n] + .0024) }
  const S = blur(R, 1), out = [surf(S, D.f, 0, D.d)]; if (D.lens) out.push(surf(B, D.lens, 1, 0)); if (D.back) out.push(surf(B, D.back, 2, 0));
  // rivets, horns, filters
  const at = (x, y) => { let bd = 9, q = null; for (let i = 0; i < N; i++) { const th = TH(i % W); if (abs(th) > 1.5) continue; const s = sin(PH(i / W | 0)), X = s * sin(th) * S[i], Y = cos(PH(i / W | 0)) * S[i] + C0.y, e = (X - x) ** 2 + (Y - y) ** 2; if (e < bd) { bd = e; q = V(X, Y, s * cos(th) * S[i]) } } return q }, Q = new T.Quaternion(), Zp = V(0, 0, 1);
  const bolt = (x, y, s = .0030) => { for (const m of [1, -1]) { const q = at(x * m, y); out.push(tag(new T.SphereGeometry(s, 10, 8).scale(1, 1, .7).applyQuaternion(Q.setFromUnitVectors(Zp, q.clone().sub(C0).normalize())).translate(q.x, q.y, q.z), 3)) } };
  if (k == 'plate') for (const [x, y] of [[.0165, 1.7730], [.0400, 1.7690], [.0610, 1.7600], [.0745, 1.7350], [.0755, 1.6900], [.0725, 1.6550], [.0640, 1.6200], [.0470, 1.5900], [.0200, 1.5780]]) bolt(x, y, .0036);
  if (k == 'knight') for (const x of [.020, .040, .060]) { bolt(x, EY + .0115, .0022); bolt(x, EY - .0115, .0022) }
  if (k == 'horned') for (const m of [1, -1]) { const q = at(m * .046, 1.7600), c = new T.CatmullRomCurve3([[0, 0, -.006], [.016, .018, .010], [.034, .048, .012], [.040, .086, -.002], [.030, .122, -.020]].map(([x, y, z]) => V(q.x + m * x, q.y + y, q.z + z))), h = new T.TubeGeometry(c, 40, 1, 16, false), hp = h.attributes.position, n = V(); for (let i = 0; i < hp.count; i++) { const s = floor(i / 17) / 40; c.getPointAt(s, n); p.fromBufferAttribute(hp, i).sub(n).multiplyScalar(.0150 * Math.pow(1 - s, .8) * (1 + .05 * sin(s * 60) * (1 - s)) + .0005).add(n); hp.setXYZ(i, p.x, p.y, p.z) } h.computeVertexNormals(); out.push(tag(h, 4)); const e = tag(new T.TorusGeometry(.0150, .0032, 10, 24).applyQuaternion(Q.setFromUnitVectors(Zp, c.getTangentAt(.03))).translate(...c.getPointAt(.05).toArray()), 3); out.push(e) }
  if (k == 'resp') { for (const m of [1, -1]) { const q = at(m * .044, 1.6200), d = V(m * .78, -.18, .60).normalize(), c = (a, b, l, o) => new T.CylinderGeometry(b, a, l, 28).rotateX(PI / 2).translate(0, 0, o), h = mergeGeometries([c(.0165, .0195, .014, .003), c(.0215, .0215, .010, .015), c(.0190, .0190, .004, .022), c(.0150, .0120, .003, .0255)]); h.applyQuaternion(Q.setFromUnitVectors(Zp, d)).translate(q.x, q.y, q.z); out.push(tag(h, 3)) } const q = at(0, 1.618); out.push(tag(mergeGeometries([new T.CylinderGeometry(.0120, .0140, .012, 24).rotateX(PI / 2), new T.CylinderGeometry(.0080, .0095, .005, 24).rotateX(PI / 2).translate(0, 0, .008)]).translate(0, q.y, q.z + .001), 3)) }
  const G = mergeGeometries(out); made.set(id, G); return G;
}

// colour and finish: rp is the place on the mask, pt which part it is
const CODE = {
  domino: ['.0,.55', ''], plate: ['.38,.46', `col*=vec3(.74,.715,.68);float g=vn_(rp.xy*60.),g2=vn_(rp.yx*vec2(240.,18.));col*=.92+.10*g+.05*g2;rO+=.12*g;col*=1.-.5*ln_(ax,.0007)*step(1.745,y);`],
  cowl: ['.10,.46', `if(ax<.0062&&(y>1.7295||z<0.)){col=cT;mO=.6;rO=.35;}`],
  hopen: ['.04,.42', `if(z>0.){float U=1.7120+.30*max(0.,ax-.012)-.0050*exp(-ax*ax/.00012),L=1.6800+.0060*exp(-ax*ax/.00016)+1.15*max(0.,ax-.038);float e=min(min(U-y,y-L),(U-L)*.45);float w=max(length(fwidth(rp))*.6,.0003);col=mix(col,dot(cM,vec3(1.))<.09?vec3(.30,.31,.34):vec3(.016,.017,.022),smoothstep(-w,w,e));}`],
  hfull: ['.04,.42', `if(z>0.){float U=ax<.026?mix(1.6900,1.7060,(ax-.010)/.016):ax<.043?mix(1.7060,1.7560,pow((ax-.026)/.017,1.7)):ax<.052?mix(1.7560,1.7180,(ax-.043)/.009):mix(1.7180,1.7000,(ax-.052)/.014),L=ax<.024?mix(1.6900,1.6795,(ax-.010)/.014):ax<.044?mix(1.6795,1.6740,(ax-.024)/.020):mix(1.6740,1.7000,(ax-.044)/.022);float e=min(min(U-y,y-L),min(ax-.010,.066-ax));float w=max(length(fwidth(rp))*.6,.0003);col=mix(col,dot(cM,vec3(1.))<.09?vec3(.30,.31,.34):vec3(.016,.017,.022),smoothstep(-w,w,e));}`],
  skull: ['.0,.62', `float g=vn_(rp.xy*48.);col*=.84+.22*g;col*=1.-.45*exp(-pow(length(vec2((ax-.054)/.015,(y-1.633)/.020)),2.));float t=step(ax,.036)*step(abs(y-1.6215),.0145);col=mix(col,cM*1.12,t*.7);col*=1.-.75*t*max(ln_(mod(ax+.0037,.0074)-.0037,.0006),ln_(y-1.6212+3.*ax*ax,.0009));vec2 c=vec2(rp.x,y);float k=min(min(sd_(c,vec2(.012,1.777),vec2(.021,1.752)),sd_(c,vec2(.021,1.752),vec2(.014,1.738))),min(sd_(c,vec2(.021,1.752),vec2(.032,1.744)),sd_(c,vec2(-.046,1.728),vec2(-.055,1.712))));col*=1.-.7*ln_(k,.0006);`],
  visor: ['.55,.30', `float a=atan(ax,z),e=min(1.06-a-.35*max(0.,1.66-y),min(y-1.594-.03*smoothstep(.3,1.,a),1.752-y));float gz=smoothstep(-.0004,.0004,e);col=mix(col,vec3(.012,.014,.020),gz);rO=mix(rO,.07,gz);mO=mix(mO,.35,gz);col*=1.-.7*ln_(e,.0012);if(hot>.5)kE+=gz*glow*.40*exp(-pow((y-1.6965)/.006,2.))*(1.-smoothstep(.65,.95,a));`],
  resp: ['.08,.52', ``], horned: ['.12,.24', `col*=1.-.35*ln_(ax,.0008)*step(1.733,y);float bl=1.7065+.46*max(0.,ax-.010);col=mix(col,vec3(.03,.022,.024),smoothstep(.0,.002,y-bl-.003)*(1.-smoothstep(.009,.012,y-bl))*(1.-smoothstep(.050,.058,ax))*smoothstep(.008,.011,ax));`],
  knight: ['.82,.28', `float b=abs(y-1.6965);bool tr=z>-.02&&(b<.0157||(ax<.0082&&y>1.572))||(ax<.0050&&y>1.74);if(tr)col=cT;`],
};
export function maskMat(k, U) {
  const [mr, code] = CODE[k], m = new T.MeshStandardMaterial({ side: T.DoubleSide }), mo = mr.split(',')[0], ro = mr.split(',')[1];
  m.customProgramCacheKey = () => 'mask3' + k + T.ShaderChunk.lights_physical_pars_fragment.length;
  m.onBeforeCompile = s => {
    for (const n of ['cM', 'cT', 'cI', 'glow']) s.uniforms[n] = U[n];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part;varying vec3 rp;varying float pt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nrp=position;pt=part;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 rp;varying float pt;uniform vec3 cM,cT,cI,glow;float mO,rO;vec3 kE;
float ln_(float d,float w){float a=max(length(fwidth(rp))*.6,.0002);return 1.-smoothstep(w-a*.5,w+a,abs(d));}
float sd_(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float vn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}`)
      .replace('#include <color_fragment>', `kE=vec3(0.);mO=${mo};rO=${ro};{float ax=abs(rp.x),y=rp.y,z=rp.z,hot=step(3.,glow.r+glow.g+glow.b);vec3 col=cM;
if(pt<.5){${code}}
else if(pt<1.5){col=vec3(.90,.93,.95);mO=0.;rO=.25;kE=mix(vec3(${/^h(open|full)$/.test(k) ? '.62,.64,.66' : '.30,.31,.32'}),glow*.55,hot);}
else if(pt<2.5){col=vec3(.012,.010,.012);mO=0.;rO=.9;${k == 'skull' ? 'float d=length(vec2(ax-.0322,y-1.6945));kE=mix(cI*1.6,glow*.8,hot)*(1.-smoothstep(.0028,.0044,d))+mix(cI*.25,glow*.12,hot)*exp(-d*d/.00006);' : k == 'horned' ? 'float v=y-1.6195-.22*ax,tw=mix(.0062,.0085,step(.013,ax)*step(ax,.0215)),tx=abs(mod(ax,.0072)-.0036)/.0036,up=step(.0072-tw*(1.-tx*tx*.8),v),dn=step(v,-.0072+.0048*(1.-tx*tx*.8));if(max(up,dn)>.5){col=vec3(.86,.80,.66);rO=.35;}' : 'if(hot>.5&&abs(y-1.6965)<.007)kE=glow*.6*exp(-pow((ax-.031)/.010,2.));'}}
else if(pt<3.5){${k == 'resp' ? 'col=vec3(.42,.44,.47);mO=.85;rO=.34;' : k == 'horned' ? 'col=cT;mO=.8;rO=.32;' : k == 'knight' ? 'col=cT*.8;mO=.85;rO=.3;' : 'col=cM*.72;mO=.85;rO=.3;'}}
else{float q=smoothstep(1.765,1.880,y);col=mix(vec3(.085,.060,.045),vec3(.86,.78,.62),q);mO=0.;rO=.38;}
diffuseColor.rgb=col;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rO,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mO;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=kE;');
  };
  return m;
}
