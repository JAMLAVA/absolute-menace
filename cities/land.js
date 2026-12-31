/* The land beyond the detailed map: its shape, what grows and stands on it, and how it is drawn, out to the horizon.
   One table row per city. Metres, north is -z, east is +x. o is metres outside the square of the detailed map.
   h(x,z,h,o): the height there, given the city's own height. c(x,z,h,sl,o): [forest, fields, town, scrub], each 0..1; what is left is open ground.
   Everything here is scenery out of reach: painted patterns far off, cheap canopies and houses nearer in. */
export default k => {
  const { T, id, half: HALF, min, max, abs, sin, cos, exp, hypot, floor, sqrt, noise: N, smo, clamp, lerp } = k, ISLE = HALF + 20, FAR = 12500;
  // ridges with spurs and valleys: each finer layer only bites where the coarser one is already high, and the whole is bent so no ridge runs straight
  const mtn = (x, z, f, o = 5) => { let X = x + (N(x * f * .8 + 3, z * f * .8) - .5) * .7 / f, Z = z + (N(x * f * .8, z * f * .8 + 8) - .5) * .7 / f, v = 0, a = .5, w = 1, s = 0; for (let i = 0; i < o; i++) { let n = 1 - abs(2 * N(X * f + i * 7.3, Z * f - i * 3.1) - 1); n *= n; v += a * n * w; s += a; w = clamp(n * 1.9, 0, 1); const q = X * .8 - Z * .6; Z = X * .6 + Z * .8; X = q; f *= 2.07; a *= .5 } return v / s },
    fb = (x, z, f) => N(x * f, z * f) * .62 + N(x * f * 2.7 + 9, z * f * 2.7) * .38,
    G = (x, z, a, b, c, d) => exp(-(((x - a) / c) ** 2) - ((z - b) / d) ** 2),
    dome = (x, z, a, b, r, H) => { const q = hypot(x - a, z - b) / r; return q < 1 ? H * sqrt(1 - q ** 2.3) : 0 },
    // ground s metres in from a shoreline
    land = (s, lo = 2) => s <= 0 ? max(-15, -3 + s * .12) : s < 70 ? -3 + (lo + 3) * smo(0, 70, s) : lo,
    up = (h, a) => h < -.2 ? h : h + a * smo(0, 12, h), wob = (x, z, f, a) => (N(x * f + 3.3, z * f + 1.7) - .5) * 2 * a,
    tw = (sl, h, a, b, o) => o < -40 ? 0 : smo(-40, 30, o) * smo(b, a, o) * (1 - smo(.13, .24, sl)) * smo(-.5, .3, h);
  const DEF = { a: 0, B: [118, 66], roof: [0x8a6a55, 0x777470], yard: [0x4c6a34, 0x6d7a48], wall: [0xd8c8ac, 0xc9b79a, 0xe4ddce, 0xb99f86, 0xcfc6b8], leaf: [0x24401d, 0x4b6a2c], farm: [0x5f7a34, 0x9a8a50, 0x46652c, 0xa89a62], mid: 0, tall: [10, 22], no: [], band: 1300, sn: 0, air: { lv: .6, ros: .62, cai: .85, dub: .85, la: .82, rio: .85, hk: .9, syd: .85 }[id] || 1 };
  const L = {
    sf: {
      a: .12, roof: [0x8b7f78, 0xa08d80], wall: [0xe6c9a8, 0xd9a5a0, 0xc8d5c0, 0xe9dfc3, 0xe4e0d6, 0xb7cfc9], leaf: [0x1f3a20, 0x4a6432], mid: .04,
      h(x, z, h, o) {
        if (z < -1330) { const e = max(smo(-560, -760, x + (z + 1450) * .35), smo(-3600, -5200, z)) * smo(-5200, -3300, x + wob(x, z, .0008, 500)); h = max(h, e * (smo(-1500, -2500, z) * (40 + 330 * mtn(x, z, .00095)) + 690 * G(x, z, -2500, -6300, 1500, 1000) * (.55 + .6 * mtn(x, z, .0012))) - 8 * (1 - e)) }
        if (z > 1400) { const s = min(x + 1420 + wob(x, z, .0011, 200), 1750 - x + (z - 1500) * .12), k_ = smo(60, 700, s); h = max(h, land(s) * smo(4300, 4500, z) - 15 * (1 - smo(4300, 4500, z)), k_ * smo(1500, 2700, z) * (26 + 330 * mtn(x, z, .001) * smo(900, -500, x) + 210 * G(x, z, 500, 3600, 700, 380) * (.6 + .6 * mtn(x, z, .0016)))) }
        if (x > 3000) h = max(h, 6 * smo(3040, 3300, x) - .5 + smo(4100, 6300, x) * (180 + 420 * mtn(x, z, .00085)));
        return h
      },
      c(x, z, h, sl, o) { const n = fb(x, z, .0015), m = fb(x + 900, z, .004), t = x > 3000 ? tw(sl, h, 3400, 4600, o) * smo(130, 60, h) : z > 1200 && x > -1400 ? tw(sl, h, 2600, 3600, o) * smo(90, 50, h) : z < -1330 ? smo(.62, .7, n) * smo(24, 10, h) * smo(.2, .1, sl) : 0; return [smo(.45, .62, n * .5 + m * .5 + (h > 250 ? .09 : 0) + (x > 3000 ? .06 : 0)) * smo(3, 14, h), 0, t, .55 * smo(3, 10, h)] }
    },
    la: {
      a: 0, roof: [0xa5583a, 0x8d7f72], yard: [0x6d7a40, 0x9a9458], wall: [0xf0e2c8, 0xe6d2b0, 0xe9dcc4, 0xd9c2a0, 0xf4efe2], leaf: [0x3a4424, 0x66703a], mid: .025, sn: 860, no: [[-1520, 0, 1200, 1700]],
      h(x, z, h, o) {
        const n = -962 - z;
        if (n > 540) {
          h *= 1 - smo(700, 1700, n) * .96;
          const s = -1540 - .16 * max(0, -1338 - x) - z + wob(x, z, .0014, 160), w = smo(-900, -1900, x);
          h = max(h, w * smo(0, 700, s) * smo(4300, 2300, n + (x + 1338) * .1) * (50 + 480 * mtn(x, z, .0011)));
          if (x < -1330 && s > 0) h = max(h, land(s, 5));
          h = max(h, smo(3900, 7400, n + wob(x, z, .0006, 700)) * smo(-7800, -4200, x) * (190 + 1050 * mtn(x, z, .00062)), 2 * smo(-1400, -1200, x))
        }
        if (z > 1520) h = max(h, 400 * G(x, z, -1150, 5700, 1500, 900) * (.55 + .5 * mtn(x, z, .0016)) - 4);
        if (x > 1520) h = max(h, h + smo(3800, 6500, x) * 330 * mtn(x, z, .001) * smo(-3800, -2600, z));
        return h
      },
      c(x, z, h, sl, o) { const n = fb(x, z, .0021); return [smo(.5, .7, n) * smo(420, 620, h) * .8, 0, tw(sl, h, 5200, 7600, o) * smo(80, 40, h), h > 8 || o < 0 ? .95 : .2] }
    },
    lv: {
      a: 0, roof: [0xb07a58, 0xa89480], yard: [0xb7a07c, 0xa89a72], wall: [0xe4d3b4, 0xd9c09a, 0xead9bf, 0xcfae8a], leaf: [0x3c4a2a, 0x6a7048], sn: 1260, band: 1000,
      h(x, z, h, o) {
        const r = max(0, hypot(x, z) - 1400), w = -x + abs(z) * .12 + wob(x, z, .0009, 420), e = smo(3300, 3700, w), S = smo(4600, 7600, w);
        h = h * (1 - smo(20, 260, o)) + smo(0, 5000, r) * 80 + 6 * fb(x, z, .002) * smo(20, 300, o);
        // the red escarpment, then the high range behind it; brown walls east and south
        h += e * (90 + 210 * smo(3700, 4150, w) * (.7 + .5 * mtn(x, z, .0024))) + S * (180 + 1250 * mtn(x, z, .00058));
        h += smo(3000, 5200, x + wob(x, z, .001, 500)) * (90 + 520 * mtn(x, z, .001)) + 330 * G(x, z, 4300, -900, 900, 800) * (.5 + .8 * mtn(x, z, .0018));
        return h + smo(4200, 8200, -z + wob(x, z, .001, 600)) * 760 * mtn(x + 4000, z, .0008) + smo(3300, 6200, z + wob(x, z, .001, 500)) * 560 * mtn(x, z + 3000, .00095)
      },
      c(x, z, h, sl, o) { return [smo(560, 760, h) * smo(.35, .55, fb(x, z, .003)) * .9, 0, tw(sl, h, 1500, 2500, o + wob(x, z, .001, 500)), .75] }
    },
    mia: {
      a: 0, B: [126, 70], roof: [0xb9785a, 0xcfc8ba], yard: [0x5f8a3c, 0x7a9a4c], wall: [0xf2dcc4, 0xf4e8c8, 0xcfe4dc, 0xf0cfc4, 0xf6f2e8], leaf: [0x25482a, 0x4f7a38], farm: [0x8a9a58, 0xa09a5c, 0x7a9156, 0x94a066], no: [[-1720, -190, -1920, 1820]], mid: .03,
      h(x, z, h, o) {
        const e = (x - 700) * .978 + z * .208, n = (x - 700) * .208 - z * .978; if (n > 900) h = max(h, land(min(e + 304, 60 - e) + wob(x, z, .002, 60)));
        // keys to the south, green to the water's edge, and the mainland coast bending away
        for (const [a, b, r, q] of [[560, 2100, 420, 260], [820, 3150, 300, 560], [-60, 2600, 180, 130], [1500, 5200, 420, 900], [420, 4300, 260, 200], [2300, 7600, 600, 1300]]) { const s = (1 - hypot((x - a) / r, (z - b) / q)) * min(r, q) + wob(x, z, .004, 60); if (s > -40) h = max(h, land(s, 1.2)) }
        return h
      },
      c(x, z, h, sl, o) { const w = -x - 990, g = smo(2500, 3300, w + wob(x, z, .001, 300)), key = x > -190 && z > 1200; return [key ? .95 : max(g * smo(.66, .74, N(x * .0045, z * .0024)), .2 * smo(.6, .7, fb(x, z, .003))), g * .9, key ? 0 : smo(-.5, .3, h) * smo(-20, 60, o) * (1 - g), .25] }
    },
    dc: {
      a: .1, roof: [0x7b6a60, 0x5f6266], yard: [0x4f7032, 0x64803e], wall: [0xa8604a, 0xe6e0d2, 0x9a5846, 0xd9cdb8, 0xc9b89c], leaf: [0x1f3d1a, 0x456a2a], mid: .05,
      h: (x, z, h, o) => up(h, smo(300, 1800, o) * 46 * fb(x, z, .0011) + smo(4200, 8800, -x + wob(x, z, .0005, 900)) * (90 + 420 * mtn(x, z, .0005))),
      c(x, z, h, sl, o) { const n = fb(x, z, .0013), m = N(x * .0009 + 40, z * .0009); return [smo(.55, .66, n + smo(2600, 6000, o) * .16), smo(3400, 5200, o) * smo(.4, .5, m), tw(sl, h, 3200, 6400, o) * smo(.72, .6, n), .3] }
    },
    ros: {
      a: 0, roof: [0x8a7460, 0x9a938a], yard: [0x9a8a5c, 0x8a8a52], wall: [0xe6d6b6, 0xd0b48e, 0xc9b79a, 0xefe6d2], leaf: [0x4a5a2c, 0x6f7a40], farm: [0x6f8a3c, 0xa8965a, 0x84984a, 0xb8a266], sn: 640, band: 600, no: [[-3000, 3000, -40, 40], [-40, 40, -3000, 3000]],
      h(x, z, h, o) { const m = mtn(x, z, .0009); return h * (1 - smo(1500, 3000, -x) * .9) + smo(600, 4000, o) * 26 * fb(x, z, .0006) + 760 * G(x, z, -8600, -2600, 2300, 800) * (.5 + .8 * m) + smo(9000, 12000, -x) * (160 + 700 * mtn(x, z, .0006)) },
      c(x, z, h, sl, o) { const v = smo(1300, 1700, x) * smo(5200, 4200, x) * (h < 90 ? 1 : 0); return [smo(170, 330, h) * smo(.35, .5, fb(x, z, .003)), max(v * smo(.4, .48, N(x * .0008, z * .0008 + 3)), smo(.7, .74, N(x * .0011 + 20, z * .0011)) * smo(200, 500, o) * .9), tw(sl, h, 260, 560, o) * smo(.56, .62, fb(x, z, .0026)), .6] }
    },
    rio: {
      a: .3, B: [104, 60], roof: [0xa2563a, 0x8a7a6c], yard: [0x4a6a34, 0x7a7a5c], wall: [0xeadcc8, 0xd8b498, 0xf0e8da, 0xb97a5c, 0xe0c8b0], leaf: [0x17331c, 0x35602a], mid: .12, tall: [14, 40],
      h(x, z, h, o) {
        if (h > 40) h *= lerp(1, .62 + .85 * mtn(x, z, .0021), smo(80, 700, o));
        if (z < -1000 && x < 900) h = max(h, smo(4300, 8800, -z + wob(x, z, .0007, 700)) * (90 + 1250 * mtn(x, z, .0009) ** 1.25), 70 * smo(.62, .8, fb(x, z, .0011)) * smo(400, 1500, o) * smo(500, -400, x));
        if (x > 1900) { const s = x - 2500 + wob(x, z, .0011, 420) + smo(1200, 2600, z) * -900; h = max(h, land(s, 3)); if (s > 100) h += smo(150, 900, s) * 260 * mtn(x, z, .0014) + max(dome(x, z, 3300, 300, 260, 230), dome(x, z, 3900, 1200, 420, 330), dome(x, z, 3700, -900, 300, 180)) }
        if (x < -4200 && z < 1500) h = max(h, smo(4600, 6200, -x) * smo(1400, 300, z) * (60 + 620 * mtn(x, z, .001)));
        for (const [a, b, r, H] of [[420, 3300, 170, 62], [720, 3420, 110, 40], [130, 3500, 90, 30], [2300, 3000, 200, 70]]) h = max(h, dome(x, z, a, b, r, H + 12) - 12);
        return h
      },
      c(x, z, h, sl, o) { const n = fb(x, z, .0022), f = smo(16, 40, h + 20 * n) * (1 - smo(.95, 1.3, sl)); return [f, 0, tw(sl, h, 4200, 6400, o) * smo(70, 26, h) * (x > 1900 ? smo(.4, .52, n) : 1), 1] }
    },
    syd: {
      a: .06, roof: [0xa4573c, 0x8a6c5c], yard: [0x5a7038, 0x748048], wall: [0xc9a27c, 0xe0d2b8, 0xb98a68, 0xefe6d6], leaf: [0x2c4426, 0x566a38], mid: .05,
      h(x, z, h, o) { const w = -x + wob(x, z, .0007, 900) + wob(x, z, .003, 220), e = smo(6600, 7100, w); return up(h, smo(400, 2400, o) * 34 * fb(x, z, .0014)) + e * (250 + 60 * smo(7600, 9500, w) + 70 * N(x * .0006, z * .0006) - 170 * mtn(x, z, .0011) ** 2) },
      c(x, z, h, sl, o) { const n = fb(x, z, .0017); return [max(smo(.48, .6, n), smo(130, 220, h), .8 * smo(.2, .34, sl)) * smo(1, 5, h), 0, tw(sl, h, 5200, 6800, o) * smo(.62, .5, n), .5] }
    },
    par: {
      a: .2, B: [112, 78], roof: [0x6f7780, 0x8a6e5e], yard: [0x5f7a3c, 0x7c8450], wall: [0xe2d6bc, 0xd9ccb0, 0xeee6d4, 0xcdbb9c], leaf: [0x2a4a1e, 0x55743a], farm: [0x7d9446, 0xc4ae68, 0x5f7f38, 0xb0a262], mid: .16, tall: [13, 24], no: [[950, 1170, -2460, -1200], [-2080, -1850, -1040, -800]],
      h: (x, z, h, o) => up(h, smo(600, 3200, o) * 110 * max(0, fb(x, z, .00065) - .22) + smo(1800, 4000, o) * 60 * G(x, z, -2600, 3000, 2200, 1200)),
      c(x, z, h, sl, o) { const n = fb(x, z, .0011), b = max(G(x, z, -2300, -100, 480, 1000), G(x, z, 2600, 2300, 700, 500), smo(.6, .68, n) * smo(1500, 2600, o)); return [smo(.3, .55, b), smo(3300, 4600, o + wob(x, z, .001, 700)), tw(sl, h, 3300, 5000, o + wob(x, z, .001, 600)), .2] }
    },
    cai: {
      a: .08, B: [92, 54], roof: [0xa8937a, 0x9a7c66], yard: [0x9a8a6c, 0x7f7258], wall: [0xb08a6c, 0xa67a5e, 0xc4a884, 0xb99a7c], leaf: [0x35501f, 0x5f7a34], farm: [0x5f8a34, 0x7a9a3e, 0x4f7a2e, 0x94a04e], mid: .6, tall: [13, 34],
      h(x, z, h, o) {
        if (h < -.5) return h; const s = x - 1750 + wob(x, z, .0012, 330) + wob(x, z, .006, 60), w = smo(-3200, -1800, z);
        return h + w * (smo(0, 120, s) * 62 + smo(420, 520, s + wob(x, z, .004, 90)) * 58 + smo(1500, 1640, s) * 50) * (1 - .55 * smo(.4, .8, mtn(x, z, .002))) + smo(3000, 5200, -x) * (30 + 70 * mtn(x, z, .0012))
      },
      c(x, z, h, sl, o) { const ea = smo(1600, 2000, x) * smo(-3200, -1800, z), we = smo(1300, 2300, -x + wob(x, z, .001, 400)) * smo(-2600, -900, z), d = max(ea, we); return [0, (1 - d) * smo(2300, 3000, o + wob(x, z, .001, 700)), tw(sl, h, 2300, 3300, o + wob(x, z, .0012, 500)) * (1 - d) * smo(26, 14, h), .05] }
    },
    dub: {
      a: Math.PI / 4, B: [130, 74], roof: [0xe0d6c2, 0xc9b79a], yard: [0xd4b88a, 0x9aa060], wall: [0xeee4d0, 0xe0d0b2, 0xf4efe4, 0xd9c4a0], leaf: [0x4a6230, 0x7a8a4c], band: 1200, no: [[1500, 2460, -960, -640]], mid: .02,
      h(x, z, h, o) { const t = (x + z) * Math.SQRT1_2; if (t < 700) return h; const u = N(x * .0011 + z * .0004, z * .0011 + 5), a = x + 260 * (u - .5) * 4, c = 1 - abs(2 * N(a * .0024 + z * .0009, z * .0009 - 3) - 1), d = 1 - abs(2 * N(x * .0075 + z * .003, z * .0042) - 1); return h + smo(1700, 3400, t) * (46 * c ** 1.7 + 9 * d * d) + smo(8200, 11500, t) * (120 + 520 * mtn(x, z, .0008)) },
      c(x, z, h, sl, o) { const t = (x + z) * Math.SQRT1_2; return [0, 0, t < 700 ? tw(sl, h, 1800, 3000, o) * smo(-.4, .1, h) : smo(2500, 1700, t + wob(x, z, .001, 300)) * smo(-10, 60, o) * smo(.16, .1, sl), .16] }
    },
    hk: {
      a: .12, B: [84, 60], roof: [0x9a958a, 0x87857c], yard: [0x50603c, 0x77786a], wall: [0xe4ded0, 0xd9cfc0, 0xcfd8d4, 0xe6d2c4, 0xc9d2da], leaf: [0x1c3a20, 0x3f6230], mid: .85, tall: [40, 125],
      h(x, z, h, o) {
        if (h > 50) h *= lerp(1, .66 + .8 * mtn(x, z, .0017), smo(60, 600, o));
        if (z < -2600) h = max(h, smo(5200, 7600, -z + wob(x, z, .0007, 700)) * (170 + 900 * mtn(x, z, .0008)), 4);
        if (x > 1720 && z < -1200) h = max(h, smo(1720, 3200, x) * smo(-1200, -2400, z) * (60 + 520 * mtn(x, z, .0011)));
        const I = (a, b, r, q, H) => { const s = (1 - hypot((x - a) / r, (z - b) / q)) * min(r, q) + wob(x, z, .0016, 170); return s > -120 ? land(s, 4) + smo(20, 800, s) * H * (.35 + .9 * mtn(x, z, .0014)) : -15 };
        if (x < -2400) h = max(h, I(-6900, 300, 3000, 1600, 700), I(-3300, 2600, 420, 300, 90));
        if (z > 3000) h = max(h, I(-1900, 5300, 800, 1500, 300), I(900, 6900, 500, 360, 170), I(3000, 6000, 700, 500, 200));
        if (x > 3300) h = max(h, I(5600, 1500, 1500, 2600, 330));
        return h
      },
      c(x, z, h, sl, o) { const n = fb(x, z, .0024); return [smo(.36, .54, n + smo(260, 60, h) * .16) * smo(8, 22, h), 0, tw(sl, h, 5200, 7000, o) * smo(46, 20, h) * smo(.36, .46, n + .1), 1] }
    },
    sha: {
      a: .05, B: [124, 80], roof: [0x8a5a48, 0x7f8890], yard: [0x54683a, 0x77806a], wall: [0xd9cbb4, 0xc4a894, 0xe4ddd0, 0xb9c0c2, 0xcfa28a], leaf: [0x2c4a24, 0x557038], farm: [0x6f8a44, 0x86985a, 0x5c7a40, 0x9aa070], mid: .5, tall: [18, 62], band: 1500,
      h: (x, z, h) => h,
      c: (x, z, h, sl, o) => [.7 * smo(.68, .74, fb(x, z, .003)), smo(4200, 5600, o + wob(x, z, .001, 900)), tw(sl, h, 4200, 5800, o + wob(x, z, .001, 900)), .1]
    },
    lon: {
      a: .12, B: [112, 52], roof: [0x6d6258, 0x8a5a48, 0x5b616b], yard: [0x4f7038, 0x5f7a40], wall: [0xb79a62, 0x9c5a44, 0xe6e0d2, 0xa98a5c, 0xcabb98, 0x8f5a48], leaf: [0x25411f, 0x4d6e30], farm: [0x5f7f38, 0x74904a, 0x4f7034, 0x8a9a54], mid: .1, tall: [12, 30], band: 1300, sn: 3000,
      // a wide basin: low wooded heights to the north, a longer ridge to the south, the flat river plain between them
      h(x, z, h, o) { if (h < -.2) return h; const n = -z - 1700 + wob(x, z, .001, 260), q = z - 2300 + wob(x, z, .0009, 320); return up(h, smo(200, 2600, n) * (52 + 60 * fb(x, z, .0012)) + smo(300, 3400, q) * (46 + 70 * fb(x + 700, z, .001)) + 8 * fb(x, z, .0016)) },
      c(x, z, h, sl, o) { const n = fb(x, z, .0026), p = smo(.655, .7, n); return [p * .75 + .2 * smo(70, 110, h) * smo(.5, .6, n), smo(6800, 8600, o + wob(x, z, .001, 900)) * .9, tw(sl, h, 6400, 8600, o + wob(x, z, .001, 900)) * (1 - p), .15] }
    },
    tok: {
      a: .1, B: [76, 46], roof: [0x5f6a74, 0x7a6a60], yard: [0x7a8268, 0x8a897e], wall: [0xd9d6cc, 0xc9c4b8, 0xe6e2d8, 0xb9b4aa, 0xcfc0ac], leaf: [0x1f3f24, 0x47682f], farm: [0x6d8a4c, 0x7f9a58, 0x5f7f44, 0x94a06a], mid: .2, tall: [12, 34], band: 1100, sn: 1100,
      h(x, z, h, o) { h = up(h, smo(5000, 8600, -x + wob(x, z, .0007, 800)) * (110 + 900 * mtn(x, z, .00075))); if (z > 2600) { const s = min(z - 5600 - x * .1 + wob(x, z, .001, 500), 12000); h = max(h, land(s)); if (s > 200) h += smo(300, 2500, s) * 260 * mtn(x, z, .0011) } return h },
      c(x, z, h, sl, o) { const n = fb(x, z, .0024); return [max(smo(24, 90, h) * smo(.25, .4, n), .7 * smo(.68, .74, n)), smo(5200, 6600, o) * .4, tw(sl, h, 6000, 8400, o) * smo(90, 34, h), .2] }
    },
    ny: {
      a: .35, B: [130, 74], roof: [0x6a605a, 0x7f7a74], wall: [0xa8604a, 0x93604a, 0xd8c8ac, 0xe4ddce, 0xb09a80], leaf: [0x23411d, 0x4c6c2d], mid: .22, tall: [12, 30],
      // s: metres inland of the far shore. West: a rock wall and the plateau behind it. East and south-east: a flat island. North: low rocky hills. Due south: the way out to the ocean
      m(x, z, s) {
        const a = Math.atan2(z, x), out = smo(.3, .17, abs(a - 1.72)); let h = s < 60 ? -3 + 5 * smo(0, 60, s) : 2; if (s < 0) h = max(-15, -3 + s * .1);
        const W = smo(300, -300, x) * smo(1500, 300, z), f = wob(x, z, .004, 26);
        h += W * (52 * smo(96, 128, s + f) + 26 * smo(150, 700, s) * fb(x, z, .0013) - 46 * smo(900, 1900, s) + smo(3600, 5600, s) * (60 + 210 * mtn(x, z, .0007)));
        h += smo(-500, -1500, z) * (1 - W) * smo(120, 900, s) * (20 + 70 * mtn(x, z, .0015)) + smo(2500, 6000, s) * 40 * fb(x, z, .0009);
        return lerp(h, -12, out * smo(-200, 0, s))
      },
      c(x, z, h, sl, s) { const n = fb(x, z, .0014); return [max(smo(.46, .58, n + smo(2500, 5500, s) * .12), smo(.3, .6, sl)) * smo(1.5, 4, h), 0, smo(-20, 60, s) * smo(6500, 3200, s) * smo(.62, .5, n) * smo(.3, .2, sl) * smo(.5, 1.5, h), .3] }
    },
    chi: {
      a: 0, B: [122, 66], roof: [0x6f625a, 0x7a7672], wall: [0xa8604a, 0x9a5a44, 0xc9a07c, 0xd8c8ac, 0x8a5644], leaf: [0x2a4a20, 0x55722f], farm: [0x7d9446, 0xb8a45c, 0x5f7f38, 0xa8964e], mid: .1, tall: [10, 22],
      m(x, z, s) { const e = smo(-900, 300, x + wob(x, z, .001, 200)); let h = s < 60 ? -3 + 4.4 * smo(0, 60, s) : 1.4; if (s < 0) h = max(-15, -3 + s * .1); return lerp(h + smo(500, 4000, s) * 14 * fb(x, z, .0008), -13, e) },
      c(x, z, h, sl, s) { const n = fb(x, z, .0014); return [smo(.6, .68, n) * .9, smo(3600, 5400, s), smo(-20, 60, s) * smo(5400, 3400, s) * smo(.5, 1.2, h), .2] }
    }
  };
  const Q = { ...DEF, ...(L[id] || { h: (x, z, h) => h, c: () => [0, 0, 0, 0] }) }, ca = cos(Q.a), sa = sin(Q.a), [BX, BZ] = Q.B, NL = max(3, Math.round((BX - 11) / (Q.mid > .4 ? 21 : 15.5))), LW = (BX - 11) / NL, LD = (BZ - 11) / 2;
  const height = (x, z, h) => { const o = max(abs(x), abs(z)) - HALF; return o <= 0 || !Q.h ? h : Q.h(x, z, h, o) };
  const cov4 = (x, z, h, sl, o) => { const c = Q.c(x, z, h, sl, o ?? max(abs(x), abs(z)) - HALF); return [clamp(c[0], 0, 1), clamp(c[1], 0, 1), clamp(c[2], 0, 1), 1 - clamp(c[3], 0, 1)] };

  /* ───── the painted cover, for the ground shader. cv = forest, fields, town, 1 - scrub ───── */
  const c3 = h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})` }, f1 = v => v.toFixed(3);
  let R1 = 1e5; // houses stand up to here (metres from the middle, square); beyond it they are painted
  const uR = { value: 1e5 };
  const glsl = {
    head: `varying vec4 vCv;uniform float ldR;float gTw=0.;
  vec2 ldQ(vec2 p){return vec2(${f1(ca)}*p.x+${f1(sa)}*p.y,-${f1(sa)}*p.x+${f1(ca)}*p.y);}
  vec3 ldC(vec3 c0,vec2 p,float px,float hgt,vec3 nw){vec3 col=c0;float nb=vn(p*.012+3.)*.6+vn(p*.051+8.)*.4,big=vn(p*.0021+5.),e=(nb-.5)*.55;
   float sc=1.-vCv.w;if(sc>.02){float fb_=smoothstep(1.5,9.,px),b=vn(p*.31+vn(p*.083)*2.)*.46+vn(p*.97+4.)*.32+mix(vn(p*2.9),.5,smoothstep(.2,.9,px))*.22,k=mix(smoothstep(.5,.59,b+.26*(vn(p*.019)-.5)),.42*smoothstep(.2,.8,vn(p*.019)*.6+vn(p*.06)*.4),fb_);col=mix(col,${c3(Q.leaf[1])}*(.45+.5*b),k*sc*.8);col*=.86+.28*big;}
   float fm=smoothstep(.36,.6,vCv.y+e);if(fm>.01){vec2 q=ldQ(p);q+=26.*vec2(vn(p*.0016),vn(p*.0016+7.));vec2 B=vec2(230.,150.);q.x+=B.x*.5*mod(floor(q.y/B.y),2.);vec2 i=floor(q/B),g=mod(q,B);float a=h1(i+2.),b=h1(i+9.);
     vec3 f=a<.34?${c3(Q.farm[0])}:a<.56?${c3(Q.farm[1])}:a<.8?${c3(Q.farm[2])}:${c3(Q.farm[3])};f*=.8+.4*b;float ang=b>.5?q.x:q.y;f*=1.+.16*sin(ang*.9)*(1.-smoothstep(.6,2.5,px));f*=.88+.24*vn(p*.03);
     float ed=min(min(g.x,B.x-g.x),min(g.y,B.y-g.y)),hd=1.-smoothstep(3.,3.+max(px,2.),ed-3.*vn(p*.09));f=mix(f,${c3(Q.leaf[0])},hd*step(.3,h1(i+4.))*.85);col=mix(col,f,fm);}
   float wd=smoothstep(.34,.56,vCv.x+e);if(wd>.01){float a=vn(p*.17+vn(p*.05)*2.),b=vn(p*.41+7.),k=smoothstep(2.5,9.,px),c=mix(smoothstep(.22,.8,a*.62+b*.38),.5,k),g=vn(p*.009+2.);vec3 w=mix(${c3(Q.leaf[0])},${c3(Q.leaf[1])},clamp(c*.85+(g-.5)*.5,0.,1.))*(.62+.5*c)*(.84+.3*big);w*=.86+.3*vn(p*.033);{float nr=1.-smoothstep(.06,.9,px),l1=vn(mat2(.8,.6,-.6,.8)*p*1.9+vn(p*.6)*2.),l2=mix(vn(mat2(.5,.866,-.866,.5)*p*4.7+l1*2.),.5,smoothstep(.05,.22,px));w*=mix(1.,.45+.75*l1+.4*l2,nr);w=mix(w,vec3(.16,.115,.07)*(.6+.8*l2),nr*smoothstep(.52,.72,vn(p*.55+4.)*.7+l1*.3)*.8);}col=mix(col,w,wd);}
   float tn=smoothstep(.3,.6,vCv.z+e*.7)*(1.-smoothstep(.55,.8,wd));if(tn>.01){vec2 q=ldQ(p),B=vec2(${f1(BX)},${f1(BZ)}),i=floor(q/B),g=mod(q,B)-5.5,I=B-11.;float far=1.-smoothstep(5.,17.,px),h=h1(i+3.),pk=step(.94,h);
     vec3 yd=mix(${c3(Q.yard[0])},${c3(Q.yard[1])},vn(p*.06))*(.75+.5*vn(p*.3));yd=mix(yd,${c3(Q.leaf[1])}*(.55+.5*vn(p*1.7)),smoothstep(.55,.64,vn(p*.17+3.+vn(p*.7))*.62+vn(p*.83)*.26+vn(p*2.3)*.12));
     vec2 l=vec2(g.x/${f1(LW)},g.y/${f1(LD)}),li=floor(l)+i*vec2(17.,3.),f=(fract(l)-.5)*vec2(${f1(LW)},${f1(LD)});float ha=h1(li),hb=h1(li+5.);vec2 hs=vec2(${f1(LW * .37)},${f1(LD * .3)})*(.85+.3*hb),d=abs(f)-hs;float a_=max(px,.4),rf=(1.-smoothstep(-a_,a_,max(d.x,d.y)))*step(.08,ha)*(1.-pk);
     vec3 rc=mix(${c3(Q.roof[0])},${c3(Q.roof[1])},step(.52,hb))*(.7+.55*ha)*(f.y>0.?1.1:.82);float R=smoothstep(ldR-60.,ldR+60.,max(abs(p.x),abs(p.y)));vec3 t=mix(yd,rc,rf*R);
     float st=max(max(-g.x,g.x-I.x),max(-g.y,g.y-I.y));t=mix(t,vec3(.085,.083,.08),smoothstep(-.6,.6+px*.5,st));t=mix(t,vec3(.27,.26,.24),(1.-smoothstep(.0,1.3+px*.4,abs(st+.9)))*.6*far);
     vec3 av=mix(mix(yd,mix(${c3(Q.roof[0])},${c3(Q.roof[1])},.5)*.92,.42),vec3(.11),.2)*(.72+.56*h);t=mix(av,t,far);
     col=mix(col,t,tn);vec2 lq=q/21.,lf=fract(lq)-.5;float lh=h1(floor(lq)+1.),lp=step(.42,lh)*(1.-smoothstep(.05,.13+px*.02,length(lf+(vec2(lh,h1(floor(lq)+6.))-.5)*.5)));gTw=tn*mix(.055*(.5+h),lp*1.5,far);}
   ${Q.sn ? `{float s=smoothstep(${f1(Q.sn)},${f1(Q.sn * 1.16)},hgt+130.*(nb-.5)-160.*(1.-nw.y));col=mix(col,vec3(.72,.77,.84),s);}` : ''}
   return col;}`,
    // open ground between buildings: worn, weedy and uneven rather than one flat colour
    yard: `vec3 ldY(vec3 c,vec2 p,float px){float a=vn(p*.045+11.)*.6+vn(p*.16)*.4,b=vn(p*.37+vn(p*.1)*2.)*.5+vn(p*1.2)*.3+mix(vn(p*3.3),.5,smoothstep(.2,.9,px))*.2;c*=.62+.42*a;c=mix(c,c*vec3(1.05,.86,.72),smoothstep(.55,.75,a));return mix(c,${c3(Q.leaf[1])}*(.5+.7*b),smoothstep(.56,.66,b+.2*(a-.5))*.75);}`,
    // bare rock on steep faces: layered in dry country, streaked where it is wet; loose stone below it
    rock: ({ lv: 'vec3 ldRk(vec2 p,float y,float n){float b=vn(vec2(y*.045+vn(p*.004)*2.,1.));vec3 c=mix(vec3(.30,.155,.10),vec3(.50,.36,.25),smoothstep(.35,.7,b));if(p.x>-3000.)c=mix(c,vec3(.24,.18,.135),.75);return c*(.65+.6*n);}', cai: 'vec3 ldRk(vec2 p,float y,float n){float b=vn(vec2(y*.13+vn(p*.01),1.));return mix(vec3(.44,.34,.22),vec3(.62,.52,.37),b)*(.7+.5*n);}' }[id]) || `vec3 ldRk(vec2 p,float y,float n){float b=vn(vec2((p.x+p.y)*.06,y*.03))*.5+vn(vec2(y*.11+vn(p*.02),2.))*.5;float f=vn(vec2((p.x-p.y)*.5,y*.7))*.6+vn(vec2((p.x+p.y)*1.7,y*2.1))*.4;return RKC*(.42+.45*n+.35*b+.35*f)*(1.-.45*smoothstep(.36,.28,f));}`
  };

  /* ───── the mesh out to the horizon: fine beside the map, coarser with distance ───── */
  let gr = null;
  function mesh(gnd, edge, mat, scene, so) {
    const c = [], out = []; for (let v = ISLE, s = 22; v < FAR; v += s, s = min(360, s * 1.05)) out.push(v); out.push(FAR);
    for (let i = out.length - 1; i > 0; i--)c.push(-out[i]); for (let v = -ISLE; v < ISLE; v += 20)c.push(v); c.push(...out);
    const n = c.length, H = new Float32Array(n * n), p = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), cv = new Float32Array(n * n * 4), IN = v => abs(v) < ISLE - .5;
    for (let j = 0; j < n; j++)for (let i = 0; i < n; i++) { const x = c[i], z = c[j], o = i + j * n, ins = IN(x) && IN(z), on = !ins && abs(x) < ISLE + 1 && abs(z) < ISLE + 1; H[o] = ins ? edge(x, z) - 14 : on ? edge(x, z) : gnd(x, z) }
    for (let j = 0; j < n; j++)for (let i = 0; i < n; i++) {
      const o = i + j * n, x = c[i], z = c[j], a = max(0, i - 1), b = min(n - 1, i + 1), d = max(0, j - 1), e = min(n - 1, j + 1), ins = IN(x) && IN(z); let sx, sz;
      if (abs(x) < ISLE + 1 && abs(z) < ISLE + 1) { const g = (X, Z) => edge(clamp(X, -ISLE, ISLE - .1), clamp(Z, -ISLE, ISLE - .1)), X = clamp(x, 10 - ISLE, ISLE - 10), Z = clamp(z, 10 - ISLE, ISLE - 10); sx = (g(X + 10, z) - g(X - 10, z)) / 20; sz = (g(x, Z + 10) - g(x, Z - 10)) / 20 }
      else { sx = (H[b + j * n] - H[a + j * n]) / (c[b] - c[a]); sz = (H[i + e * n] - H[i + d * n]) / (c[e] - c[d]); if (abs(z) < ISLE && abs(x) < ISLE + 30) sx = 0; if (abs(x) < ISLE && abs(z) < ISLE + 30) sz = 0 }
      const l = hypot(sx, 1, sz), y = ins ? edge(x, z) : H[o]; p[o * 3] = x; p[o * 3 + 1] = H[o]; p[o * 3 + 2] = z; nor[o * 3] = -sx / l; nor[o * 3 + 1] = 1 / l; nor[o * 3 + 2] = -sz / l; cv.set(cov4(x, z, y, hypot(sx, sz), so && so(x, z)), o * 4)
    }
    gr = { c, n, H, cv }; const P = new T.BufferAttribute(p, 3), Nn = new T.BufferAttribute(nor, 3), C = new T.BufferAttribute(cv, 4), S = [[], [], [], [], [], [], [], []];
    // eight wedges, so that what is behind him is not drawn. One row of squares runs down under the fine ground, so no crack shows
    for (let j = 0; j < n - 1; j++)for (let i = 0; i < n - 1; i++) { const x = (c[i] + c[i + 1]) / 2, z = (c[j] + c[j + 1]) / 2; if (max(abs(x), abs(z)) < ISLE - 20) continue; const a = i + j * n, b = a + 1, d = a + n, f = d + 1; if (H[a] < -9 && H[b] < -9 && H[d] < -9 && H[f] < -9) continue; const w = S[floor((Math.atan2(z, x) / Math.PI + 1) * 4) & 7]; abs(H[a] - H[f]) < abs(H[b] - H[d]) ? w.push(a, d, f, a, f, b) : w.push(a, d, b, b, d, f) }
    for (const ix of S) { if (!ix.length) continue; const g = new T.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', Nn); g.setAttribute('cov', C); g.setIndex(ix); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, h = 0; for (const q of ix) { x0 = min(x0, p[q * 3]); x1 = max(x1, p[q * 3]); z0 = min(z0, p[q * 3 + 2]); z1 = max(z1, p[q * 3 + 2]); h = max(h, p[q * 3 + 1]) } g.boundingSphere = new T.Sphere(new T.Vector3((x0 + x1) / 2, h / 2, (z0 + z1) / 2), hypot(x1 - x0, h, z1 - z0) / 2); const m = new T.Mesh(g, mat); m.renderOrder = 2; m.receiveShadow = false; m.userData.ld = 2; scene.add(m) }
  }
  // height, slope and cover anywhere on that mesh, without working it out again
  const ix_ = v => { let a = 0, b = gr.n - 2; while (a < b) { const m = (a + b + 1) >> 1; gr.c[m] <= v ? a = m : b = m - 1 } return a };
  const at = (x, z) => { const i = ix_(x), j = ix_(z), { c, n, H, cv } = gr, u = (x - c[i]) / (c[i + 1] - c[i]), v = (z - c[j]) / (c[j + 1] - c[j]), o = i + j * n, m = (g, s, q) => lerp(lerp(g[o * s + q], g[(o + 1) * s + q], u), lerp(g[(o + n) * s + q], g[(o + n + 1) * s + q], u), v); return { h: m(H, 1, 0), sl: hypot(H[o + 1] - H[o], 0) / (c[i + 1] - c[i]) + abs(H[o + n] - H[o]) / (c[j + 1] - c[j]), f: m(cv, 4, 0), y: m(cv, 4, 1), t: m(cv, 4, 2) } };

  /* ───── what stands up from it: clumps of wood, and houses on the painted lots ───── */
  const noW = (x, z) => Q.no.some(q => x > q[0] && x < q[1] && z > q[2] && z < q[3]);
  // o: tint, merge, leafM, S (seeded chance), free(x,z), sample(x,z) for lands without the mesh above
  function cover(scene, o) {
    const { tint, merge, leafM, S, nt, touch } = o, smp = o.sample || at, R0 = o.r0 ?? HALF + 26, out = [];
    const put = (g, mat, l, col) => { const by = [...Array(8)].map(() => []); for (const q of l) by[floor((Math.atan2(q[2], q[0]) / Math.PI + 1) * 4) % 8].push(q); const M = new T.Matrix4(), q4 = new T.Quaternion(), U = new T.Vector3(0, 1, 0), P = new T.Vector3(), s3 = new T.Vector3(), C = new T.Color(); for (const s of by) { if (!s.length) continue; const m = new T.InstancedMesh(g, mat, s.length); s.forEach((q, i) => { M.compose(P.set(q[0], q[1], q[2]), q4.setFromAxisAngle(U, q[3]), s3.set(q[4], q[5], q[6])); m.setMatrixAt(i, M); m.setColorAt(i, col(C, q)) }); m.computeBoundingSphere(); m.castShadow = false; m.receiveShadow = false; m.renderOrder = 2; m.userData.ld = 1; scene.add(m); out.push(m) } };
    // woods
    { const g = clump(tint, merge, 0, 3), l = [], cap = touch ? 1800 : 4400; let s = 27; const R9 = R0 + (R0 ? 3300 : 5600); for (let r = R0; r < R9; r += s) { s = 25 + (r - R0) * .024; for (let e = 0; e < 4; e++)for (let u = -r; u < r; u += s) { const w = u + S(-.6 * s, 1.6 * s), v = max(R0, r + S(-.9 * s, 1.9 * s)), [x, z] = [[w, -v], [v, w], [-w, v], [-v, -w]][e], c = smp(x, z); if (c.h < .8 || c.sl > 1.35 || c.f < .3 + S(0, .3) || noW(x, z) || o.free && !o.free(x, z)) continue; const k_ = s / 25 * S(.8, 1.25); l.push([x, c.h - 1.2 - c.sl * 5 * k_, z, S(0, 6.3), k_, S(.75, 1.25) * (1 + (k_ - 1) * .35), k_, v]) } } while (l.length > cap) l.splice(floor(S(l.length * .35, l.length)), 1); const A = new T.Color(Q.leaf[1]).multiplyScalar(1.25), F_ = (C, q) => C.copy(A).multiplyScalar(S(.72, 1.2)).multiply(new T.Color(S(.9, 1.15), 1, S(.85, 1.05))); const nr = R0 + (o.grp ? 55 : 0); if (o.grp) put(o.grp, leafM, l.filter(q => q[7] < nr), F_); put(clump(tint, merge, 1, 4), leafM, l.filter(q => q[7] >= nr && q[7] < nr + 170), F_); put(g, leafM, l.filter(q => q[7] >= nr + 170), F_); out.wood = l.length }
    // houses
    { const g = house(tint, merge), fl = block(tint, merge), l = [], t = [], cap = touch ? 2500 : 8000, R = R0 + (R0 ? Q.band : 4600), n = Math.ceil(R * 1.45 / min(BX, BZ)); const C_ = [];
      for (let j = -n; j <= n; j++)for (let i = -Math.ceil(R * 1.45 / BX); i <= Math.ceil(R * 1.45 / BX); i++) { const u = (i + .5) * BX, v = (j + .5) * BZ, x = ca * u - sa * v, z = sa * u + ca * v, r = max(abs(x), abs(z)); if (r < R0 + 20 || r > R) continue; const c = smp(x, z); if (c.t < .4 || c.h < -.15 || c.sl > .26 || c.f > .5) continue; C_.push([r, i, j]) }
      C_.sort((a, b) => a[0] - b[0]); R1 = R; for (const [r, i, j] of C_) { if (l.length + t.length > cap) { R1 = r; break } if (S(0, 1) < .06) continue; for (let a = 0; a < NL; a++)for (let b = 0; b < 2; b++) { if (S(0, 1) < .07) continue; const u = i * BX + 5.5 + (a + .5) * LW, v = j * BZ + 5.5 + (b + .5) * LD, x = ca * u - sa * v, z = sa * u + ca * v; if (max(abs(x), abs(z)) < R0 || noW(x, z) || o.freeH && !o.freeH(x, z)) continue; const c = smp(x, z); if (c.h < -.15) continue; const big = S(0, 1) < Q.mid, w = LW * S(.68, .84), d = LD * (big ? S(.55, .72) : S(.42, .6)); (big ? t : l).push([x, c.h - 2 - c.sl * 6, z, -Q.a + (S(0, 1) < .5 ? Math.PI : 0), w, big ? S(...Q.tall) + 2 : S(5.6, 8) + 2, d]) } }
      const wc = Q.wall.map(h => new T.Color(h)), cf = C => C.copy(wc[floor(S(0, wc.length)) % wc.length]).multiplyScalar(S(.72, .98)), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 }); m.onBeforeCompile = s => { s.uniforms.nt = nt; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 lP,lN;flat varying float lS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nlP=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));lN=normal;lS=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float nt;varying vec3 lP,lN;flat varying float lS;float lE=0.;float lh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`).replace('#include <color_fragment>', `#include <color_fragment>
{if(vColor.r+vColor.g+vColor.b<.004)diffuseColor.rgb=mix(${c3(Q.roof[0])},${c3(Q.roof[1])},step(.52,lS))*(.75+.5*fract(lS*7.));else if(abs(lN.y)<.4){vec2 u=vec2(abs(lN.x)>.5?lP.z:lP.x,lP.y-2.2)/vec2(3.1,3.1),f=fract(u),w=fwidth(u);float a=max(w.x,w.y),o=smoothstep(.26,.32,f.x)*smoothstep(.74,.68,f.x)*smoothstep(.28,.34,f.y)*smoothstep(.8,.74,f.y);o=mix(o,.2,smoothstep(.25,.8,a));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.085,.1),o*.8);float L_=step(.52,lh(floor(u)+floor(lS*97.)));lE=o*mix(L_,.45,smoothstep(.25,.8,a));}}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.62,.28)*lE*nt*.8;') };
      put(g, m, l, cf); put(fl, m, t, cf); out.house = l.length + t.length; uR.value = R1 }
    return out
  }
  // five rough crowns grown together, about 26 m across, dark inside
  const clump = (tint, merge, D = 0, m = 5) => merge([[0, 7, 0, 8.8], [8, 5.6, 3.8, 7.4], [-7.2, 6.4, -4.5, 7.8], [-3.5, 5, 7.8, 7], [3, 5, -9, 6.4]].slice(0, m).map(([x, y, z, r], n) => { const g = tint(new T.IcosahedronGeometry(1, D), 0xffffff), p = g.attributes.position, c = g.attributes.color, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k_ = r * (.86 + .3 * N(X * 2.3 + n * 5 + 20, Z * 2.3 + Y * 2 + 20)); p.setXYZ(i, x + X * k_, max(0, y + Y * k_ * (.8 + .5 * N(X * 3 + n * 3 + 70, Z * 3 + 70))), z + Z * k_); const q = .3 + .75 * clamp((Y + .6) / 1.5, 0, 1) + .12 * (N(X * 5 + n + 9, Z * 5 + 9) - .5); c.setXYZ(i, .88 * q, q, .72 * q); nn.setXYZ(i, X, Y * .9 + .25, Z) } return g }));
  // the same footprint as real trees: seven of the city's own, coloured so that the clump's tint gives their usual green
  const group = (g0, merge) => { const A = new T.Color(Q.leaf[1]); return merge([[0, 0, 1.5], [8, 3, 1.25], [-7.5, -4, 1.4], [3, -9, 1.2], [-5, 8, 1.3], [11, -5, 1], [4.5, 10, 1.1]].slice(0, 5).map(([x, z, s], i) => { const g = (g0.index ? g0.toNonIndexed() : g0.clone()).scale(s, s * (.9 + .07 * i), s).rotateY(i * 1.9).translate(x, 0, z), c = g.attributes.color; for (let j = 0; j < c.count; j++)c.setXYZ(j, c.getX(j) * 1.7 / A.r, c.getY(j) * 1.7 / A.g, c.getZ(j) * 1.7 / A.b); return g })) };
  const house = tint => { const P = [[-.5, 0, .5], [.5, 0, .5], [.5, .62, .5], [-.5, .62, .5], [.5, 0, -.5], [-.5, 0, -.5], [-.5, .62, -.5], [.5, .62, -.5], [.56, .57, .58], [-.56, .57, .58], [.56, .57, -.58], [-.56, .57, -.58], [.56, 1, 0], [-.56, 1, 0]], F = [[0, 1, 2], [0, 2, 3], [4, 5, 6], [4, 6, 7], [1, 4, 7], [1, 7, 2], [5, 0, 3], [5, 3, 6], [2, 7, 12], [6, 3, 13], [9, 8, 12], [9, 12, 13], [10, 11, 13], [10, 13, 12]], g = new T.BufferGeometry(), c = []; g.setAttribute('position', new T.Float32BufferAttribute(F.flatMap(f => f.flatMap(i => P[i])), 3)); F.forEach((f, i) => { const v = i < 10 ? 1 : 0; for (let q = 0; q < 9; q++)c.push(v) }); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g };
  const block = () => { const g = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0).toNonIndexed(), n = g.attributes.normal, c = []; for (let i = 0; i < n.count; i++) { const v = n.getY(i) > .5 ? 0 : 1; c.push(v, v, v) } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g };

  /* ───── plants near by ───── */
  // Monterey cypress and stone pine: a trunk that forks low, bent limbs, and flat pads of dark foliage one above another. [near, middle, far]
  const PAD = [[-2.05, 4.55, .5, 1.75], [1.95, 4.75, -.7, 1.7], [.2, 5.0, 1.95, 1.6], [-.5, 5.25, -1.85, 1.6], [-1.1, 5.95, -.2, 1.75], [1.15, 6.15, .55, 1.65], [.05, 6.95, -.1, 1.5]];
  const umbrella = (tint, merge) => [2, 1, 0].map(d => {
    const L_ = [], P = d == 0 ? [[-1.7, 4.8, .3, 2.1], [1.7, 5.05, -.3, 2.1], [0, 6.35, 0, 2.3]] : d == 1 ? [[-1.75, 4.65, .4, 2], [1.65, 5.1, -.35, 2.05], [0, 6.4, 0, 2.05]] : PAD;
    P.forEach(([x, y, z, r], n) => { const g = tint(new T.IcosahedronGeometry(1, d == 2 && n > 3 ? 2 : min(d, 1)), 0xffffff), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), b = d ? N(X * 2.6 + n * 9 + 30, Z * 2.6 + 30) : .5, k_ = r * (.8 + .42 * b), bump = d == 2 ? .16 * sin(X * 9 + n) * sin(Z * 9 + n * 2) : 0; p.setXYZ(i, x + X * k_, y + (Y > 0 ? Y * (.55 + .3 * b) + bump * Y : Y * .2) * (d ? 1 : 1.25), z + Z * k_ * .94); const q = clamp(.42 + .5 * Y + .16 * (b - .5) + .1 * hypot(X, Z), .16, 1.05); c.setXYZ(i, .095 * q, .175 * q, .052 * q) } g.computeVertexNormals(); smooth(g); L_.push(g) });
    const s = [7, 5, 3][2 - d], limb = (a, b, r0, r1) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), D = B.clone().sub(A), l = D.length(), g = new T.CylinderGeometry(r1, r0, l, s, 1, true).translate(0, l / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), D.normalize())); g.translate(...a); L_.push(tint(g, 0x5a4a3c)) };
    limb([0, -.3, 0], [.12, 1.7, .05], .34, .25); if (d < 2) { limb([.12, 1.7, .05], [-1.5, 4.7, .3], .2, .1); limb([.12, 1.7, .05], [1.4, 4.9, -.3], .2, .1) } else { const f1_ = [-.75, 3.3, .15], f2 = [.85, 3.5, -.1]; limb([.12, 1.65, .05], f1_, .22, .16); limb([.12, 1.65, .05], f2, .22, .16); limb(f1_, [-1.95, 4.5, .5], .13, .06); limb(f1_, [-1, 5.8, -.2], .13, .06); limb(f2, [1.85, 4.7, -.65], .13, .06); limb(f2, [1.05, 6, .5], .13, .06); limb(f1_, [-.45, 5.2, -1.7], .1, .05); limb(f2, [.2, 4.95, 1.8], .1, .05); limb(f2, [.1, 6.8, -.1], .1, .05) }
    return merge(L_.map(g => g.index ? g.toNonIndexed() : g))
  });
  // give corners that touch one shared normal, so few triangles still look round
  const smooth = g => { const p = g.attributes.position, n = g.attributes.normal, m = new Map(), K = i => Math.round(p.getX(i) * 50) + '_' + Math.round(p.getY(i) * 50) + '_' + Math.round(p.getZ(i) * 50); for (let i = 0; i < p.count; i++) { const q = m.get(K(i)) || [0, 0, 0]; q[0] += n.getX(i); q[1] += n.getY(i); q[2] += n.getZ(i); m.set(K(i), q) } for (let i = 0; i < p.count; i++) { const q = m.get(K(i)), l = hypot(...q) || 1; n.setXYZ(i, q[0] / l, q[1] / l, q[2] / l) } return g };
  const bush = (tint, merge) => [1, 0].map(d => merge([[0, .5, 0, .95], [.85, .38, .3, .7], [-.6, .4, .55, .75], [.1, .35, -.8, .7]].slice(0, d ? 4 : 2).map(([x, y, z, r], n) => { const g = tint(new T.IcosahedronGeometry(1, d), 0xffffff), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k_ = r * (.8 + .4 * N(X * 3 + n * 7 + 40, Z * 3 + Y * 2 + 40)); p.setXYZ(i, x + X * k_, max(-.3, y + Y * k_ * .8), z + Z * k_); const q = .35 + .7 * clamp((Y + .5) / 1.4, 0, 1); c.setXYZ(i, .115 * q, .19 * q, .055 * q) } g.computeVertexNormals(); return smooth(g) })));
  // a clump of flowers over low leaves (white, so the pool's tint is the flower), and a length of clipped hedge
  const flower = (tint, merge) => [6, 3].map(m => merge([...Array(m)].map((_, i) => { const a = i * 2.4, q = i ? .34 : 0, g = tint(new T.OctahedronGeometry(m > 3 ? .17 : .27, 0).scale(1, .55, 1).translate(cos(a) * q, .34 + .05 * (i % 3), sin(a) * q), 0xffffff); return g.index ? g.toNonIndexed() : g }).concat([(() => { const g = tint(new T.ConeGeometry(.6, .34, 5, 1, true).translate(0, .15, 0), 0x2c4a1c); return g.index ? g.toNonIndexed() : g })()])));
  const hedge = (tint, merge) => [2, 1].map(m => { const g = tint(new T.BoxGeometry(2.3, 1, .95, m * 3, m, m).translate(0, .45, 0), 0xffffff), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), b = N(X * 2.1 + 60, Z * 3 + Y * 3 + 60) - .5; p.setXYZ(i, X, Y + (Y > .5 ? b * .12 : 0), Z * (1 + b * .22)); const q = .45 + .6 * clamp(Y, 0, 1) + .2 * b; c.setXYZ(i, .1 * q, .18 * q, .05 * q) } g.computeVertexNormals(); return g });
  const stone = tint => [1, 0].map(d => { const g = tint(new T.IcosahedronGeometry(1, d), 0xffffff), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k_ = .72 + .5 * N(X * 1.7 + 50, Z * 1.7 + Y * 1.3 + 50); p.setXYZ(i, X * k_ * 1.15, Y * k_ * .7, Z * k_ * .95) } g.computeVertexNormals(); return g });
  const snap = (x, z) => { const u = ca * x + sa * z, v = -sa * x + ca * z, i = floor(u / BX), j = floor(v / BZ), U = i * BX + 5.5 + (clamp(floor((u - i * BX - 5.5) / LW), 0, NL - 1) + .5) * LW, V = j * BZ + 5.5 + (clamp(floor((v - j * BZ - 5.5) / LD), 0, 1) + .5) * LD; return [ca * U - sa * V, sa * U + ca * V] };
  return { snap, height, cov4, glsl, uR, mesh, at, cover, umbrella, bush, stone, flower, hedge, Q, m: Q.m, FAR, clump, group, mtn }
}
