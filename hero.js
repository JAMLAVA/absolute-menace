// The player's body in the live game: dresses the artist-made hero from the editor's settings and moves him from what the player is doing.
import * as T from 'three';
import { maskGeo, maskMat } from './masks.js?v=8';
import { people, moves } from './clothes.js?v=48';
import { loadPack, makeHero } from './newhero.js?v=91';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), cl = T.MathUtils.clamp, ease = (k, dt) => 1 - Math.exp(-k * dt), SZ = 1.06, FEET = -1.045;
let packP = null; export const load = () => packP || (packP = loadPack(window.PACK_BASE || 'hero/'));

export async function start(G) {
  const P = G.P, H = G.hero, SC = H.g.parent, pack = await load(), chars = {};
  const X = V(), Y = V(), Z = V(), F = V(), a = V(), b = V(), c = V(), d = V(), q = new T.Quaternion(), qa = new T.Quaternion(), down = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), UP = V(0, 1, 0);
  // the old figure only stays as a source of numbers (health glow, look angle); nothing of it is drawn
  const oldCape = H.cape; SC.remove(oldCape); for (const o of [...H.g.children]) H.g.remove(o);
  let C = null, L_ = G.look_, vis = true; const hd = new T.Object3D(), gear = {};
  const KIND = L => L.body == 'woman' ? 'woman' : L.body == 'skeleton' ? 'skeleton' : 'man';
  const pick = k => { let o = chars[k]; if (!o) { o = chars[k] = makeHero(pack, { body: k }); o.g.scale.setScalar(SZ); o.g.traverse(m => { if (m.isMesh) m.castShadow = true }); for (const n of ['Hit_Chest', 'Death01', 'Jump_Land', 'Jump_Start']) o.act[n].setLoop(T.LoopOnce) } return o };
  const use = k => { const n = pick(k), fe = k == 'woman'; if (n == C) return; if (C) { H.g.remove(C.g); SC.remove(C.cape, C.hood) } C = n; H.g.add(C.g); SC.add(C.cape, C.hood); C.resetCape(); C.now = 'Stand'; C.play('Stand', 0); const y = fe ? 1.655 : 1.699; H.eyes.forEach((o, i) => C.onHead(o, V(i ? .0315 : -.0315, y, .085))); H.head = C.onHead(hd, V(0, fe ? 1.555 : 1.60, 0)); hd.scale.setScalar(1 / SZ); H.cape = C.cape; H.arms = [[0, C.bones.hand_r], [0, C.bones.hand_l]] };
  const HAIR = { styled: 'styled', slick: 'styled', hawk: 'styled', short: 'buzz', buzz: 'buzz', long: 'long', flow: 'long', pony: 'buns', buns: 'buns', bald: 'bald' };
  H.dressHair = () => { }; H.setPose = H.clap = H.mind = () => { }; H.show = v => { H.g.visible = v; C.cape.visible = v && H.capeOn; C.hood.visible = v && C.hoodOn };
  H.shape = L => { L_ = L; use(KIND(L)); C.dress(L) };
  // masks and hood are the game's own, fitted to this head
  const NOHOOD = { visor: 1, knight: 1, horned: 1 };
  const deck = (C, L, U, gear) => { const M = G.MASKS[L.mask] ? L.mask : 'none', D = G.MASKS[M], fe = C.fe ? 1 : 0; U.cM.value.set(L.maskCol || D.c); for (const k in gear) gear[k].visible = false;
    const put = (k, geo, mat) => { const gk = k + fe + (C.skel ? 's' : ''); let o = gear[gk]; if (!o) { o = gear[gk] = new T.Mesh(geo(), mat()); o.castShadow = o.receiveShadow = true; C.onHead(o, V(0, fe ? -.0415 : 0, 0)) } o.visible = true; return o };
    if (D.shade) { } else if (M != 'none') put(M, () => maskGeo(M, fe, C.headGeo), () => maskMat(M, U)); C.U.uSh.value = D.shade ? 1 : 0; C.U.uNk.value = D.full && !D.shade ? D.mouth ? 1 : 2 : 0; /* a mask over the whole head colours the neck to match */ C.U.cNk.value.copy(U.cM.value); C.hoodOn = (!!L.hood || !!D.shade) && !NOHOOD[M]; C.hood.visible = C.hoodOn; C.eyesOn(!/domino|cowl|skull|visor|horned|knight|shade|hopen|hfull/.test(M)); C.pieces.neck.visible = !D.shade && !C.skel && L.outfit == 'suit';
    let h = HAIR[L.hairStyle] || 'styled', f = fe ? 'none' : L.facial; if (D.full) h = 'bald'; else if (C.hoodOn && h != 'bald') h = 'buzz'; if (D.face || D.half || D.full && !(D.mouth && f != 'full')) f = 'none'; C.U.uHd.value = C.hoodOn ? .3 : 1; C.showHair(h, f, !D.face && !D.full) };
  H.dressHead = L => { deck(C, L, H.U, gear); const k = JSON.stringify({ ...L, mood: 0 }); if (k != stK) { stK = k; stL = L; stAt = performance.now() } };
  // cast before anyone is watching: on the loading screen, or once he has stopped changing his clothes in the editor
  H.statue = () => { if (stL) castStatue(stL) };

  // ── the statue in Hero Square: a second copy of whoever he is, one arm to the sky, every colour turned to gold ──
  let stL = null, stK = '', stAt = 0, stN = null, stFar = null; const FE = G.FEST, casts = {}, dark = new T.Color('#5e3a0c'), lite = new T.Color('#ffcb5c'), tc = new T.Color();
  const gold = h => { tc.set(h); const l = tc.r * .3 + tc.g * .55 + tc.b * .15; return '#' + dark.clone().lerp(lite, .30 + .70 * Math.sqrt(l)).getHexString() };
  const castStatue = L => { stL = null; if (!FE) return; const fe = L.body == 'woman', k = KIND(L); let S = casts[k];
    if (!S) { S = casts[k] = { c: makeHero(pack, { body: k }), gear: {}, U: {}, box: new T.Group() }; for (const n in H.U) { const v = H.U[n].value; S.U[n] = { value: v && v.clone && !v.isTexture ? v.clone() : v } } S.box.add(S.c.g, S.c.cape, S.c.hood); S.c.g.userData.sunD.value.set(.4, .8, .4) }
    const c_ = S.c, LG = { ...L }; for (const n of ['suit', 'dark', 'glove', 'trim', 'cape', 'hair', 'eyes', 'skin', 'bone']) LG[n] = gold(L[n]); LG.maskCol = gold(L.maskCol || (G.MASKS[L.mask] || {}).c || '#888888');
    for (const [n, o] of [['cS', 'suit'], ['cD', 'dark'], ['cG', 'glove'], ['cT', 'trim'], ['cH', 'hair'], ['cC', 'cape'], ['cK', 'skin']]) if (S.U[n]) S.U[n].value.set(LG[o]);
    // pose him at the origin, facing forward, then stand him on the plinth
    S.box.removeFromParent(); S.box.visible = true; S.box.position.set(0, 0, 0); S.box.scale.setScalar(1); S.box.updateMatrixWorld(true); c_.dress(LG); deck(c_, LG, S.U, S.gear); c_.at('Stand', .4); c_.g.updateMatrixWorld(true);
    // the classic stance: feet planted wide, fists on hips, chest out, chin level, cape blowing to one side
    { const B = c_.bones, pw = V(), at_ = n => B[n].getWorldPosition(V()), f0 = [at_('foot_r'), at_('foot_l')]; // the resting pose leans on one hip: square up hips, then chest, so left and right match
      const sq = (n, l, r_) => { const d = at_(l).sub(at_(r_)).normalize(), q_ = new T.Quaternion().setFromUnitVectors(d, V(1, 0, 0)), an = 2 * Math.acos(Math.min(1, q_.w)), s_ = Math.sqrt(1 - q_.w * q_.w); if (s_ > 1e-4) c_.spin(n, V(q_.x / s_, q_.y / s_, q_.z / s_), an); c_.g.updateMatrixWorld(true) }; sq('pelvis', 'thigh_l', 'thigh_r'); sq('spine_03', 'upperarm_l', 'upperarm_r');
      B.pelvis.getWorldPosition(pw); pw.y -= .012; B.pelvis.position.copy(B.pelvis.parent.worldToLocal(pw)); c_.g.updateMatrixWorld(true);
      for (const s of [0, 1]) { const m = s ? 1 : -1; c_.leg(s, V(a.copy(at_('pelvis')).x + m * (fe ? .135 : .155), f0[s].y, a.z + 0), V(m * .22, 0, 1), 1); const k = m * .36, q_ = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), k); c_.foot(s, q_, q_, 1) }
      c_.g.updateMatrixWorld(true); c_.spin('spine_03', V(1, 0, 0), -.09); c_.g.updateMatrixWorld(true); const h = at_('thigh_l').add(at_('thigh_r')).multiplyScalar(.5); h.y = at_('pelvis').y;
      for (const s of [0, 1]) { const m = s ? 1 : -1; const wr = V(h.x + m * (fe ? .195 : .225), h.y + (fe ? .185 : .175), h.z + .005), el = V(m, .10, -.22); c_.reach(s, wr, el, 1); c_.hinge(s); c_.reach(s, wr, el, 1); const fa = at_(s ? 'hand_l' : 'hand_r').sub(at_(s ? 'lowerarm_l' : 'lowerarm_r')).normalize(); c_.hand(s, V(fa.x, fa.y * .75, fa.z + .30).normalize(), V(-m * .1, -.30, -.95).normalize(), 1); c_.fist?.(s, 1) }
      c_.g.updateMatrixWorld(true); c_.lookAt(V(0, .03, 1).normalize(), 1); c_.g.updateMatrixWorld(true) }
    c_.cape.visible = L.capeStyle != 'none'; c_.resetCape(); if (c_.cape.visible) for (let i = 0; i < 90; i++) c_.stepCape(1 / 60, V(4.2, 0, -4.6)); if (c_.hoodOn) for (let i = 0; i < 30; i++) c_.stepHood(1 / 60, V(1, 0, -3));
    S.box.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const m = o.material; if (m.isMeshStandardMaterial && !m.customProgramCacheKey().startsWith('mask3')) { m.metalness = .62; m.roughness = .34 } if (/Eyes/.test(o.name + m.name)) { m.map = null; m.color.set(LG.skin); m.emissive.set(0); m.needsUpdate = true } });
    // from further off: the same figure as one simple piece
    const gs = [], p = V(); S.box.traverse(o => { if (!o.isMesh || !o.visible) return; for (let q = o.parent; q; q = q.parent) if (!q.visible) return; const g = o.geometry, A = g.attributes.position, n = A.count, F_ = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p.fromBufferAttribute(A, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, p); p.applyMatrix4(o.matrixWorld).toArray(F_, i * 3) } const ng = new T.BufferGeometry(); ng.setAttribute('position', new T.BufferAttribute(F_, 3)); if (g.index) ng.setIndex(g.index.clone()); gs.push(ng.index ? ng.toNonIndexed() : ng) });
    const w = G.mergeV(G.merge(gs)); w.computeVertexNormals(); if (!stFar) stFar = new T.Mesh(w, new T.MeshStandardMaterial({ color: '#c8923a', metalness: .62, roughness: .36, side: T.DoubleSide })); else { stFar.geometry.dispose(); stFar.geometry = w } stFar.castShadow = stFar.receiveShadow = true;
    const b_ = +L.height || 1, wd = 3.9 * (1 + (b_ - 1) * .6); for (const o of [...FE.m.children]) FE.m.remove(o); for (const o of [S.box, stFar]) { o.scale.set(wd, 3.9 * b_, wd); FE.m.add(o) } stN = S.box; S.box.traverse(o => { if (o.isMesh) o.castShadow = o == c_.body || o == c_.cape || o == c_.hood }); stFar.userData.w = 1 };
  // close up he is the full figure; otherwise the simple one, which also throws the shadow
  const statueTick = () => { if (stL && (G.state != 'menu' || performance.now() - stAt > 900)) castStatue(stL); if (!stN) return; const c_ = G.cam.position, near = Math.hypot(c_.x - FE.x, c_.z - FE.z) < 60; stN.visible = near; stFar.visible = !near };

  let aim = V(0, 0, 1), hw = 0, fl = 0, air0 = true, landT = 9, landV = 0, cut = 0, upT = 9, slam0 = 0, gait = 0, twist = 0, brake = 0, kn = 0, clapW = 0, tk = 0, reachK = 0, bank = 0, spv = 0, face0 = 0, turnR = 0, wob = 0, sunL = null; const vel0 = V(), acc = V(), wind = V(), knQ = new T.Quaternion();
  let ff = 0, rdy = 0, gb = 0; const gAt = V(); const LQ = new T.Quaternion(), FT = new T.Quaternion(), TQ = new T.Quaternion(), EU = new T.Euler(0, 0, 0, 'YXZ');
  const HOVERING = { Hover: 1, Launch: 1 };
  // one place decides which clip plays
  const clip = (play, s) => {
     if (!play) return ['Hover', 1];
    if (P.knock > 0) return ['Tumble', 1]; if (P.slam) return ['Slam', 1];
    if (P.fall && !P.air) return P.hs ? ['Jump_Loop', 1] : [P.jp ? 'Jump_Loop' : 'Hover', 1];
    if (P.lw > .02) return ['Stand', 1];
    if (P.air) return P.bf > .5 ? [P.boost > .45 ? 'Fly' : 'Fly2', 1] : upT < .24 ? ['Launch', 1] : ['Hover', 1];
        if (s > 11.5) return ['Sprint_Loop', cl(s / 9.4, .8, 1.7)]; if (s > 3) return ['Jog_Fwd_Loop', cl(s / 5.2, .7, 1.65)]; if (s > .8) return ['Walk_Loop', cl(s / 1.6, .6, 1.6)];
    return Math.abs(turnR) > 1.3 ? ['Walk_Loop', .9] : ['Stand', 1];
  };
  H.cloth = (v, dt) => { statueTick();
    const intro = G.state == 'intro', play = G.state == 'play' || intro, M = C.g.matrixWorld; dt = Math.max(dt, 1e-3); C.g.visible = true; C.cape.visible = H.g.visible && H.capeOn; C.hood.visible = H.g.visible && C.hoodOn;
    const s = Math.hypot(v.x, v.z), fwd = a.set(Math.sin(P.face || 0), 0, Math.cos(P.face || 0)).clone(), lf = V(fwd.z, 0, -fwd.x);
    // things that have just happened
    landT += dt; upT += dt; if (play && air0 && !P.air && !P.fall) { landT = P.lw > 0 || P.lt >= 0 ? 9 : 0; landV = cl(-vel0.y / 34, .22, 1); if (slam0 || P.lt >= 0) { fl = kn = brake = bank = 0; cut = 1 } } if (play && !air0 && P.air) upT = 0; if (intro) landT = 9; air0 = P.air || P.fall || !play; slam0 = P.slam;
    { let t = (P.face || 0) - face0; face0 = P.face || 0; t = ((t + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; turnR += (t / dt - turnR) * ease(10, dt) }
    acc.lerp(b.subVectors(v, vel0).divideScalar(dt), ease(9, dt)); vel0.copy(v);
    let [n, sp] = clip(play, s); const fly = n.startsWith('Fly') || n == 'Slam';
    // on foot the legs go where he is going and the chest stays on what he is looking at
    let want = 0, back = false; if (play && !P.air && s > .8 && P.knock <= 0) { want = Math.atan2(v.dot(lf), v.dot(fwd)); if (Math.abs(want) > 1.75) { back = true; want += want > 0 ? -Math.PI : Math.PI } }
    twist += (want - twist) * ease(12, dt); if (back) sp *= -1;
    if (C.now != n) { const one = n.startsWith('Land'); C.play(n, cut ? .001 : landT < .1 ? .12 : one ? .09 : n == 'Tumble' ? .1 : fly || C.now?.startsWith('Fly') ? .3 : n == 'Launch' ? .08 : HOVERING[n] ? .3 : .18, one); C.now = n } cut = 0; C.act[n].timeScale = sp; C.advance(dt);
    fl += ((fly ? 1 : 0) - fl) * ease(9, dt); q.identity().slerp(down, fl);
    kn += ((play && P.knock > 0 ? 1 : 0) - kn) * ease(P.knock > 0 ? 16 : 7, dt);
    brake += (cl((-acc.dot(fwd) - 25) / 95, 0, 1) * (P.air && !fly && kn < .1 && play ? 1 : 0) - brake) * ease(brake > .3 ? 5 : 11, dt);
    bank += (cl(turnR * s * -.010, -.22, .22) * (P.air ? 0 : 1) - bank) * ease(8, dt);
    if (Math.abs(twist) > .01) q.multiply(qa.setFromAxisAngle(UP, twist)); if (Math.abs(bank) > .003) q.premultiply(qa.setFromAxisAngle(a.set(0, 0, 1), bank)); if (brake > .01) q.premultiply(qa.setFromAxisAngle(a.set(1, 0, 0), -.42 * brake));
    if (kn > .01) { // thrown back: folded, chest to where it came from
      const h = Math.hypot(v.x, v.z); if (h > 2) { X.set(v.z, 0, -v.x).divideScalar(-h); c.set(-v.x / h, 0, -v.z / h); knQ.setFromRotationMatrix(new T.Matrix4().makeBasis(X.crossVectors(UP, c).clone(), UP, c)).multiply(qa.setFromAxisAngle(a.set(1, 0, 0), -.95 + Math.sin(P.knock * 2.4) * .35)) } qa.copy(H.g.quaternion).invert().multiply(knQ); q.slerp(qa, kn) }
    // dropping out of the sky, and the landing on one knee: how far into each he is
    ff += ((play && P.hs && P.fall ? 1 : 0) - ff) * ease(P.hs ? 6 : 30, dt); rdy = P.hs ? P.rd || 0 : rdy * Math.exp(-12 * dt); const lw = play ? P.lw || 0 : 0, dip = P.lt >= 0 ? Math.exp(-P.lt * 8) * (P.lk || 0) : 0;
    if (ff > .01) q.premultiply(qa.setFromAxisAngle(a.set(1, 0, 0), ff * (.16 + .34 * rdy + .04 * Math.sin(wob * 5))));
    // how he stands without the kneel: getting up is a blend from there, with both feet on the ground all the way
    let K0 = null; if (lw > .004) { C.g.quaternion.copy(q); C.g.position.set(0, FEET, 0); C.g.updateMatrixWorld(true); K0 = { p: H.g.worldToLocal(C.bones.pelvis.getWorldPosition(V())), f: ['foot_r', 'foot_l'].map(k => C.bones[k].getWorldPosition(V())), q: ['foot_r', 'foot_l'].map(k => C.bones[k].getWorldQuaternion(new T.Quaternion())) } }
    if (lw > .004) q.slerp(LQ.setFromEuler(EU.set(.62 + .10 * dip, -.22, .16, 'YXZ')), lw);
    C.g.quaternion.copy(q); C.g.position.set(0, FEET, 0);
    if (lw > .004) { C.g.updateMatrixWorld(true); C.bones.pelvis.getWorldPosition(a); H.g.worldToLocal(a); C.g.position.add(b.set(0, FEET + .47 - .07 * dip, -.08).lerp(K0.p, 1 - lw).sub(a)) }
    // an ordinary landing: feet stay where they touched, knees and back give with the speed he came in at, then he straightens up
    const ld = landT < .62 && !P.air && !P.fall && lw < .004 ? landV * (landT < .10 ? Math.sin(landT / .10 * Math.PI / 2) : 1 - T.MathUtils.smoothstep(landT, .10, .60)) * cl(1 - (s - 1) / 3, 0, 1) : 0;
    if (ld > .004) { C.g.updateMatrixWorld(true); const A = ['foot_r', 'foot_l'].map(k => [C.bones[k], C.bones[k].getWorldPosition(V()), C.bones[k].getWorldQuaternion(new T.Quaternion())]); C.g.position.y -= .30 * ld; C.g.position.z -= .07 * ld; C.g.updateMatrixWorld(true); X.setFromMatrixColumn(M, 0).normalize(); Z.setFromMatrixColumn(M, 2).normalize();
      A.forEach(([B, p_, q_], i) => { C.leg(i, p_, V().copy(Z).addScaledVector(X, i ? .3 : -.3), 1); B.parent.getWorldQuaternion(qa).invert(); B.quaternion.copy(qa.multiply(q_)) }); C.spin('spine_01', X, .26 * ld); C.spin('spine_02', X, .20 * ld); for (const [S, e] of [['r', -1], ['l', 1]]) { C.spin('upperarm_' + S, Z, e * .22 * ld); C.spin('upperarm_' + S, X, .20 * ld) } }
    const hipT = Math.max(fl, kn, brake * .8); if (hipT > .002) { C.g.updateMatrixWorld(true); C.bones.pelvis.getWorldPosition(a); H.g.worldToLocal(a); C.g.position.addScaledVector(b.set(0, -.12, 0).sub(a), hipT) }
    H.g.updateMatrixWorld(true); X.setFromMatrixColumn(M, 0).normalize(); Y.setFromMatrixColumn(M, 1).normalize(); Z.setFromMatrixColumn(M, 2).normalize(); wob += dt;
    // the chest turns back to where he is looking
    if (Math.abs(twist) > .02) for (const [k, w] of [['spine_01', .3], ['spine_02', .3], ['spine_03', .25]]) C.spin(k, Y, -twist * w);
    // hovering: the legs hang behind the way he drifts, and swing through when he stops
    const hv = (P.air || !play) && !fly ? 1 - fl : 0; if (hv > .05 && kn < .5) { const z = cl(P.az || 0, -1.1, 1.1), x = cl(P.ax || 0, -1.1, 1.1), zv = cl((P.axv || 0) * .03, -.2, .2), w = hv * (1 - kn), y = cl(v.y / 60, -1, 1), bob = Math.sin(wob * 1.7) * .03;
      for (const [S, e] of [['r', -1], ['l', 1]]) { const ph = e * .05, lead = e * x > 0 ? 1 : .55; C.spin('thigh_' + S, X, w * (.30 * Math.max(0, z) - .02 * Math.min(0, z) - .24 * brake + .12 * Math.max(0, y) + bob * e + ph)); C.spin('thigh_' + S, Z, w * (x * .20 * lead + zv + e * .035)); C.spin('calf_' + S, X, w * (.05 * Math.max(0, z) + .22 * Math.min(0, z) + .08 * Math.abs(x) - .05 * brake - .15 * Math.max(0, y))); C.spin('foot_' + S, X, w * (.42 - .3 * brake));
        C.spin('upperarm_' + S, Z, w * e * (.10 + .16 * Math.max(0, e * -x) + .40 * brake + .14 * Math.max(0, -y) - .05 * Math.max(0, y))); C.spin('upperarm_' + S, X, w * (.30 * Math.max(0, z) - .16 * Math.max(0, -z) - .55 * brake + .06 * Math.sin(wob * 1.7 + e))) } }
    if (kn > .02) for (const [S, e] of [['r', -1], ['l', 1]]) { const w = kn, f = Math.sin(wob * 11 + e * 1.3) * .10; C.spin('thigh_' + S, X, w * (-.75 + e * .22 + f)); C.spin('calf_' + S, X, w * (.55 + e * .15)); C.spin('upperarm_' + S, X, w * (-1.0 + e * .2 - f)); C.spin('upperarm_' + S, Z, w * e * .55); if (e > 0) { C.spin('spine_02', X, w * .3); C.spin('neck_01', X, w * .35) } }

    // falling: the wind lifts his arms and pulls at his legs; close to the ground one fist goes up and the knees come in
    if (ff > .01) { const sc = H.g.scale.y * SZ, sn = Math.sin; for (const [i, S, e] of [[0, 'r', -1], [1, 'l', 1]]) { const f1 = sn(wob * 8.3 + e * 1.1), f2 = sn(wob * 6.1 + e * 2), cock = i ? 0 : rdy;
        C.spin('thigh_' + S, X, ff * ((e > 0 ? -.55 : .10) * (1 - rdy) - rdy * (e > 0 ? .95 : .35) + .05 * f1)); C.spin('calf_' + S, X, ff * ((e > 0 ? .55 : .35) * (1 - rdy) + rdy * (e > 0 ? .85 : 1.05) + .06 * f2)); C.spin('thigh_' + S, Z, ff * e * (.10 + .16 * rdy)); C.spin('foot_' + S, X, ff * .35);
        C.bones['upperarm_' + S].getWorldPosition(c); d.set(0, 0, 0).addScaledVector(X, e * (.86 - .46 * cock)).addScaledVector(Y, .52 + .06 * f1 + .30 * cock - (i ? .2 * rdy : 0)).addScaledVector(Z, -.12 + .06 * f2 - .28 * cock).normalize(); C.reach(i, V().copy(c).addScaledVector(d, (.47 - .12 * cock) * sc), V().addScaledVector(Y, -.5).addScaledVector(Z, -.6).addScaledVector(X, e * .5 * cock), ff) } }
    // down on one knee: right fist and knee on the ground, left foot planted out to the side, left arm thrown up behind him
    if (lw > .004) { const sc = H.g.scale.y * SZ, L = (x, y, z) => H.g.localToWorld(V(x, FEET + y, z)), D = (x, y, z) => V(x, y, z).applyQuaternion(H.g.quaternion), fe = C.fe ? .94 : 1;
      C.spin('spine_01', D(1, 0, 0), lw * .14); C.spin('spine_02', D(1, 0, 0), lw * .14); C.spin('spine_03', D(1, 0, 0), lw * .06); C.spin('spine_03', D(0, 1, 0), lw * .22);
      C.leg(0, L(-.16, .135, -.42 * fe).lerp(K0.f[0], 1 - lw), D(-.25, -.55 * lw, 1), 1); C.leg(1, L(.50 * fe, .105, .20).lerp(K0.f[1], 1 - lw), D(.35, .8 * lw, .55), 1);
      ['foot_r', 'foot_l'].forEach((k, i) => { const B = C.bones[k]; B.parent.getWorldQuaternion(qa).invert(); B.quaternion.copy(qa.multiply(K0.q[i])); B.updateWorldMatrix(false, true) });
      FT.copy(H.g.quaternion).multiply(qa.setFromEuler(EU.set(1.0, -.1, 0, 'YXZ'))); TQ.copy(H.g.quaternion).multiply(qa.setFromEuler(EU.set(.1, -.1, 0, 'YXZ'))); C.foot(0, FT, TQ, lw); FT.copy(H.g.quaternion).multiply(qa.setFromEuler(EU.set(0, .75, 0, 'YXZ'))); C.foot(1, FT, FT, lw);
      C.reach(0, L(-.20, .115, .40), D(-1, .1, -.35), lw); C.hand(0, D(0, -1, .05), D(0, 0, -1), lw);
      C.bones.upperarm_l.getWorldPosition(c); C.reach(1, c.clone().addScaledVector(D(.62, .55, -.56).normalize(), .50 * sc), D(.3, -.2, -1), lw) }

    // where he is aiming
    const cp = Math.cos(P.pitch), hot = G.K.Fire || P.held || P.throwT > 0; d.set(Math.sin(P.yaw) * cp, Math.sin(P.pitch), Math.cos(P.yaw) * cp); if (P.gaze && !play) aim.copy(d); else aim.lerp(d, ease(hot ? 30 : 11, dt)).normalize();
    // the clap: arms drawn wide while it builds, then both palms meet in front of him
    clapW = P.cw || 0; if (play && clapW > .01) { const u = P.cu || 0, g_ = P.co ?? 1, w = clapW, sc = H.g.scale.y * SZ; F.copy(aim); if (!P.air || fl < .5) { F.y = cl(F.y, -.5, .7); } const r = b.crossVectors(UP, F).normalize().clone(), up = V().crossVectors(F, r).normalize(); C.spin('spine_03', r, w * (u > 0 ? .16 * u : -.20 * g_)); C.bones.spine_03.getWorldPosition(c); const mid = c.clone().addScaledVector(up, .05 * sc), jit = P.chg > .2 && !P.ca ? .010 * P.chg : 0;
      for (const [i, e] of [[0, -1], [1, 1]]) { const an = (1 - u) * (1.45 + .35 * g_), R_ = (.50 + .06 * (1 - u)) * sc, to = mid.clone().addScaledVector(r, e * (Math.sin(an) * R_ + .16 * sc * (1 - u) + .030 * sc)).addScaledVector(F, Math.cos(an) * R_ * .92 + .02).addScaledVector(up, (.10 * (1 - u) - .02) * sc); if (jit) to.add(d.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(jit * 2)); C.reach(i, to, V().addScaledVector(up, -1).addScaledVector(r, e * .55).addScaledVector(F, -.25), w);
        const fd = V().addScaledVector(r, e * (1 - u)).addScaledVector(F, .35 + .45 * u).addScaledVector(up, .15 + .45 * u).normalize(), pd = V().addScaledVector(F, 1 - u).addScaledVector(r, -e * (.15 + u)).normalize(); C.hand(i, fd, pd, w); C.open(i, w) } }
    // telekinesis: two fingers at the temple, the other hand out towards what he holds
    { const on = play && (P.held ? !P.held.hand : P.throwT > 0 && !P.hth) && !P.slam && P.knock <= 0 && clapW < .3; tk += ((on ? 1 : 0) - tk) * ease(11, dt); reachK += ((P.throwT > 0 ? 1 : .80) - reachK) * ease(P.throwT > 0 ? 26 : 8, dt) }
    const free = play ? !P.slam && P.knock <= 0 : P.gaze && G.state == 'menu'; hw += ((free ? hot ? 1 : lw > .3 ? P.lt < .3 ? .15 : 1 : ff > .5 ? .5 : .8 : 0) - hw) * ease(12, dt); H.g.updateMatrixWorld(true); C.lookAt(aim, hw);
    if (tk > .01) { const sc = H.g.scale.y * SZ, r = b.crossVectors(UP, aim).normalize().clone(), up = V().crossVectors(aim, r).normalize(); if (P.held) d.copy(P.held.c); else d.copy(P.p).addScaledVector(aim, 30); C.bones.upperarm_l.getWorldPosition(c); d.sub(c).normalize(); if (d.dot(aim) < .2) d.copy(aim);
      C.reach(1, V().copy(c).addScaledVector(d, .53 * reachK * sc).addScaledVector(up, -.02), V().addScaledVector(up, -.8).addScaledVector(r, .6), tk); C.hand(1, V().addScaledVector(up, .92).addScaledVector(d, .38).addScaledVector(r, -.10), d, tk); C.open(1, tk * .85);
      hd.updateWorldMatrix(true, false); const hm = hd.matrixWorld, hx = V().setFromMatrixColumn(hm, 0).normalize(), hy = V().setFromMatrixColumn(hm, 1).normalize(), hz = V().setFromMatrixColumn(hm, 2).normalize(), tp = V().setFromMatrixPosition(hm).addScaledVector(hx, -.083 * sc).addScaledVector(hy, .118 * sc).addScaledVector(hz, .045 * sc), fd = V().addScaledVector(hx, .50).addScaledVector(hy, .80).addScaledVector(hz, .16).normalize();
      C.reach(0, tp.clone().addScaledVector(fd, -.185 * sc), V().addScaledVector(hx, -.9).addScaledVector(hy, -.45).addScaledVector(hz, .25), tk); C.hand(0, fd, V().addScaledVector(hx, .45).addScaledVector(hz, -.85).addScaledVector(hy, -.1), tk); C.open(0, tk, /^(index|middle)/) }
    // lunging for a hero, and holding one: both arms out at them
    { const hh = P.held && P.held.hand ? P.held : null, to = P.bg ? P.bg.p : P.lu ? P.lu.f.p : hh ? hh.c : play && P.hth && P.throwT > 0 ? V().copy(P.p).addScaledVector(aim, 30) : null, fw = V(Math.sin(P.face), 0, Math.cos(P.face)); if (hh && P.air) fw.lerp(aim, cl(P.sp / 110, 0, 1)).normalize(); gb += ((to ? 1 : 0) - gb) * ease(to ? 22 : 9, dt); if (to) gAt.copy(to); if (gb > .02) { const sc = H.g.scale.y * SZ; if (to && P.bg && P.bg.h.body) P.bg.h.body.bones.neck_01.getWorldPosition(gAt); for (const [i, S, e] of [[0, 'r', -1], [1, 'l', 1]]) { C.bones['upperarm_' + S].getWorldPosition(c); d.copy(gAt).addScaledVector(X, e * (hh ? hh.gx : .07)); if (hh) { d.addScaledVector(fw, -hh.hw); d.y += hh.gy } d.sub(c); const l = d.length() || 1; C.reach(i, V().copy(c).addScaledVector(d, Math.min(l, .52 * sc) / l), V().copy(Y).multiplyScalar(-1).addScaledVector(X, e * .5), gb); if (hh) C.hand(i, V().copy(fw).multiplyScalar(.6).addScaledVector(Y, .7).normalize(), fw, gb); C.open(i, gb * .5) } } }
    if (C.eyeM) C.eyeM.emissive.copy(H.eye.color);
    if (play) wind.copy(v).multiplyScalar(-1.4); else wind.set(0, 0, 0).addScaledVector(Z, -5); const l = wind.length(); if (l > 42) wind.multiplyScalar(42 / l);
    sunL = sunL || SC.children.find(o => o.isDirectionalLight && o.castShadow); if (sunL) C.g.userData.sunD.value.subVectors(sunL.position, sunL.target.position).normalize(); if (H.capeOn) { C.stepCape(dt, wind); if (lw > .02) C.floorCape?.(H.g.localToWorld(c.set(0, FEET, 0)).y + .02) } if (C.hoodOn) C.stepHood(dt, wind);
  };
  // the photo on the front page: flat on his back where he fell
  H.lie = (x, y, z, an) => { P.air = false; H.g.quaternion.setFromAxisAngle(UP, an); H.g.position.set(x, y, z); C.at('Death01', 2.39); C.now = ''; fl = kn = brake = twist = 0; C.g.quaternion.identity(); C.g.position.set(0, 0, 0); H.g.updateMatrixWorld(true); // face first: rolled over about the line from hips to head, toes pointed so the feet lie flat
    C.bones.pelvis.getWorldPosition(a); C.bones.Head.getWorldPosition(b); c.subVectors(b, a).setY(0).normalize(); H.g.quaternion.premultiply(q.setFromAxisAngle(c, Math.PI)); H.g.updateMatrixWorld(true);
    for (const s of ['l', 'r']) { const F = C.bones['foot_' + s], B = C.bones['ball_' + s]; if (!F || !B) continue; F.getWorldPosition(a); B.getWorldPosition(b); d.subVectors(b, a).normalize(); a.copy(c).multiplyScalar(-1).setY(-.12).normalize(); q.setFromUnitVectors(d, a); F.parent.getWorldQuaternion(qa); F.quaternion.premultiply(qa.clone().invert().multiply(q).multiply(qa)); F.updateMatrixWorld(true) }
    C.bones.spine_02.getWorldPosition(a); H.g.position.x += x - a.x; H.g.position.z += z - a.z; H.g.updateMatrixWorld(true);
    // he rests on whatever part of him is lowest, just clear of the scorched road
    { let lo = 9; const lowest = m => { if (!m.isSkinnedMesh || !m.visible) return; m.skeleton.update(); const n = m.geometry.attributes.position.count; for (let i = 0; i < n; i += 2) { m.getVertexPosition(i, b).applyMatrix4(m.matrixWorld); if (b.y < lo) lo = b.y } }; C.g.traverseVisible(lowest); if (lo < 9) { H.g.position.y += y + .085 - lo; y += .085; H.g.updateMatrixWorld(true) } } if (C.eyeM) C.eyeM.emissive.setRGB(0, 0, 0); C.resetCape(); C.cape.visible = H.capeOn; if (C.hoodOn) C.stepHood(1 / 60, wind.set(0, 0, 0)); if (H.capeOn) { const u = c.clone(); for (let i = 0; i < 110; i++) { const w = Math.max(0, 1 - i / 60); C.stepCape(1 / 60, wind.copy(u).multiplyScalar(-26 * w).setY(3 * w)); C.floorCape?.(y + .02) } } return C.bones.Head.getWorldPosition(V()) };
  // ── Paragon and the Defenders: the same bodies, posed from what each is doing in the fight (f is the game's record of them) ──
  const foe = (H, L0) => {
    SC.remove(H.cape); for (const o of [...H.g.children]) H.g.remove(o);
    let C = null; const kinds = {}, gear = {}; let nth = 0; const at0 = V();
    // the clone can be anybody, so the body itself is swapped to match
    const make = k => { let o = kinds[k]; if (!o) { o = kinds[k] = makeHero(pack, { body: k }); o.g.scale.setScalar(SZ); o.g.traverse(m => { if (m.isMesh) m.castShadow = m == o.body || k == 'skeleton' }) } return o };
    const be = k => { const n = make(k); if (n == C) return; if (C) { H.g.remove(C.g); SC.remove(C.cape, C.hood) } C = n; H.g.add(C.g); SC.add(C.cape, C.hood); const y = C.fe ? 1.655 : 1.699; H.eyes.forEach((o, i) => C.onHead(o, V(i ? .0315 : -.0315, y, .085))); H.cape = C.cape; H.body = C; C.now = ''; C.resetCape() };
    be(KIND(L0)); H.prep = L => { make(KIND(L)) };
    H.dressHair = H.setPose = () => { }; H.wear = L => { be(KIND(L)); H.capeOn = L.capeStyle != 'none' && (!L.outfit || L.outfit == 'suit'); C.dress(L); deck(C, L, H.U, gear) };
    let fl = 0, kn = 0, lean = 0, tw = 0, gone = false, wob = Math.random() * 9; const W = { wind: 0, grab: 0, lift: 0, burst: 0, rest: 0, carry: 0, beam: 0 }, aim = V(0, 0, 1), wind = V(), knQ = new T.Quaternion(), q = new T.Quaternion(), qa = new T.Quaternion(), X = V(), Y = V(), Z = V(), F = V(), R_ = V(), a = V(), b = V(), c = V(), to = V();
    H.show = v => { H.g.visible = v; C.cape.visible = v && H.capeOn; C.hood.visible = v && C.hoodOn; if (v) { C.resetCape(); C.now = ''; fl = kn = lean = tw = 0; for (const k in W) W[k] = 0 } };
    const arm = (i, dir, len, pole, w, fist) => { const sc = H.g.scale.y * SZ; C.bones['upperarm_' + (i ? 'l' : 'r')].getWorldPosition(c); C.reach(i, to.copy(c).addScaledVector(dir, len * sc), pole, w); if (!fist) C.open(i, w * .8) };
    H.cloth = (v, dt) => { dt = Math.max(dt, 1e-3); const f = H.f || {}, s = f.dead ? 'dead' : f.s, sp = v.length(), thrown = s == 'dead' || s == 'kn' || s == 'thr', fly = !thrown && s != 'carry' && s != 'held' && sp > 50, n = thrown ? 'Tumble' : fly ? s == 'dash' ? 'Fly' : 'Fly2' : 'Hover'; wob += dt;
      if (C.now != n) { C.play(n, C.now ? n == 'Tumble' ? .1 : .22 : 0); C.now = n } C.advance(dt);
      fl += ((fly ? 1 : 0) - fl) * ease(10, dt); kn += ((thrown ? 1 : 0) - kn) * ease(thrown ? 16 : 7, dt); for (const k in W) W[k] += (((k == 'grab' ? s == 'wind' && f.gr : k == 'wind' ? s == 'wind' && !f.gr : k == 'beam' ? s == 'laser' : s == k) ? 1 : 0) - W[k]) * ease(k == 'burst' ? 20 : 11, dt);
      F.set(0, 0, 1).applyQuaternion(H.g.quaternion); R_.set(-1, 0, 0).applyQuaternion(H.g.quaternion); const hv = (1 - fl) * (1 - kn), z = cl(v.dot(F) / 45, -1, 1), x = cl(-v.dot(R_) / 45, -1, 1);
      lean += (W.carry * 1.05 + hv * (1 - W.carry) * (.30 * z + .16 * W.rest) - lean) * ease(8, dt); tw += (-x * .32 * hv * (s == 'dodge' ? 2 : 1) - tw) * ease(8, dt);
      q.identity().slerp(down, fl); if (Math.abs(tw) > .003) q.premultiply(qa.setFromAxisAngle(a.set(0, 0, 1), tw)); if (Math.abs(lean) > .003) q.premultiply(qa.setFromAxisAngle(a.set(1, 0, 0), lean));
      if (kn > .01) { const h = Math.hypot(v.x, v.z); if (h > 2) { c.set(-v.x / h, 0, -v.z / h); knQ.setFromRotationMatrix(new T.Matrix4().makeBasis(X.crossVectors(UP, c).clone(), UP, c)).multiply(qa.setFromAxisAngle(a.set(1, 0, 0), -.95 + Math.sin(wob * 2.4) * .35)) } qa.copy(H.g.quaternion).invert().multiply(knQ); q.slerp(qa, kn) }
      C.g.quaternion.copy(q); C.g.position.set(0, FEET, 0); const hip = Math.max(fl, kn, Math.min(1, Math.abs(lean) + Math.abs(tw))); H.g.updateMatrixWorld(true); if (hip > .002) { C.bones.pelvis.getWorldPosition(a); H.g.worldToLocal(a); C.g.position.addScaledVector(b.set(0, -.12, 0).sub(a), hip); H.g.updateMatrixWorld(true) }
      const M = C.g.matrixWorld; X.setFromMatrixColumn(M, 0).normalize(); Y.setFromMatrixColumn(M, 1).normalize(); Z.setFromMatrixColumn(M, 2).normalize();
      if (hv > .05) for (const [S, e] of [['r', -1], ['l', 1]]) { C.spin('thigh_' + S, X, hv * (.30 * Math.max(0, z) + e * .06 + Math.sin(wob * 1.7) * .03 * e)); C.spin('calf_' + S, X, hv * (.10 * Math.abs(z) + .16 * W.rest)); C.spin('foot_' + S, X, hv * .40); C.spin('upperarm_' + S, Z, hv * e * (.14 + .22 * W.beam)); C.spin('upperarm_' + S, X, hv * (.25 * Math.max(0, z) + .30 * W.beam)) }
      if (kn > .02) for (const [S, e] of [['r', -1], ['l', 1]]) { const k = Math.sin(wob * 11 + e * 1.3) * .10; C.spin('thigh_' + S, X, kn * (-.75 + e * .22 + k)); C.spin('calf_' + S, X, kn * (.55 + e * .15)); C.spin('upperarm_' + S, X, kn * (-1 + e * .2 - k)); C.spin('upperarm_' + S, Z, kn * e * .55) }
      // held by the throat: legs kicking, both hands at your wrists
      if (s == 'held') { for (const [S, e] of [['r', -1], ['l', 1]]) { C.spin('thigh_' + S, X, -.5 + .55 * Math.sin(wob * 13 + e * 1.4)); C.spin('calf_' + S, X, .7 + .4 * Math.sin(wob * 13 + e * 1.4 + 1)) } C.bones.neck_01.getWorldPosition(b); for (const i of [0, 1]) C.reach(i, V().copy(b).addScaledVector(F, .20).addScaledVector(R_, i ? -.07 : .07).addScaledVector(UP, -.06), V().addScaledVector(R_, i ? -1 : 1).addScaledVector(UP, -.6), .95) }
      if (W.rest > .02) { C.spin('spine_02', X, W.rest * .32); C.spin('neck_01', X, W.rest * .30) } if (W.wind > .02) C.spin('spine_02', Y, -W.wind * .45); if (W.burst > .02) C.spin('spine_02', X, W.burst * (cl(f.st / .7, 0, 1) * .5 - .15));
      // arms: a fist drawn back, both hands out to grab, a car held up, folded then flung wide, one hand on his ribs, or pushing you through a tower
      const dn = b.set(0, -1, 0).clone(), out = i => R_.clone().multiplyScalar(i ? -1 : 1);
      if (W.wind > .02) { arm(0, a.copy(F).multiplyScalar(-.75).addScaledVector(R_, .55).addScaledVector(UP, .1).normalize(), .34, V().addScaledVector(F, -1).addScaledVector(R_, .5), W.wind, 1); arm(1, a.copy(F).addScaledVector(R_, .1).addScaledVector(UP, .05).normalize(), .46, dn, W.wind) }
      if (W.grab > .02) for (const i of [0, 1]) arm(i, a.copy(F).multiplyScalar(.75).addScaledVector(out(i), .65).addScaledVector(UP, .12).normalize(), .46, dn, W.grab);
      if (W.lift > .02) { const k = f.car ? f.car.p : null; arm(0, k ? a.copy(k).sub(H.g.position).normalize() : a.copy(UP), .52, out(0), W.lift) }
      if (W.burst > .02) { const u = 1 - cl(f.st / .7, 0, 1), k = u * u; for (const i of [0, 1]) arm(i, a.copy(F).multiplyScalar(1 - k).addScaledVector(out(i), k * 1.1 - (1 - k) * .55).addScaledVector(UP, .12 + .2 * k).normalize(), .30 + .22 * k, dn.clone().addScaledVector(out(i), .6), W.burst, k < .5) }
      if (W.rest > .02) { C.bones.spine_02.getWorldPosition(to); to.addScaledVector(F, .17 * SZ * H.g.scale.y).addScaledVector(R_, -.06); C.reach(0, to, out(0).addScaledVector(dn, .4), W.rest) }
      if (W.carry > .02) for (const i of [0, 1]) arm(i, a.copy(P.p).sub(H.g.position).normalize().addScaledVector(out(i), .08).normalize(), .50, dn, W.carry);
      // the eyes stay on you, or on the end of the beam
      a.copy(W.beam > .5 && f.aim ? f.aim : P.p).sub(H.g.position); if (a.lengthSq() > .1) aim.lerp(a.normalize(), ease(14, dt)).normalize(); C.lookAt(aim, (1 - kn) * (1 - .7 * W.rest) * (1 - .6 * W.carry)); if (C.eyeM) C.eyeM.emissive.copy(H.eye.color);
      if (sunL) C.g.userData.sunD.value.subVectors(sunL.position, sunL.target.position).normalize();
      // the cape is only worked out where it can be seen
      const away = G.cam.position.distanceTo(H.g.position), far = away > 220; C.cape.visible = H.g.visible && !far && H.capeOn; if (far) C.hood.visible = false; else C.hood.visible = H.g.visible && C.hoodOn; if (far || !H.capeOn && !C.hoodOn) { gone = true; return } if (gone) { gone = false; C.resetCape() }
      wind.copy(v).multiplyScalar(-1.4); const l = wind.length(); if (l > 42) wind.multiplyScalar(42 / l);
      // further off it is worked out every second or third frame and simply moves along with them in between
      if (++nth < (away > 70 ? 3 : away > 24 ? 2 : 1)) { C.cape.position.copy(H.g.position).sub(at0); C.hood.position.copy(C.cape.position) } else { C.cape.position.set(0, 0, 0); C.hood.position.set(0, 0, 0); if (H.capeOn) C.stepCape(dt, wind); if (C.hoodOn) C.stepHood(dt, wind); nth = 0; at0.copy(H.g.position) } };
    H.wear(L0); H.show(false) };
  // everybody on the pavements and on two wheels gets this same body, in clothes of their own
  if (G.FOLK) for (const k of ['man', 'woman']) { const c_ = pick(k), fe = k == 'woman', L = G.FOLK.map((o, i) => [o, i]).filter(([o]) => !!o.f == fe), R_ = fe ? { f: 1, top: 'tee', hair: 'pony', poses: [[.95, 1.2, .35, .5, 1.05, .25, 1.05, .25]] } : { top: 'coat', hair: 'short', poses: [[1.12, 1.5, 1.12, 1.5, .95, .35, .95, .35]] };
    { let e = null; c_.root.traverse(m => { if (m.isSkinnedMesh && /Eyes/.test(m.name + m.material.name)) e = m.material.map }); G.setFace(fe, c_.body.material.map, e) }
    G.setMoves(fe ? 1 : 0, moves(c_)); const gs = people(c_, pack, [...L.map(l => l[0]), R_]); L.forEach(([, i], n) => G.setFolk(i, gs[n])); G.setRider(fe ? 1 : 0, gs[L.length]); c_.now = '' }
  for (const [H, L] of [[G.rival, G.foeLook(0, 0)], [G.ally, G.foeLook(3, 1)], [G.RIV[2][0], G.foeLook(3, 2)], [G.RIV[3][0], G.foeLook(3, 3)]]) if (H) foe(H, L);

  H.twitch = v => C.twitch(v);  H.shape(L_); H.dressHead(L_); castStatue(L_); return C;
}
