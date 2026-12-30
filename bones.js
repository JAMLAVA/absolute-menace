// The skeleton: real bones, cut down for the game and fitted to the hero's joints.
// BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution 4.0 International. Changed: simplified, reshaped, recoloured.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export async function loadBones(url) { const r = await fetch(url); if (!r.ok) throw new Error('skeleton ' + r.status); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true); return { h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n } }

// the file holds the middle and the left side; the right side is its mirror image
function boneGeo(sk, S) {
  const { n, t, l, lo, hi, j } = S.h, a = (C, c, z) => { const r = new C(S.b, S.o + z, c); return r }; let z = 0;
  const p = a(Uint16Array, n * 3, z); z += n * 6; const ix = a(Uint16Array, t * 3, z); z += t * 6; const nr = a(Int8Array, n * 3, z); z += n * 3; const cl = a(Uint8Array, n * 3, z); z += n * 3; const ja = a(Uint8Array, n, z); z += n; const jb = a(Uint8Array, n, z); z += n; const wt = a(Uint8Array, n, z); z += n; const isl = a(Uint8Array, n, z);
  const mir = new Int32Array(n).fill(-1); let m = n; for (let i = 0; i < n; i++) if (isl[i]) mir[i] = m++;
  const P = new Float32Array(m * 3), N = new Float32Array(m * 3), C = new Float32Array(m * 3), J = new Uint16Array(m * 4), W = new Float32Array(m * 4), I = new Uint32Array((t + l) * 3), id = Object.fromEntries(sk.bones.map((b, i) => [b.name, i])), L = j.map(k => id[k]), Q = j.map(k => id[k.replace(/_l$/, '_r')]);
  for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) {
    const k = s ? mir[i] : i; if (k < 0) continue; const B = s ? Q : L, w = wt[i] / 255;
    for (let c = 0; c < 3; c++) { const f = s && !c ? -1 : 1; P[k * 3 + c] = f * (lo[c] + p[i * 3 + c] / 65535 * (hi[c] - lo[c])); N[k * 3 + c] = f * nr[i * 3 + c] / 127; C[k * 3 + c] = cl[i * 3 + c] / 255 * 1.12 }
    J[k * 4] = B[ja[i]]; J[k * 4 + 1] = B[jb[i]]; W[k * 4] = 1 - w; W[k * 4 + 1] = w;
  }
  I.set(ix); for (let f = 0; f < l; f++) { const e = (t + f) * 3; I[e] = mir[ix[f * 3]]; I[e + 1] = mir[ix[f * 3 + 2]]; I[e + 2] = mir[ix[f * 3 + 1]] }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}

export function makeBones(body, U, S) {
  const m = new T.MeshStandardMaterial({ color: '#e6dfca', roughness: .58, vertexColors: true });
  m.customProgramCacheKey = () => 'bones6'; m.onBeforeCompile = s => { s.uniforms.uSh = U.uSh; s.uniforms.uSm = U.uSm; s.uniforms.uHo = U.uHo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 bq;uniform float uSm,uHo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nbq=position;transformed=mix(transformed,vec3(0.,1.69,-.012),max(.24*uSm,uHo)*smoothstep(1.54,1.61,bq.y)*step(abs(bq.x),.12));'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 bq;uniform float uSh;float hb(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=fract(sin(vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.)))*43758.5),b=fract(sin(vec4(1.,58.,114.,171.)+dot(i,vec3(1.,57.,113.)))*43758.5);vec4 c=mix(a,b,f.x);vec2 d=mix(c.xz,c.yw,f.y);return mix(d.x,d.y,f.z);}').replace('#include <color_fragment>', '#include <color_fragment>\nfloat bn=.6*hb(bq*55.)+.4*hb(bq*150.);diffuseColor.rgb*=mix(vec3(.95,.90,.80),vec3(1.03),smoothstep(.15,.75,bn));').replace('#include <opaque_fragment>', 'if(uSh>.5&&bq.y>1.46&&abs(bq.x)<.11)discard;\n#include <opaque_fragment>') };
  const o = new T.SkinnedMesh(boneGeo(body.skeleton, S), m); o.bind(body.skeleton, body.bindMatrix); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; body.parent.add(o);
  // the nose is a hole right through the bone: a lining sits just inside it, the bone's own colour in deep shade, marked by its uv so that it never glows
  const nose = new T.SphereGeometry(1, 16, 12).scale(.0160, .026, .026).translate(0, S.h.eye[1] - .025, S.h.eye[2] - .005); nose.attributes.uv.array.fill(-1);
  const eg = new T.BufferGeometry().copy(mergeGeometries([1, -1].map(s => new T.SphereGeometry(1, 20, 14).scale(.0265, .0245, .0120).translate(s * S.h.eye[0], S.h.eye[1] + .001, S.h.eye[2] - .008)).concat(nose))), n = eg.attributes.position.count, J = new Uint16Array(n * 4), W = new Float32Array(n * 4), hi = body.skeleton.bones.findIndex(b => b.name == 'Head'); for (let i = 0; i < n; i++) { J[i * 4] = hi; W[i * 4] = 1 } eg.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); eg.setAttribute('skinWeight', new T.BufferAttribute(W, 4));
  // light that fills each socket from rim to rim, brightest in the middle; it draws in with the skull under a hood
  const em = new T.MeshStandardMaterial({ color: '#000', emissive: '#3f8fd0', emissiveIntensity: 2.2, roughness: 1 }), E_ = S.h.eye.map(v => v.toFixed(4)); em.customProgramCacheKey = () => 'boneEye6'; em.onBeforeCompile = s => { s.uniforms.uBn = { value: m.color }; s.uniforms.uSm = U.uSm; s.uniforms.uHo = U.uHo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 eq;varying float ns;uniform float uSm,uHo;').replace('#include <begin_vertex>', `#include <begin_vertex>\nns=step(uv.x,-.5);eq=vec2(abs(position.x)-${E_[0]},position.y-${E_[1]});transformed=mix(transformed,vec3(0.,1.69,-.012),max(.24*uSm,uHo));`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 eq;varying float ns;uniform vec3 uBn;').replace('#include <color_fragment>', '#include <color_fragment>\nif(ns>.5||eq.x<-.017)diffuseColor.rgb=uBn*.16;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float k=length(eq/vec2(.0265,.0245));totalEmissiveRadiance=totalEmissiveRadiance*mix(.85,.40,smoothstep(.1,.95,k))+vec3(.55)*(1.-smoothstep(.0,.42,k));if(ns>.5||eq.x<-.017)totalEmissiveRadiance=vec3(0.);}') };
  const eyes = new T.SkinnedMesh(eg, em); eyes.name = 'Eyes'; eyes.bind(body.skeleton, body.bindMatrix); eyes.frustumCulled = false; body.parent.add(eyes); return { bones: o, eyes };
}
