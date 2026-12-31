/* Modelled small buildings: rows, suburbs, hillsides. A city describes its own kinds in `houses(H)`; see the end of cities/GUIDE.md.
   Every kind is built once in real metres, twice over: `hi` with all its trim and `lo` for the distance. The engine puts them where homes() asks.
   x runs along the street front, y is up from the ground at the front door, z points at the street; the front wall is at z = d/2.
   A vertex colour here is not a colour but a note to the shader: [what it is, colour or tone, extra]. */
export default k => {
  const { PI, sin, cos, min, max, abs, floor, round, hypot } = k;
  // ---- materials -----------------------------------------------------------------------------------------------
  // hex: that colour. W(tone,mat): the wall, in the colour of this one house. P(hex,mat): a wall in a fixed colour. R(hex,mat): roofing
  const WM = { stucco: 0, wood: 1, brick: 2, concrete: 3, stone: 4, adobe: 5, tile: 6, block: 7, shingle: 8, panel: 9 }, RM = { shingle: 0, tile: 1, seam: 2, flat: 3, slate: 4, kawara: 5 };
  const W = (tone = 1, mat = 'stucco') => [10 + WM[mat], tone, 0], P = (hex, mat = 'stucco') => [50 + WM[mat], hex, 0], R = (hex, mat = 'shingle') => [20 + RM[mat], hex, 0];
  const cd = c => typeof c == 'number' ? [0, c, 0] : c;
  // letters as flat rectangles, in units of their height round the middle: {w: width, r: [[x0,y0,x1,y1]...], t: turn it in upright writing}
  const GL_ = new Map(), glyphOf = ch => { let g = GL_.get(ch); if (g) return g; const N = 26, M = 40, c = glyphOf.c ||= Object.assign(document.createElement('canvas'), { width: M, height: M }), x = glyphOf.x ||= c.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, M, M); x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${N}px "Yu Gothic","Meiryo","Microsoft JhengHei","PingFang TC","Hiragino Sans","Noto Sans CJK JP","Segoe UI",Arial,sans-serif`; const w = x.measureText(ch).width / N; x.fillText(ch, M / 2, M / 2 + 1); const d = x.getImageData(0, 0, M, M).data, on = new Uint8Array(M * M), r = []; for (let i = 0; i < M * M; i++) on[i] = d[i * 4 + 3] > 118 ? 1 : 0; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) if (on[i + j * M]) { let a = i; while (a < M && on[a + j * M]) a++; let e = j + 1; const all = y => { for (let u = i; u < a; u++) if (!on[u + y * M]) return 0; return 1 }; while (e < M && all(e)) e++; for (let y = j; y < e; y++) for (let u = i; u < a; u++) on[u + y * M] = 0; r.push([(i - M / 2) / N, (M / 2 - e) / N, (a - M / 2) / N, (M / 2 - j) / N]) } GL_.set(ch, g = { w: max(.3, w), r, t: /[ー〜()（）—-]/.test(ch) }); return g };
  // a lit board: that colour, and a little light of its own at night
  const SG = hex => [60, hex, 0];
  let gid = 0;
  class Kit {
    constructor(w, d) { this.w = w; this.d = d; this.hi = { p: [], n: [], c: [] }; this.lo = { p: [], n: [], c: [] }; this.a = 0; this.off = d / 2; this.lv = 0; this.X = 0; this.Y = 0; this.Zz = 0 }
    // lv 0: both, 1: near only, 2: far only
    at(lv, f) { const q = this.lv; this.lv = lv; f(this); this.lv = q; return this }
    // draw on another side: 'f' front, 'b' back, 'l' left, 'r' right. There x runs along that wall and z = `off` is its face
    on(s, f) { const q = [this.a, this.off]; for (const c of s) { this.a = { f: 0, b: PI, r: PI / 2, l: -PI / 2 }[c]; this.off = (c == 'f' || c == 'b' ? this.d : this.w) / 2; f(this, c) } [this.a, this.off] = q; return this }
    // move everything drawn inside f
    mv(x, y, z, f) { const q = [this.X, this.Y, this.Zz], c = cos(this.a), s = sin(this.a); this.X += c * x + s * z; this.Z_ = 0; this.Y += y; this.Zz += -s * x + c * z; f(this);[this.X, this.Y, this.Zz] = q; return this }
    v(q) { const c = cos(this.a), s = sin(this.a); return [c * q[0] + s * q[2] + this.X, q[1] + this.Y, -s * q[0] + c * q[2] + this.Zz] }
    tri(a, b, c, C, N) {
      C = cd(C); const A = [a, b, c].map(q => this.v(q)); let n;
      if (N) { const c_ = cos(this.a), s_ = sin(this.a); n = N.map(q => [c_ * q[0] + s_ * q[2], q[1], -s_ * q[0] + c_ * q[2]]) }
      else { const u = A[1].map((v, i) => v - A[0][i]), w = A[2].map((v, i) => v - A[0][i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...m); if (l < 1e-9) return; const e = m.map(v => v / l); n = [e, e, e] }
      const K = Array.isArray(C[0]) ? C : [C, C, C]; for (const t of this.lv == 1 ? [this.hi] : this.lv == 2 ? [this.lo] : [this.hi, this.lo]) { for (const q of A) t.p.push(...q); for (const q of n) t.n.push(...q); for (const q of K) t.c.push(...q) }
    }
    quad(a, b, c, d, C, N) { const K = Array.isArray(C) && Array.isArray(C[0]) ? C : null; this.tri(a, b, c, K ? [K[0], K[1], K[2]] : C, N && [N[0], N[1], N[2]]); this.tri(a, c, d, K ? [K[0], K[2], K[3]] : C, N && [N[0], N[2], N[3]]) }
    // a box by its middle in x and z and its foot in y. no: sides to leave out (f b l r t u)
    box(w, h, d, x, y, z, C, no = '') {
      const a = x - w / 2, b = x + w / 2, c = y, e = y + h, f = z - d / 2, g = z + d / 2, q = (s, ...p) => no.includes(s) || this.quad(...p, C);
      q('f', [a, c, g], [b, c, g], [b, e, g], [a, e, g]); q('b', [b, c, f], [a, c, f], [a, e, f], [b, e, f]); q('l', [a, c, f], [a, c, g], [a, e, g], [a, e, f]); q('r', [b, c, g], [b, c, f], [b, e, f], [b, e, g]); q('t', [a, e, g], [b, e, g], [b, e, f], [a, e, f]); q('u', [a, c, f], [b, c, f], [b, c, g], [a, c, g]); return this
    }
    // an upright shape from a plan outline (counter-clockwise seen from above with z towards you: left to right along the front). sm: smooth sides
    prism(P, y0, y1, C, { sm, top = C, open, P1 } = {}) {
      const n = P.length, U = P1 || P, nr = P.map((q, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], x = b[1] - a[1], z = b[0] - a[0], l = hypot(x, z) || 1; return [-x / l, 0, z / l] });
      for (let i = 0; i < (open ? n - 1 : n); i++) { const j = (i + 1) % n; this.quad([P[i][0], y0, P[i][1]], [P[j][0], y0, P[j][1]], [U[j][0], y1, U[j][1]], [U[i][0], y1, U[i][1]], C, sm && [nr[i], nr[j], nr[j], nr[i]]) }
      if (top !== null) { const cx = U.reduce((s, q) => s + q[0], 0) / n, cz = U.reduce((s, q) => s + q[1], 0) / n; for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.tri([U[i][0], y1, U[i][1]], [U[j][0], y1, U[j][1]], [cx, y1, cz], top) } }
      return this
    }
    cyl(r, h, x, y, z, C, n = 12, r1 = r) { const f = q => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return [x + sin(a) * q, z + cos(a) * q] }); return this.prism(f(r), y, y + h, C, { sm: 1, P1: f(max(r1, .001)) }) }
    // turned shape: [[radius, height], ...] from the foot up
    lathe(L, x, z, C, n = 16) { for (let i = 1; i < L.length; i++) { const [a, y] = L[i - 1], [b, e] = L[i], sl = hypot(b - a, e - y) || 1, ny = (a - b) / sl, nh = (e - y) / sl; for (let j = 0; j < n; j++) { const p = j / n * 2 * PI, q = (j + 1) / n * 2 * PI, N = t => [sin(t) * nh, ny, cos(t) * nh]; this.quad([x + sin(p) * a, y, z + cos(p) * a], [x + sin(q) * a, y, z + cos(q) * a], [x + sin(q) * b, e, z + cos(q) * b], [x + sin(p) * b, e, z + cos(p) * b], C, [N(p), N(q), N(q), N(p)]) } } return this }

    // a rounded shrub of small tilted leaves over a dark heart: foot at y, radius r, height h, n leaves
    crown(x, y, z, r, h, c, n = 30) {
      const sh = f => [16, 8, 0].reduce((a, s) => a << 8 | min(255, (c >> s & 255) * f), 0);
      this.lathe([[r * .5, y], [r * .86, y + h * .36], [r * .7, y + h * .75], [.02, y + h * .93]], x, z, sh(.5), 7);
      for (let i = 0; i < n; i++) {
        const v = 1 - (i + .5) / n * 1.75, w = Math.sqrt(max(0, 1 - v * v)), a = i * 2.39996, N = [cos(a) * w, v, sin(a) * w], o = [x + N[0] * r * .92, y + h * .48 + v * h * .48, z + N[2] * r * .92], s = r * .5;
        const up = abs(v) > .9 ? [1, 0, 0] : [0, 1, 0], X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; let U = X(up, N); const m = hypot(...U) || 1; U = U.map(q => q / m); const V = X(N, U), e = t => [0, 1, 2].map(j => U[j] * cos(a + t) + V[j] * sin(a + t)), A = e(0), B = e(PI / 2), g = (u, v, w) => o.map((p, j) => p + (A[j] * u + B[j] * v + N[j] * w) * s);
        this.quad(g(-.6, 0, 0), g(0, -.36, .12), g(.6, 0, .34), g(0, .36, .12), sh([.78, 1, 1.22][i % 3]), [N, N, N, N])
      }
      return this
    }

    // ---- walls and openings (x is the middle, y the foot, both on the current side) ------------------------------
    body(h, C = W(), { y0 = -9, w = this.w, d = this.d, x = 0, z = 0, top = R(0x6f6b66, 'flat') } = {}) { this.box(w, h - y0, d, x, y0, z, C, 'tu'); if (top) this.quad([x - w / 2, h, z + d / 2], [x + w / 2, h, z + d / 2], [x + w / 2, h, z - d / 2], [x - w / 2, h, z - d / 2], top); return this }
    glass(x, y, w, h, z, st = 0) {
      if (st && h > 3.7) { this.glass(x, y + 2.9, w, h - 2.9, z, 0); h = 2.9 } if (st && w > 3.2) { const n = round(w / 1.9); for (let i = 0; i < n; i++) this.glass(x + ((i + .5) / n - .5) * w, y, w / n, h, z, st); return } // a wide shop wall is many displays side by side, with plain glass over them
      const id = ++gid % 61, q = (u, v) => [30 + st, id + u * .9, v]; this.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], [q(0, 0), q(1, 0), q(1, 1), q(0, 1)]) }
    // t: trim colour, fw: frame width, k: 'dh' two sashes, 'case' two leaves, 'grid' small panes, 'pic' one pane, 'slide', 'trip' three lights
    win(x, y, w, h, { t = 0xf2efe6, fw = .13, k = 'dh', sill = 1, hood = 0, arch = 0, shut = 0, z = this.off, bars = t, dep = .1, gl = 0 } = {}) {
      this.at(2, () => { if (fw > .08) this.quad([x - w / 2 - fw, y - fw, z + .03], [x + w / 2 + fw, y - fw, z + .03], [x + w / 2 + fw, y + h + fw, z + .03], [x - w / 2 - fw, y + h + fw, z + .03], cd(t)); this.glass(x, y, w, h, z + .06, gl); if (shut) for (const s of [-1, 1]) { const a = x + s * (w * .75 + fw), e = w * .23; this.quad([a - e, y, z + .05], [a + e, y, z + .05], [a + e, y + h, z + .05], [a - e, y + h, z + .05], cd(shut)) } });
      this.at(1, () => {
        this.glass(x, y, w, h, z + .025, gl); const B = (a, b, c, e, f = dep, C = t) => this.box(a, b, f, c, e, z + f / 2, C, 'b');
        B(fw, h + fw * 2, x - w / 2 - fw / 2, y - fw); B(fw, h + fw * 2, x + w / 2 + fw / 2, y - fw); B(w, fw, x, y + h); B(w, fw, x, y - fw);
        const b = .05; if (k == 'dh') B(w, b * 1.4, x, y + h * .5, .06, bars); if (k == 'case' || k == 'slide') B(b * 1.3, h, x, y, .06, bars); if (k == 'case') B(w, b, x, y + h * .72, .055, bars); if (k == 'trip') for (const s of [-1, 1]) B(b * 1.3, h, x + s * w / 6, y, .06, bars);
        if (k == 'grid') { const n = max(2, round(w / .45)), m = max(2, round(h / .5)); for (let i = 1; i < n; i++) B(b * .8, h, x - w / 2 + i * w / n, y, .05, bars); for (let i = 1; i < m; i++) B(w, b * .8, x, y + i * h / m, .05, bars) }
        if (sill) B(w + fw * 2 + .16, .1, x, y - fw - .08, .2); if (hood) { B(w + fw * 2 + .2, .14, x, y + h + fw, .24); if (hood > 1) this.gab(w + fw * 2 + .2, .34, .2, x, y + h + fw + .14, z + .1, t) }
        if (arch) { const n = 6; for (let i = 0; i < n; i++) { const a = PI * i / n, e = PI * (i + 1) / n, r = w / 2 + fw, H = arch; this.quad([x - cos(a) * r, y + h + fw + sin(a) * H, z + .05], [x - cos(a) * r, y + h + fw + sin(a) * H, z + .051], [x - cos(e) * r, y + h + fw + sin(e) * H, z + .051], [x - cos(e) * r, y + h + fw + sin(e) * H, z + .05], t); this.tri([x, y + h + fw, z + .07], [x - cos(e) * r, y + h + fw + sin(e) * H, z + .07], [x - cos(a) * r, y + h + fw + sin(a) * H, z + .07], t) } }
        if (shut) for (const s of [-1, 1]) { const a = x + s * (w * .75 + fw); B(w * .46, h, a, y, .06, shut); for (let i = 1; i < 6; i++) B(w * .36, .03, a, y + h * i / 6, .075, 0x2c2c2a) }
      }); return this
    }
    // a front door with its frame; top: glass light above it
    door(x, y, w = 1, h = 2.15, { c = 0x4a2f22, t = 0xf2efe6, top = .4, z = this.off, gl = .45, two = 0, step = 0 } = {}) {
      this.at(2, () => this.quad([x - w / 2, y, z + .05], [x + w / 2, y, z + .05], [x + w / 2, y + h, z + .05], [x - w / 2, y + h, z + .05], cd(c)));
      this.at(1, () => {
        const B = (a, b, e, f, d, C) => this.box(a, b, d, e, f, z + d / 2, C, 'b'); B(w, h, x, y, .05, c); if (top) this.glass(x, y + h + .06, w, top, z + .05); const H = h + (top ? top + .1 : 0); B(.14, H + .14, x - w / 2 - .07, y, .16, t); B(.14, H + .14, x + w / 2 + .07, y, .16, t); B(w, .14, x, y + H, .16, t);
        for (const s of two ? [-1, 1] : [0]) { const e = two ? w / 4 * s : 0, q = two ? w / 2 : w; if (gl) this.glass(x + e, y + h * .48, q * .6, h * gl * .95, z + .065); B(q * .6, h * .3, x + e, y + h * .1, .075, c) } B(.06, .16, x + (two ? .1 : w * .38), y + h * .45, .12, 0xc9a54a)
      }); if (step) this.box(w + .5, .16, .5, x, y - .16, z + .25, 0xb9b3a6, 'b'); return this
    }
    garage(x, w = 2.5, h = 2.2, { c = 0xe9e4d8, t = 0xf2efe6, z = this.off, y = 0, win = 1 } = {}) {
      this.quad([x - w / 2, y, z + .03], [x + w / 2, y, z + .03], [x + w / 2, y + h, z + .03], [x - w / 2, y + h, z + .03], cd(c));
      this.at(1, () => { const B = (a, b, e, f, d, C) => this.box(a, b, d, e, f, z + d / 2, C, 'b'); B(.16, h + .16, x - w / 2 - .08, y, .14, t); B(.16, h + .16, x + w / 2 + .08, y, .14, t); B(w, .16, x, y + h, .14, t); for (let i = 1; i < 4; i++) B(w, .035, x, y + h * i / 4, .045, 0x8d887e); for (let i = 1; i < 4; i++) B(.03, h, x - w / 2 + w * i / 4, y, .042, 0x9d988e); if (win) for (let i = 0; i < 4; i++) this.glass(x - w / 2 + w * (i + .5) / 4, y + h * .79, w * .17, h * .13, z + .05) }); return this
    }
    // steps up to a door whose sill is at y. dir 0 straight out, -1/1 sideways along the wall
    stairs(x, y, w = 1.2, { c = 0xbdb6a8, z = this.off, rail = 0, dir = 0, land = 1 } = {}) {
      const n = max(1, round(y / .18)), t = .27; if (!dir) for (let i = 0; i < n; i++) this.at(i % 3 && n > 4 ? 1 : 0, () => this.box(w, y - i * y / n, t * (i ? 1 : 1) + (i ? 0 : land), x, 0, z + (i ? land + (i - .5) * t + t / 2 - t / 2 : land / 2), c, 'bu'));
      else { this.box(w, y, land, x, 0, z + land / 2, c, 'bu'); for (let i = 1; i < n; i++) this.box(t, y - i * y / n, land, x + dir * (w / 2 + (i - .5) * t), 0, z + land / 2, c, 'bu') }
      if (rail) this.at(1, () => { for (const s of [-1, 1]) { const X = x + s * (w / 2 - .06), L = land + n * t; if (dir) continue; this.beam([X, y + .9, z + .1], [X, y + .9, z + land], .06, rail); this.beam([X, y + .9, z + land], [X, .95, z + L], .06, rail); for (let i = 0; i <= 5; i++) { const q = i / 5 * L, g = q < land ? y : y * (1 - (q - land) / (L - land)); this.box(.04, .9, .04, X, g, z + max(.1, q), rail) } } }); return this
    }
    beam(a, b, r, C) { const u = b.map((v, i) => v - a[i]), l = hypot(...u); if (l < .01) return this; const e = abs(u[1]) > l * .9 ? [1, 0, 0] : [0, 1, 0], x = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], m = hypot(...x), p = x.map(v => v / m * r / 2), y = [p[1] * u[2] - p[2] * u[1], p[2] * u[0] - p[0] * u[2], p[0] * u[1] - p[1] * u[0]].map(v => v / l), c = (o, s, t) => o.map((v, i) => v + p[i] * s + y[i] * t), S = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const f = S[i], g = S[(i + 1) % 4]; this.quad(c(a, ...f), c(b, ...f), c(b, ...g), c(a, ...g), C) } return this }
    // a flat triangle block: gable ends, pediments. w wide, h high, dp deep, z its middle
    gab(w, h, dp, x, y, z, C) { const a = [x - w / 2, y], b = [x + w / 2, y], c = [x, y + h], f = z + dp / 2, g = z - dp / 2, p = (q, e) => [q[0], q[1], e]; this.tri(p(a, f), p(b, f), p(c, f), C); this.tri(p(b, g), p(a, g), p(c, g), C); this.quad(p(b, f), p(b, g), p(c, g), p(c, f), C); this.quad(p(c, f), p(c, g), p(a, g), p(a, f), C); return this }
    // a projecting bay from y0 to y1 with a row of windows at each height in ys. k: 'slant' 'box' 'round'
    bay(x, y0, y1, w, out, { k: K = 'slant', c = W(), t = 0xf2efe6, ys = [], wh = 1.6, foot = 1, cap = 1, win = {}, belt = 1 } = {}) {
      const z = this.off, i = K == 'slant' ? out * .75 : K == 'box' ? .001 : 0, L = K == 'round' ? Array.from({ length: 9 }, (_, j) => { const a = PI * j / 8; return [x - cos(a) * w / 2, z + sin(a) * out] }) : [[x - w / 2, z], [x - w / 2 + i, z + out], [x + w / 2 - i, z + out], [x + w / 2, z]], big = (P, e) => P.map(([a, b]) => [x + (a - x) * (1 + 2 * e / w), b + (b > z + .01 ? e : 0)]);
      this.prism(L, y0, y1, c, { sm: K == 'round', top: null, open: 1 });
      if (foot) this.prism(big(L, -.35), y0 - .4, y0, t, { P1: L, top: null, open: 1 }); this.prism(big(L, .02), y0 - .01, y0 + .14, t, { top: t }); if (cap) { this.prism(big(L, .12), y1 - .12, y1 + .1, t); this.at(1, () => this.prism(big(L, .26), y1 + .1, y1 + .26, t)) }
      for (const y of ys) { const F = K == 'round' ? [1, 3, 5].map(j => [L[j], L[j + 2]]) : [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]]]; if (K == 'round') F.splice(0, 3, ...[0, 2, 4, 6].map(j => [L[j], L[j + 2]])); for (const [a, b] of F) { const l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .55) continue; const A = -Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, q = [this.a, this.off, this.X, this.Zz], c = cos(this.a), s = sin(this.a); this.X += c * mx + s * mz; this.Zz += -s * mx + c * mz; this.a += A; const n = l > 2.1 ? 2 : 1; for (let e = 0; e < n; e++) this.win((e - (n - 1) / 2) * l / n, y, min(1.15, l / n - .42), wh, { t, fw: .11, z: K == 'round' ? .06 : 0, sill: 0, ...win });[this.a, this.off, this.X, this.Zz] = q } if (belt) this.at(1, () => this.prism(big(L, .05), y - .5, y - .36, t, { top: null, open: 1 })) } return this
    }
    // a cornice along the top of the current side
    cornice(y, { out = .45, h = .5, c = 0xf2efe6, dent = 0, w = 0, brk = 0 } = {}) { const L = (w || (this.off == this.d / 2 ? this.w : this.d)), z = this.off; this.box(L + .02, h * .45, out * .5, 0, y, z + out * .25, c, 'b'); this.box(L + (w ? 0 : 0) + .02, h * .55, out, 0, y + h * .45, z + out / 2, c, 'b'); this.at(1, () => { if (dent) for (let i = 0, n = round(L / .42); i < n; i++) this.box(.16, .16, out * .72, -L / 2 + (i + .5) * L / n, y + h * .3, z + out * .36, c, 'b'); if (brk) for (let i = 0, n = max(2, round(L / 1.5)); i <= n; i++) this.box(.18, .62, out * .8, -L / 2 + .14 + i * (L - .28) / n, y - .45, z + out * .4, c, 'b') }); return this }
    // roofs. y: eaves, h: rise, o: overhang. dir 'z' ridge runs front to back (gable faces the street), 'x' along the street
    gable(y, h, { o = .4, C = R(0x6b5a4c), end = W(), dir = 'z', w = this.w, d = this.d, x = 0, z = 0, t = 0xf2efe6 } = {}) {
      const tr = (a, e, b) => dir == 'z' ? [x + a, e, z + b] : [x + b, e, z - a], H = dir == 'z' ? w / 2 : d / 2, D = (dir == 'z' ? d : w) / 2, s = h / H, e = o; const top = y + h + .12;
      for (const m of [-1, 1]) { const A = [tr(m * (H + e), y + .12 - e * s, D + e), tr(m * (H + e), y + .12 - e * s, -D - e), tr(0, top, -D - e), tr(0, top, D + e)]; m > 0 ? this.quad(A[0], A[1], A[2], A[3], C) : this.quad(A[1], A[0], A[3], A[2], C); const U = A.map(q => [q[0], q[1] - .16, q[2]]); m > 0 ? this.quad(U[1], U[0], U[3], U[2], t) : this.quad(U[0], U[1], U[2], U[3], t); this.at(1, () => { this.quad(...(m > 0 ? [U[0], U[1], A[1], A[0]] : [U[1], U[0], A[0], A[1]]), t); for (const f of [1, -1]) { const a = f > 0 ? [A[3], A[0], U[0], U[3]] : [A[1], A[2], U[2], U[1]]; m * 1 > 0 ? this.quad(a[2], a[1], a[0], a[3], t) : this.quad(a[3], a[0], a[1], a[2], t); m > 0 ? this.quad(a[3], a[0], a[1], a[2], t) : this.quad(a[2], a[1], a[0], a[3], t) } }) }
      this.tri(tr(-H, y, D), tr(H, y, D), tr(0, y + h, D), end); this.tri(tr(H, y, -D), tr(-H, y, -D), tr(0, y + h, -D), end); return this
    }
    hip(y, h, { o = .5, C = R(0xa9694b, 'tile'), t = 0xe9e2d2, w = this.w, d = this.d, x = 0, z = 0, cut = 1 } = {}) { const a = w / 2 + o, b = d / 2 + o, r = max(0, a - b) * cut, q = max(0, b - a) * cut, L = [[-a, b], [a, b], [a, -b], [-a, -b]].map(([u, v]) => [x + u, y, z + v]), T_ = [[-r, q], [r, q], [r, -q], [-r, -q]].map(([u, v]) => [x + u, y + h, z + v]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(L[i], L[j], T_[j], T_[i], C) } this.at(1, () => this.box(w + 2 * o, .18, d + 2 * o, x, y - .18, z, t, 't')); return this }
    // steep lower roof all round with a flat top: mansards
    mans(y, h, { i = 1, C = R(0x5f6a73, 'slate'), top = R(0x7f8a93, 'seam'), o = .1, sides = 1 } = {}) { const a = this.w / 2 + (sides ? o : 0), b = this.d / 2 + o, e = sides ? i : 0, P0 = [[-a, b], [a, b], [a, -b], [-a, -b]], P1 = [[-a + e, b - i], [a - e, b - i], [a - e, -b + i], [-a + e, -b + i]]; return this.prism(P0, y, y + h, C, { P1, top }) }
    dormer(x, y, w = 1.1, h = 1.3, dp = 1.2, { t = 0xe9e4d8, C = R(0x5f6a73, 'slate'), z = this.off, k: K = 'gab', win = {} } = {}) { this.box(w + .3, h + .15, dp, x, y, z - dp / 2, t, 'bu'); this.win(x, y + .15, w - .15, h - .25, { t, fw: .07, sill: 0, z, k: 'case', ...win }); if (K == 'gab') this.gab(w + .6, .5, dp + .2, x, y + h + .1, z - dp / 2 + .1, C); else this.box(w + .5, .12, dp + .2, x, y + h + .1, z - dp / 2 + .1, C, 'b'); return this }
    // low wall round a flat roof
    par(y, h = .8, C = W(), { th = .25, cap = 0, w = this.w, d = this.d } = {}) { this.on('fblr', (q, s) => { const L = s == 'f' || s == 'b' ? w : d, o = (s == 'f' || s == 'b' ? d : w) / 2; q.box(L, h, th, 0, y, o - th / 2, C, 'u'); if (cap) q.at(1, () => q.box(L + .1, .1, th + .14, 0, y + h, o - th / 2, cap, 'u')) }); return this }
    // balcony slab with a rail. r: 'bars' 'solid' 'glass' 'lace'
    balc(x, y, w, out = 1.2, { r = 'bars', c = 0x2a2c2e, sl = 0xd8d2c6, h = 1, z = this.off, wc = W(.95) } = {}) {
      this.box(w, .16, out, x, y - .16, z + out / 2, sl, 'b'); const f = z + out; if (r == 'solid') { this.box(w, h, .12, x, y, f - .06, wc); for (const s of [-1, 1]) this.box(.12, h, out - .12, x + s * (w / 2 - .06), y, z + out / 2 - .06, wc, 'fb') }
      else if (r == 'glass') { this.quad([x - w / 2, y, f], [x + w / 2, y, f], [x + w / 2, y + h, f], [x - w / 2, y + h, f], [32, 7, .5]); this.box(w, .06, .08, x, y + h, f - .03, c) }
      else { this.at(1, () => { this.box(w, .06, .06, x, y + h, f - .04, c); this.box(w, .04, .04, x, y + .1, f - .04, c); for (const s of [-1, 1]) this.box(.05, .05, out, x + s * (w / 2 - .03), y + h, z + out / 2, c, 'fb'); const n = max(3, round(w / (r == 'lace' ? .3 : .2))); for (let i = 0; i <= n; i++) this.box(r == 'lace' ? .11 : .03, h - .1, .03, x - w / 2 + .03 + i * (w - .06) / n, y + .1, f - .04, c, 'btu'); for (const s of [-1, 1]) for (let i = 1; i < out / .25; i++) this.box(.03, h - .1, .03, x + s * (w / 2 - .03), y + .1, z + i * .25, c, 'tu') }); this.at(2, () => this.quad([x - w / 2, y, f], [x + w / 2, y, f], [x + w / 2, y + h, f], [x - w / 2, y + h, f], [38, 7, .5])) } return this
    }
    // a porch or verandah: floor at y, posts, roof at y+h
    porch(x, y, w, out, { h = 2.6, posts = 3, c = 0xf2efe6, C = R(0x6b5a4c), rail = 1, fl = 0xa39a8a, r = .16, sl = .5 } = {}) { const z = this.off; this.box(w, y + 1.5, out, x, -1.5, z + out / 2, fl, 'bu'); for (let i = 0; i < posts; i++) this.box(r, h, r, x - w / 2 + r + i * (w - 2 * r) / max(1, posts - 1), y, z + out - r, c, 'tu'); this.box(w + .1, .22, .2, x, y + h - .22, z + out - r, c); this.quad([x - w / 2 - .25, y + h, z + out + .3], [x + w / 2 + .25, y + h, z + out + .3], [x + w / 2 + .25, y + h + sl, z], [x - w / 2 - .25, y + h + sl, z], C); this.at(1, () => { this.box(w + .5, .12, .1, x, y + h - .1, z + out + .28, c); if (rail) { this.box(w, .06, .06, x, y + .85, z + out - r, c); for (let i = 0, n = round(w / .22); i <= n; i++) if (abs((i / n - .5) * w) > .75) this.box(.05, .85, .05, x - w / 2 + i * w / n, y, z + out - r, c, 'tu') } }); return this }
    // a shopfront between x0 and x1: stall risers, big panes, a framed door down to the ground set back between them, fascia, awning. st: what the panes show (1 goods, 0 a room)
    shop(x0, x1, h = 3, { c = 0x23303a, sign = c, awn = 0, door = 1, z = this.off, y = 0, t = 0xe8e2d4, st = 1 } = {}) {
      const w = x1 - x0, m = (x0 + x1) / 2, n = max(1, round(w / 1.6)), q = w / n, j = door ? n >> 1 : -1, top = y + h - .62; this.box(w, h, .06, m, y, z + .03, c, 'b');
      for (let i = 0; i < n; i++) if (i != j) this.glass(x0 + (i + .5) * q, y + .55, q - .22, h - 1.4, z + .075, st);
      const run = (a, b) => { if (b > a) this.box((b - a) * q - (a == j + 1 || b == j ? .06 : 0), .5, .2, x0 + (a + b) / 2 * q + (j < 0 ? 0 : a == j + 1 ? .03 : b == j ? -.03 : 0), y, z + .1, c, 'b') }; this.at(1, () => { if (j < 0) run(0, n); else { run(0, j); run(j + 1, n) } });
      if (j >= 0) {
        const X = x0 + (j + .5) * q, dw = min(q - .3, 1.15), dh = min(2.15, h - .85), L = typeof c == 'number' ? c : 0, li = (L >> 16 & 255) + (L >> 8 & 255) + (L & 255), F = li < 330 ? 0xc3c7c4 : 0x4a3428, f = z + .13;
        this.at(2, () => this.quad([X - dw / 2, y, f], [X + dw / 2, y, f], [X + dw / 2, y + dh, f], [X - dw / 2, y + dh, f], cd(li < 330 ? 0x6f787b : 0x3a2e28)));
        this.at(1, () => { for (const e of [-1, 1]) this.box(.1, top - y, .26, X + e * (q / 2 - .05), y, z + .13, c, 'bu'); // the reveal
          this.box(dw, dh, .07, X, y, f - .035, F, 'bu'); this.glass(X, y + .34, dw - .28, dh - .5, f + .012, 0); if (top - y - dh > .25) this.glass(X, y + dh + .08, dw, top - y - dh - .14, z + .09, 0); if (q - dw > .9) for (const e of [-1, 1]) this.glass(X + e * (dw + q) / 4, y + .1, (q - dw) / 2 - .22, dh, z + .075, 0);
          this.box(.05, .7, .07, X + dw * .36, y + .8, f + .05, F == 0xc3c7c4 ? 0x2b2f31 : 0xc9a54a, 'b'); this.box(q - .2, .05, .3, X, y, z + .19, 0x8f8a80, 'bu') })
      }
      this.box(w, .6, .16, m, y + h - .62, z + .08, sign, 'b'); this.at(1, () => { this.box(w * .55, .2, .02, m, y + h - .42, z + .17, t, 'b'); this.box(w + .1, .1, .26, m, y + h - .02, z + .13, c, 'b') }); if (awn) { const a = y + h - .66; this.quad([x0, a - .55, z + 1.25], [x1, a - .55, z + 1.25], [x1, a, z + .12], [x0, a, z + .12], cd(awn)); this.quad([x0, a - .8, z + 1.25], [x1, a - .8, z + 1.25], [x1, a - .55, z + 1.25], [x0, a - .55, z + 1.25], cd(awn)); this.quad([x1, a - .57, z + 1.25], [x0, a - .57, z + 1.25], [x0, a - .02, z + .12], [x1, a - .02, z + .12], 0x4a4640) } return this }
    // roller shutter
    roll(x, w, h, { c = 0x9aa0a2, z = this.off, y = 0 } = {}) { this.box(w, h, .06, x, y, z + .03, c, 'b'); this.at(1, () => { for (let i = 1; i < h / .28; i++) this.box(w, .035, .09, x, y + i * .28, z + .045, 0x6d7274, 'b'); this.box(w + .1, .3, .3, x, y + h, z + .15, c, 'b') }); return this }
    ac(x, y, z = this.off) { return this.at(1, () => { this.box(.85, .6, .35, x, y, z + .22, 0xe4e4de, 'b'); this.box(.42, .42, .02, x - .12, y + .09, z + .4, 0x55585a, 'b') }) }
    chim(x, z, y, h = 1.2, C = P(0x9c5a44, 'brick'), pots = 2) { this.box(.8, h, .6, x, y, z, C, 'u'); this.at(1, () => { this.box(.95, .12, .75, x, y + h, z, 0xb9ab98); for (let i = 0; i < pots; i++) this.cyl(.11, .35, x + (i - (pots - 1) / 2) * .32, y + h + .12, z, 0xb5623f, 8, .09) }); return this }
    // a whole wall of windows in one flat piece, for the distance: nx by ny. st 0 sash, 1 wide, 2 ribbon, 3 deep balconies
    grid(y0, y1, nx, ny, st = 0, { x = 0, w = this.off == this.d / 2 ? this.w : this.d, z = this.off + .02 } = {}) { const q = (u, v) => [40 + st, nx + u * .9, ny + v * .9]; return this.at(2, () => this.quad([x - w / 2, y0, z], [x + w / 2, y0, z], [x + w / 2, y1, z], [x - w / 2, y1, z], [q(0, 0), q(1, 0), q(1, 1), q(0, 1)])) }
    // ---- signs with real words. Near by only the letters are drawn; far off the board alone -----------------------------
    // one string centred on x,y (y its middle), letters h high, on the wall at z. vert: top to bottom. fit: greatest length. side: 1 / -1 on a board that stands out from the wall, read from the right / left (x is then the board's face, z its middle)
    text(s, x, y, h, C = 0xffffff, { vert = 0, z = this.off + .02, side = 0, fit = 0, sq = 1, gap = 0 } = {}) {
      const G = [...s].map(glyphOf), L = vert ? G.length * (1.06 + gap) : G.reduce((t, g) => t + g.w + gap, 0); if (fit && L * h > fit) h = fit / L; const H = h, put = side ? (u, v) => [x, y + v, z - side * u] : (u, v) => [x + u, y + v, z];
      this.at(1, () => { let p = -L / 2; for (const g of G) { const k = vert ? 1.06 + gap : g.w + gap, m = p + k / 2; p += k; for (const [a, b, c, d] of vert && g.t ? g.r.map(([a, b, c, d]) => [b, -c, d, -a]) : g.r) { const X = vert ? 0 : m, Y = vert ? -m : 0; this.quad(put((X + a * sq) * H, (Y + b) * H), put((X + c * sq) * H, (Y + b) * H), put((X + c * sq) * H, (Y + d) * H), put((X + a * sq) * H, (Y + d) * H), C) } } }); return this
    }
    // a board flat on the wall with words, x its middle and y its foot
    sign(x, y, w, h, s, bg = 0xc4241c, fg = 0xffffff, { vert = h > w * 1.4, z = this.off, dep = .16, sz = 0, rim = 0, lit = 1 } = {}) { const q = lit ? SG(bg) : bg, t = lit ? SG(fg) : fg; this.box(w, h, dep, x, y, z + dep / 2, q, 'b'); if (rim) this.at(1, () => { for (const e of [-1, 1]) { this.box(.06, h, dep + .04, x + e * (w / 2 - .03), y, z + dep / 2, t, 'b'); this.box(w, .06, dep + .04, x, y + (e > 0 ? h - .06 : 0), z + dep / 2, t, 'b') } }); return s ? this.text(s, x, y + h / 2, sz || (vert ? w * .8 : h * .72), t, { vert, fit: (vert ? h : w) * .92, z: z + dep + .015 }) : this }
    // a board standing out from the wall over the pavement, words on both faces; out: how far, off_: gap to the wall
    blade(x, y, h, out, s, bg = 0xc4241c, fg = 0xffffff, { vert = h > out * 1.4, z = this.off, gap = .25, th = .22, sz = 0, rim = 0 } = {}) { const m = z + gap + out / 2, t = SG(fg); this.box(th, h, out, x, y, m, SG(bg)); this.at(1, () => { for (const e of h > 2 ? [.12, .88] : [.5]) this.box(.07, .07, gap + .1, x, y + h * e, z + gap / 2, 0x55595c, 'fb'); if (rim) for (const e of [-1, 1]) { this.box(th + .04, h, .06, x, y, m + e * (out / 2 - .03), t); this.box(th + .04, .06, out, x, y + (e > 0 ? h - .06 : 0), m, t) } }); if (s) for (const e of [-1, 1]) this.text(s, x + e * (th / 2 + .015), y + h / 2, sz || (vert ? out * .8 : h * .72), t, { vert, fit: (vert ? h : out) * .92, side: e, z: m }); return this }
    // everything drawn so far, seen in a mirror (left and right change places; not for signs with words)
    flip() { for (const t of [this.hi, this.lo]) { for (let i = 0; i < t.p.length; i += 3) { t.p[i] = -t.p[i]; t.n[i] = -t.n[i] } for (const a of [t.p, t.n, t.c]) for (let i = 0; i < a.length; i += 9) for (let j = 3; j < 6; j++) { const s = a[i + j]; a[i + j] = a[i + j + 3]; a[i + j + 3] = s } } return this }
    // lighten the far version: drop faces too small to see (under `a` square metres) and undersides, which nobody sees from far away
    thin(a = .3) { const t = this.lo, P = [], N = [], C = []; for (let i = 0; i < t.p.length; i += 9) { const p = t.p, x = p[i + 3] - p[i], y = p[i + 4] - p[i + 1], z = p[i + 5] - p[i + 2], u = p[i + 6] - p[i], v = p[i + 7] - p[i + 1], w = p[i + 8] - p[i + 2]; if (hypot(y * w - z * v, z * u - x * w, x * v - y * u) / 2 < a || t.n[i + 1] < -.6) continue; for (let j = i; j < i + 9; j++) { P.push(p[j]); N.push(t.n[j]); C.push(t.c[j]) } } t.p = P; t.n = N; t.c = C; return this }
    // turned to three.js: [near, far]
    out() { return [this.hi, this.lo].map(t => { const g = new k.T.BufferGeometry(); g.setAttribute('position', new k.T.Float32BufferAttribute(t.p, 3)); g.setAttribute('normal', new k.T.Float32BufferAttribute(t.n, 3)); g.setAttribute('color', new k.T.Float32BufferAttribute(t.c, 3)); return g }) }
  }

  // ---- kinds any city may use -------------------------------------------------------------------------------------
  const KD = {};
  // o: {w, d, h: height it is right for, min, max: heights it may be chosen for, p: how often, c: wall colours, make(q)}
  //    or a stack for taller ones: {w, d, g: height of the foot, s: height of one middle piece, t: height of the top, foot(q), mid(q), top(q)}
  const kind = (n, o) => { KD[n] = { p: 1, min: 0, max: 1e9, ...o, n } };
  // mirror('ital') makes 'italM', the same kind the other way round, as builders alternate them along a row
  const mirror = (n, m = n + 'M') => { const o = KD[n]; KD[m] = { ...o, n: m }; for (const f of ['make', 'foot', 'mid', 'top']) if (o[f]) KD[m][f] = q => { o[f](q); q.flip() }; return m };
  const TR = 0xf4f0e6;
  // American suburbs
  kind('ranch', { w: 13, d: 9, h: 4.6, max: 5.4, c: [0xe6d6bd, 0xd9c4a4, 0xefe6d4, 0xcdb79a, 0xe0cfc0], make(q) { q.body(2.9, W(1, 'stucco'), { top: 0 }); q.gable(2.9, 1.7, { dir: 'x', C: R(0x7b6a57), o: .5 }); q.garage(-3.9, 4.6, 2.2, { c: 0xf0ebdf }); q.door(.4, .15, 1, 2.1, { c: 0x6a2f24, top: 0 }); q.box(2.6, .15, 1.6, .4, 0, q.off + .8, 0xb9b3a6, 'b'); q.win(3.9, .9, 2.2, 1.25, { k: 'slide', shut: 0x3f4d49 }); q.on('b', () => { q.win(-3, .9, 1.8, 1.2, { k: 'slide' }); q.win(2.5, .15, 2.4, 2.1, { k: 'slide', sill: 0 }) }); q.on('lr', () => q.win(0, 1, 1.2, 1.1, { k: 'slide' })) } });
  kind('bungalow', { w: 9.5, d: 11, h: 5.6, max: 6.2, c: [0xc9b48c, 0x8fa08a, 0xb9a184, 0xe3d8c0, 0x7d8f98, 0xa8765a], make(q) { q.body(3, W(1, 'wood'), { top: 0 }); q.gable(3, 2.3, { C: R(0x5c5148), o: .7, end: W(.92, 'shingle') }); q.porch(-.6, .55, 7.2, 2.1, { posts: 3, r: .42, h: 2.3, C: R(0x5c5148), sl: .7 }); q.stairs(1, .55, 1.5, { z: q.off + 2.1, land: .3 }); q.door(1, .55, 1, 2.1, { c: 0x5a3522, top: 0 }); q.win(-2, 1.1, 2, 1.3, { k: 'trip' }); q.at(1, () => q.win(0, 3.5, 1.3, .8, { k: 'grid' })); q.on('lr', () => { for (const x of [-3, 0, 3]) q.win(x, 1.2, 1, 1.3) }); q.on('b', () => { q.win(-2, 1.1, 1.4, 1.3); q.door(1.6, .55, .9, 2, { top: 0 }) }); q.chim(q.w * .3, -1, 3.4, 2.4) } });
  kind('hiphouse', { w: 11, d: 10, h: 7.4, min: 5.4, max: 9, c: [0xe8dcc4, 0xd8bc98, 0xe0cba4, 0xf0e8d8, 0xcfae88], make(q) { q.body(5.9, W(1, 'stucco'), { top: 0 }); q.hip(5.9, 1.7); q.garage(-2.7, 4.6, 2.2, { c: 0xe9dfcb }); q.box(2.4, 3, 1.4, 2.6, 0, q.off + .7, W(1.03), 'b'); q.mv(0, 0, 1.4, () => { q.door(2.6, .15, 1.3, 2.3, { c: 0x5b3a26, two: 1 }) }); q.gab(3, .8, 1.7, 2.6, 3, q.off + .8, R(0xa9694b, 'tile')); for (const x of [-3.7, -1.2]) q.win(x, 3.7, 1.3, 1.3, { k: 'grid', sill: 1 }); q.win(2.7, 3.9, 1.8, 1.1, { k: 'slide' }); q.on('b', () => { q.win(-2.6, .1, 2.6, 2.1, { k: 'slide', sill: 0 }); q.win(2.4, .9, 1.4, 1.2); for (const x of [-3, 0, 3]) q.win(x, 3.7, 1.2, 1.2) }); q.on('lr', () => { q.win(-2, 3.7, 1.1, 1.2); q.win(2, .9, 1.1, 1.2) }) } });
  // light(o): the same kind with a thinner far model: small boxes stay near by, thin plates keep only the face that shows. kind(name, light({...}))
  const light = o => { for (const f of ['make', 'foot', 'mid', 'top']) if (o[f]) { const g = o[f]; o[f] = q => {
    const bx = q.box, la = q.lathe; q.box = function (w, h, d, x, y, z, C, no = '') { const lv = this.lv, put = n => bx.call(this, w, h, d, x, y, z, C, n); if (lv == 1) return put(no); const s = [w, h, d].sort((a, b) => b - a); if (!lv) this.at(1, () => put(no)); if (lv || s[0] * s[1] >= 5) this.at(2, () => put(s[2] >= .4 ? no : no + (s[2] == d ? 'lrtu' : s[2] == h ? 'fblru' : 'fbtu'))); return this };
    q.lathe = function (L, ...r) { return !this.lv && max(...L.map(e => e[0])) < 1.6 ? this.at(1, () => la.call(this, L, ...r)) : la.call(this, L, ...r) }; g(q); delete q.box; delete q.lathe } } return o };
  return { KD, kind, mirror, Kit, W, P, R, TR, WM, RM, SG, light };
};
