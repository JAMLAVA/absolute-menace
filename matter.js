import * as T from 'three';
// What a suit, a mask or a cape is made of. Each one is the same surface with its own shine, worked out in the shader, so there is no picture to load and nothing to see when it is left on Standard.
export const MATTER = [['std', 'Standard'], ['cloth', 'Cloth'], ['leather', 'Leather'], ['satin', 'Satin'], ['gloss', 'Glossy'], ['metal', 'Metal'], ['chrome', 'Chrome']];
const NUM = { satin: 1, gloss: 2, metal: 3, chrome: 4, leather: 5, cloth: 6 };
export const matN = v => NUM[v] || 0;
const FN = `
uniform float uMt;float mtL=0.,mtS=0.;
float mtR_(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float mtN_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 o=vec2(0.,1.);return mix(mix(mix(mtR_(i),mtR_(i+o.yxx),f.x),mix(mtR_(i+o.xyx),mtR_(i+o.yyx),f.x),f.y),mix(mix(mtR_(i+o.xxy),mtR_(i+o.yxy),f.x),mix(mtR_(i+o.xyy),mtR_(i+o.yyy),f.x),f.y),f.z);}
`;
// k: which material, w: how much of it this pixel gets, pos: where the pixel is on the cloth, in metres
const BODY = (k, w, pos, dull, soft) => `
float mtK=${k},mtW=mtK>.5?clamp(${w},0.,1.):0.;vec3 mtC=diffuseColor.rgb;
if(mtW>.01){float mr=.13,mm=0.;vec3 mc=mtC;
if(mtK<1.5){mr=.34;mm=.5;mc*=1.08;}
else if(mtK<2.5){}
else if(mtK<3.5){mr=.33;mm=1.;mc=mix(mc,vec3(1.),.07)*1.12;}
else if(mtK<4.5)mm=1.;
else if(mtK>5.5){mr=.85;mtL=mtW;}
else{/* leather: a soft, slightly uneven sheen, and a fine grain that only shows up close. The bumps lean the light a little each way, so nothing has a hard edge */
vec3 mp=${pos};float mw=max(length(dFdx(mp)),length(dFdy(mp))),f=1.-smoothstep(.25,.75,mw*330.),n=mtN_(mp*13.);
vec3 a=vec3(mtN_(mp*330.),mtN_(mp*330.+19.),mtN_(mp*330.+41.))-.5,b=vec3(n,mtN_(mp*26.+5.),mtN_(mp*26.+11.))-.5;
mc*=(.84+.12*n)*(1.+.22*a.x*f);mr=.37+.10*n;normal=normalize(normal+mtW*(a*.24*f+b*.13));}
diffuseColor.rgb=mix(diffuseColor.rgb,mc,mtW);roughnessFactor=mix(roughnessFactor,mr,mtW);metalnessFactor=mix(metalnessFactor,mm,mtW);}
${dull ? 'mtL=max(mtL,' + dull + ');' : ''}${soft ? 'mtS=1.;' : ''}
#include <lights_physical_fragment>`;
const POST = `#include <opaque_fragment>
if(mtW>.01&&(mtK>2.5&&mtK<4.5||mtK<1.5)){float ml=.6;
#ifdef USE_ENVMAP
ml=clamp(dot(getIBLIrradiance(normal),vec3(.106)),.05,1.3);
#endif
if(mtK<1.5){float r=1.-abs(dot(normal,normalize(vViewPosition)));gl_FragColor.rgb+=mtW*ml*r*r*(.30*mtC+.05);}
else{vec3 mr_=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);float mu=mr_.y+.10*sin(3.*atan(mr_.x,mr_.z)),me=mtK<3.5?.42:.07,s=smoothstep(.02-me,.02+me,mu),k=mix(mix(.62,mtK<3.5?.34:.04,smoothstep(-.95,-.06,mu)),mix(mtK<3.5?1.35:1.7,mtK<3.5?.6:.42,smoothstep(.02,.85,mu)),s);k+=(mtK<3.5?.5:1.6)*smoothstep(mtK<3.5?.80:.93,.985,dot(mr_,normalize(vec3(.45,.75,.48))));vec3 t=mix(mtC,vec3(1.),.08*s);gl_FragColor.rgb=mix(gl_FragColor.rgb,min(gl_FragColor.rgb*.45+t*k*ml*.9,vec3(1.02)),mtW);}}`;
// m: the material to change. o.u: the uniform that says which; o.k, o.w, o.pos: shader text; o.uv: laid out by the sheet's own corners, that many metres wide and tall; o.soft: light fades across it with no edge, for a sheet full of small folds; o.dull: where it never shines, whatever it is made of; o.local: laid out by the piece's own shape, with a name of its own
export const makeMatter = (m, o) => {
  const f = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) {
    f?.call(m, s, r); s.uniforms.uMt = o.u;
    if (o.local) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 mtQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nmtQ=position;');
    if (o.uv) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 mtU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nmtU=uv*vec2(' + o.uv + ');');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (o.uv ? 'varying vec2 mtU;' : o.local ? 'varying vec3 mtQ;' : '') + FN)
      .replace('#include <lights_physical_fragment>', BODY(o.k || 'uMt', o.w || '1.', o.uv ? 'vec3(mtU,0.)' : o.local ? 'mtQ' : o.pos, o.dull, o.soft)).replace('#include <opaque_fragment>', POST)
      // cloth has no shine at all, and shades softly from light to dark
      .replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace(/float celN=([^;]*);/, 'float celN=mix($1,.16+.84*smoothstep(0.,.8,dotNL),max(mtL,mtS));').replace(/reflectedLight\.directSpecular \+= [^;]*;/g, 'if(mtL<.5)$&'));
  };
  m.customProgramCacheKey = () => 'mt' + T.ShaderChunk.lights_physical_pars_fragment.length + (o.dull || '') + (o.soft ? 's' : '') + (o.w || '') + (o.uv || '') + (o.local || '') + '|' + key.call(m); return m;
};