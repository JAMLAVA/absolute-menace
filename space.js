// The view from space: the Earth, its cities and the dive through the clouds.
// Runs on its own thread while a city is being built, so the picture never stops; the game takes the same scene over once it is ready.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const { min, max, sin, cos, PI, exp, abs, floor } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D2 = PI / 180;
// coastlines from Natural Earth (public domain), thinned to 1,555 points
const LAND = String.raw`-149,-200 PNCSbR
-398,-199 LQKTWQVN
-113,-195 TPSM?NHR_XZQ
-247,-180 WPIQJRZQ
-171,-177 PNKPHRSSVQRUTSVL
-450,-212 lSqNxQ6USUGSbQ]SITCQJTPTeP_SPTUQzSySUNpPSRKSNTeOcRSSsMfSUTNWTX[V_UROFOOOSPHLZJTJ7IAQZNFPQOTOiNhNTOiUdPwUNTBPQTzX]TPSaWlPgUYOXSuP^SVT^NzZeLWR^PSNMNTPNNVP[WZR_W[QTSUObQ[QYUYNfScNYSpQRTWMgQYMaQeLkNLLIOKLTMVODPLMlIiPUP
-169,-135 WOJOFTKUZNVUUM
363,-102 YQOLMONWRR
433,-102 TPMLROMPOMKOMRRTb]
437,-90 VLURKHOPPUORSWLXUORO
-450,-41 NOSSSRPP
125,-34 RLOQK9MOMSPZSTQZYVUWSM
359,-34 UNTGWMSLTQWHRLOHIBIMNTMOJSNVMRRTMOTWLLMVITDOKMHQINMTSUN[MWRPQSSONVSXROWU[TWYSOPSVVURWOTWURPSRQXNTRRPNK^JTWR[SQSK
272,-17 VR^LDRDTSSXO
380,-14 KONSURSPTUQM
335,-3 RMTPXUbKYLPNULVNJRIWLMHTMPTTOVFUOPOTURNQLUVRUO
313,4 MNHQSLWSMNUIOQRSNQOUPQQJNRRUOSTYSS]R
265,-15 NQKUGcIXQSWPcDPOWKQJ
295,5 SNOQLENQMSJRMYSUSPWU[ZWNLKSN
316,21 QNPOQSOPQNOROVOPOORTYSQSSN
203,15 OQPSQYSOSMPM
303,46 TQQNONQMWOQNOSKSQRORQURPRWRQ
-181,50 WPUOJPPOJSVRNSTR
276,47 MPQSUSSPOO
-199,57 aKHPRRLTKTIOWTXP
303,57 POPSRUTROL
39,96 PMNRMSYR
23,103 RLNQPUTR
352,93 PLIPMNPSFPTONLNVYWXQTURPWUSXSQSNNJ
360,110 TRRNKNMSPNNQQSTSSWVM
-309,121 LRJVXPVL
-140,127 OOSQXNQLOQPSOONSJQVYTSQO
359,127 TLMRONTLOSOOQZPWQTTRPSTH
-17,131 IPSSPTVTVONL
-8,147 ONVQNMTQWITQQM?NVUMRSRQTTQRRLSPSPPPUSVVQ
-213,164 _LKQORKOMRTVSQ
-36,166 PPTODMGRTRKRVRKRSSYObS
-450,172 _MROQSWPVOKPPNCSPSNQRPPOQQKQULQPCOIMMRDPMMTOQMMORPMPPNMPMMN[RUf]STFLOTKQKLSPGPQSMQ>P@FXNVRTMNGMLHINPNREHVJPMJOPWSQLTRUORINSUPRHMPPTNZQQOILXIOOSOPMJGJMDMPOPQQSMRKLPPYGRMQLGJQTMSNTMSQSOQOFZHUFIUNZMVQOR[M_LNNRRWJ]NQQOHPPMFHMPPCKKGgO_KPG^EPFROUMOIUMVLQXDRTRQQLWQWWRLYLLLPMKMJOPOIMDNO[H]OWH]QUOLMWY@TNSIUJ[HPOVNcUQNHA?@NKQHTKRGONDHSFIMQJKJFJIQJONSQWI]O_J[RZUWPZNYI[S]NUNPNQMVMQEMJRIOFXKZLTOXUYO[W]^ZRWWUSU[PZUgRUPOIiISRQUUReLVSXOW[QVHOESMXYU]S^NVRTSEYWVFOUNKOMSSSKRLMNKTNKNMSNQSOPQNRTJORQMOQJ[QTA[OPQNbGMRRMNOPV@]KNIQQNKONLRPLLIONSKQPcTRbQSRQVIVQSXQPSTPVSRSWSSUYRSROURUVRQORPNOTMURUOZTVPUSRWWPRTNSbSNRDPMSRWZVNSLPONIMOMUNLNOJIOK]LNJQOZwgiTYONPTPSRhLSNNP@RUOQMWPOSSRWOSROSWSVPRSOUXQRONPSPeVSQOP_RTPTRNSRRgLSSKSQUYVXOOOSNPNTOKLTPXUOSRRNSSTNSURQSSPPNTQPSUR[ONVcRORTSuTZTXN[RXOELvNQSZQUPSOOPXNTTfPOSTRjPYMbQVNeQUOTRORRRgPUO
123,103 TOOPONRNYOURNZVQNTOOPULVXRQTQRLRFKWH
-239,173 JPNSSQRRXO
-450,179 NOTS
-226,174 QNTSVLUUQTXPUPONSPLNKQMMBJMIUQSMlLRLVLTTNWZULWTTOW[Q]NRKUPYVYHOP^MUMQNFMAQEHbWTPNOSMXPTTRNDKOQQSUSJQHLSMHOUQLQOLOSRNONPVQNPRTJCGTEPMNSNYNSDRQNOQGRKNONOEUIVNWSTRRVYRMC[QTOPGWKVSXOVWYTRPOPRKRSPSUTVMYPXSOPRP_GYPXNTJPMUPRORSYNRN]Q]KSLPMHFPEMGNOCLNGDCKPLSUJKLIQRLOPKQROTPMNPMMPPOVOHHTMJPONHWPXUVMQTXTPRVPRPNOQT[PVV^UsMWFWHfMTPTVVNRQTZ_O]MRNMEXQTLVHSHWMO?XLUPXIXQSIWMXORQL_@PPLVPTJUTSMTMZHUHaR_OWUQSOPVEUPUNRE_/XNQROHOSVILSPNOGLAMeYRTEQQSLQLVUUZROSSRGPITZSXPDW^VaSlNlNeSTSWOTRQPXQcOTPNP_QTOTSNRSRVQ]NYQQSSQUQQNUVLSQTTSWOTNOPVQ
-285,183 OPZPTRVNRROTXPTLYNMQROERBOJSNS^RCQPRWRHRUT[R
-191,183 IPNRRR[P
-216,183 SOYTVOPOXS[MUR]MTOLPdLLLJUNQQOYKPPHSXMDSHVHPRS[RTVBW7RORTRMQPTVTWRPO
-251,185 YPOOUPPOMPGTVRNRTS
-233,182 KOPSRT_QJN
-301,178 JPJTVUOSYQbOHNNN
363,189 OOCQLRVScP
-246,192 SPPMJRQRMQQS[R
-271,191 WPPO?OVSEQNQVTcONSVQ
144,177 GQLT]XPRaTfQ6LJLQOVO
-237,193 aMgQTPPP2QMUIRWR
-291,194 ONFPNQUS^S
-250,196 FRNRVQZO
263,196 CPWTYO
46,199 YOKPLMGTJUgQ
64,201 VPMP>RNRYQ_Q
250,197 DRHT^S[MQO
-218,199 TPEODTORVTWQ_M
-171,208 cOCOVQCLCPTQOQTOFNUPKO9RVSOSZPISXSMT^QCQGUrTnQ
-68,209 cO6OhQSPNPfSYO>NWQLNQNTOIQUORONQUOFNTNKRXOROLPLTRONP[P:L:KNLMOROOLISJSF]RSORYXGPRTYPETTSKWGT?QIT^QATfSKSfVlRbOKTYR|R`;
const AL = (() => { let s = ''; for (let c = 35; c < 127; c++) { const k = String.fromCharCode(c); if (!'$<\\`\''.includes(k)) s += k } return s })();
export const ER = 1000, EC = V(0, 3000, 0);
const onE = (lat, lon, r = 1, o = V()) => o.set(cos(lat * D2) * sin(lon * D2), sin(lat * D2), cos(lat * D2) * cos(lon * D2)).multiplyScalar(r);

function landMask(w) {
  const h = w / 2, c = typeof document == 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = w / 1500; const X = a => (a * .4 + 180) / 360 * w, Y = b => (90 - b * .4) / 180 * h;
  x.beginPath();
  for (const l of LAND.split('\n')) { const [st, d] = l.split(' '); let [a, b] = st.split(',').map(Number); const a0 = a, b0 = b; for (const f of [-900, 0, 900]) { a = a0 + f; b = b0; x.moveTo(X(a), Y(b)); for (let i = 0; i < d.length; i += 2) { a += AL.indexOf(d[i]) - 43; b += AL.indexOf(d[i + 1]) - 43; x.lineTo(X(a), Y(b)) } x.closePath() } }
  x.fill(); x.stroke(); x.fillRect(0, Y(-83 / .4), w, h); return c }

const NOI = `float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*n3(p);p=p*2.07+11.3;a*=.5;}return s;}
float rg(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*(1.-abs(2.*n3(p)-1.));p=p*2.1+7.7;a*=.5;}return s;}
vec3 sph(vec2 u){float o=(u.x-.5)*6.2831853,a=(u.y-.5)*3.1415927;return vec3(cos(a)*sin(o),sin(a),cos(a)*cos(o));}`;
// the menu opens over one of these: longitude and latitude the picture is centred on
const LANDS = [[-100, 17], [-60, -36], [14, 22], [20, -17], [98, 9], [134, -48]];
const QUAD = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
// dry country, mountains and crowded country, as soft ellipses: longitude, latitude, half width, half height, strength
const DRY = [[4, 23, 24, 9, 1], [24, 23, 16, 9, 1], [46, 23, 11, 9, 1], [57, 31, 9, 6, .8], [62, 41, 15, 6, .75], [84, 40, 9, 4, .9], [103, 42, 12, 5, .85], [71, 27, 5, 4, .7], [132, -25, 17, 8, .95], [-112, 34, 8, 6, .85], [-105, 27, 6, 5, .8], [-114, 40, 6, 4, .55], [18, -24, 7, 7, .8], [46, 6, 6, 6, .7], [-69, -24, 3, 8, .9], [-68, -44, 4, 9, .65], [-78, -9, 2, 7, .8], [-100, 39, 6, 9, .3]];
const MTN = [[-110, 45, 8, 16, 1], [-120, 40, 4, 12, .7], [-140, 62, 14, 5, 1], [-71, -20, 4, 34, 1], [-77, 2, 4, 9, .9], [85, 32, 17, 5, 1.2], [72, 38, 7, 5, 1.1], [98, 30, 6, 6, 1], [10, 46.5, 5, 1.8, 1], [43, 42.5, 6, 1.6, .9], [51, 34, 9, 5, .6], [35, 38.5, 7, 2, .5], [38, 9, 4, 5, .7], [96, 50, 14, 5, .7], [138, 36, 3, 3, .8], [15, 65, 5, 6, .6], [59, 60, 2.5, 8, .5], [-80, 38, 4, 6, .35], [-4, 32, 6, 2.5, .6], [150, 63, 18, 7, .6], [29, -29, 3, 3, .7], [148, -36, 3, 4, .5], [170, -44, 2, 3, .9], [-42, 72, 20, 12, .2]];
const POP = [[-74, 41, 5, 3, 1], [-77, 38, 5, 3.5, .8], [-82, 40, 10, 5, .55], [-88, 41, 5, 3, .8], [-118, 34, 3, 2, 1], [-122, 38, 2, 2, .9], [-122, 47, 2, 2, .6], [-96, 31, 6, 4, .6], [-81, 27, 3, 3, .8], [-99, 19.5, 4, 2, .9], [-115, 36, 1, 1, 1], [-104, 40, 2, 2, .5], [2, 49, 7, 5, .8], [8, 50, 9, 4, .9], [-1, 52, 3, 3, 1], [10, 45, 5, 2, .9], [22, 48, 14, 6, .5], [37, 55, 5, 3, .8], [-3, 40, 6, 3, .5], [31, 30, 1.5, 3, 1.2], [31, 27, .8, 5, .9], [35, 32, 2, 3, .8], [51, 25, 6, 2.5, .8], [46, 30, 5, 4, .5], [77, 25, 9, 6, .8], [77, 12, 4, 5, .6], [88, 23, 4, 3, .9], [101, 14, 3, 3, .6], [107, -7, 5, 1.6, .9], [104, 1, 3, 3, .6], [114, 23, 4, 2, 1], [118, 32, 6, 5, .9], [115, 37, 7, 4, .8], [127, 37, 2, 2, 1.1], [137, 35.5, 5, 2, 1.1], [121, 24, 1.2, 2, 1], [121, 15, 2, 2, .8], [-46, -23, 5, 3, .8], [-43, -22, 2, 1.5, 1], [-58, -34, 3, 2, .8], [-71, -33, 1.6, 2, .7], [-74, 5, 3, 3, .5], [-38, -8, 3, 6, .4], [28, -26, 3, 2, .8], [7, 6, 5, 3, .5], [151, -34, 2, 2, 1], [145, -38, 2, 1.5, .9], [153, -27, 1.5, 2, .7], [-3, 34, 6, 2, .4]];
const gl = a => `vec4[${a.length}](${a.map(e => `vec4(${e.slice(0, 4).map(v => v.toFixed(2)).join()})`).join()})`, gs = a => `float[${a.length}](${a.map(e => e[4].toFixed(2)).join()})`, blob = (n, a) => `float ${n}(vec2 g){vec4 q[${a.length}]=${gl(a)};float s[${a.length}]=${gs(a)};float m=0.;for(int i=0;i<${a.length};i++){vec2 d=(g-q[i].xy)/q[i].zw;m=max(m,s[i]*exp(-dot(d,d)*.9));}return m;}`;

/* Two painted sheets, made once: the ground (alpha: city lights) and the clouds */
export function paint(r, w) {
  const mk = (w_, frag, uni, fmt) => { const t = new T.WebGLRenderTarget(w_, w_ / 2, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, depthBuffer: false, format: fmt || T.RGBAFormat }); t.texture.anisotropy = 8; const s = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader: frag, uniforms: uni, depthTest: false, depthWrite: false })); m.frustumCulled = false; s.add(m); const o = r.getRenderTarget(); r.setRenderTarget(t); r.render(s, new T.Camera()); r.setRenderTarget(o); m.geometry.dispose(); m.material.dispose(); return t };
  const mt = new T.CanvasTexture(landMask(w)); mt.wrapS = T.RepeatWrapping; mt.minFilter = T.LinearMipmapLinearFilter; mt.colorSpace = T.NoColorSpace;
  const land = mk(w, `uniform sampler2D m;varying vec2 u;${NOI}${blob('dry', DRY)}${blob('mtn', MTN)}${blob('pop', POP)}
  float hgt(vec3 p,float k){return fb(p*7.)*.35+k*rg(p*15.)*.95;}
  void main(){vec3 p=sph(u);vec2 g=vec2((u.x-.5)*360.,(u.y-.5)*180.);vec2 w=vec2(fb(p*38.)-.5,fb(p*38.+9.)-.5);vec2 q=u+w*vec2(.0032/max(cos((u.y-.5)*3.1415927),.14),.0064);
   float L=smoothstep(.40,.60,texture2D(m,q).r),nr=textureLod(m,u,4.5).r,nw=textureLod(m,u,6.).r,la=abs(g.y),n=fb(p*9.),n2=fb(p*30.);
   vec2 gw=g+(vec2(n,fb(p*9.+5.))-.5)*16.;float d=dry(gw),k=mtn(g+(w)*9.);
   vec3 jun=vec3(.030,.105,.022),tem=vec3(.070,.135,.034),sav=vec3(.235,.200,.070),bor=vec3(.050,.095,.045),tun=vec3(.21,.20,.135),san=vec3(.56,.36,.165),roc=vec3(.29,.225,.155),ice=vec3(.80,.86,.92);
   vec3 c=mix(jun,sav,smoothstep(7.,17.,la+(n-.5)*14.));c=mix(c,tem,smoothstep(24.,34.,la+(n-.5)*12.));c=mix(c,bor,smoothstep(47.,56.,la+(n-.5)*12.));c=mix(c,tun,smoothstep(62.,69.,la+(n-.5)*8.));c*=.72+.6*n2;
   c=mix(c,san*(.72+.5*n2)*mix(vec3(1.),vec3(1.12,.80,.62),smoothstep(.45,.62,n)*step(100.,g.x)),smoothstep(.22,.62,d+(n-.5)*.5));
   float e=hgt(p,k),e1=hgt(normalize(p+vec3(-.0022,.0022,0.)*1.),k);c=mix(c,roc,smoothstep(.35,.95,k*rg(p*15.)*1.5));c=mix(c,ice,smoothstep(.62,.80,k*rg(p*15.)+la*.0022));c*=clamp(1.+(e-e1)*9.,.45,1.7);
   float gr=exp(-pow((g.x+42.)/17.,2.)-pow((g.y-73.)/11.,2.));c=mix(c,ice*(.9+.2*n2),max(smoothstep(.45,.6,gr+(n-.5)*.2),max(smoothstep(-62.,-66.,g.y),smoothstep(76.,81.,g.y+(n-.5)*8.))));
   vec3 s=mix(vec3(.007,.032,.085),vec3(.012,.060,.125),fb(p*4.)*.8);s=mix(s,vec3(.025,.145,.20),smoothstep(.02,.42,nw)*.65);s=mix(s,vec3(.075,.31,.33),smoothstep(.20,.55,nr)*smoothstep(48.,26.,la)*.85);s=mix(s,ice*(.84+.16*n2),g.y>0.?smoothstep(73.,79.,la+(n-.5)*13.+(n2-.5)*5.):smoothstep(66.,71.,la+(n-.5)*9.+(n2-.5)*4.));
   c=mix(s,c,L);float cn=n3(p*260.),lt=L*pop(g)*(.25+1.5*smoothstep(.50,.92,cn)*smoothstep(.30,.75,n3(p*90.)))*(1.-smoothstep(.5,.8,d)*.4);
   gl_FragColor=vec4(sqrt(c),clamp(lt*.8,0.,1.));}`, { m: { value: mt } });
  const cloud = mk(w / 2, `varying vec2 u;${NOI}void main(){vec3 p=sph(u);vec3 q=p*3.2;vec3 wr=vec3(fb(q+1.7),fb(q+8.3),fb(q+4.1))-.5;float a=fb(p*vec3(4.5,7.5,4.5)+wr*2.6),b=fb(p*22.+wr*5.),la=abs((u.y-.5)*180.);
   float bnd=.07*exp(-pow((la-4.)/7.,2.))+.075*exp(-pow((la-52.)/15.,2.))-.06*exp(-pow((la-25.)/9.,2.));float c=smoothstep(.50,.78,a*.82+b*.24+bnd);gl_FragColor=vec4(c,fb(p*13.+3.),b,1.);}`, {});
  mt.dispose(); return [land, cloud] }

/* The same sheets as pictures, painted beforehand (bake.py makes them again if paint changes). Painting them on the spot kept the graphics card busy for seconds */
let SH = null, shs = null; export const sheets = () => SH ||= Promise.all(['land', 'lights', 'clouds'].map(async n => { const q = await fetch(new URL(`./space/${n}.webp`, import.meta.url)); if (!q.ok) throw Error(q.status); return createImageBitmap(await q.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) })).then(a => shs = a, e => { console.warn('sheets', e); return null });
const sheet = b => { const t = new T.Texture(b); t.wrapS = T.RepeatWrapping; t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.colorSpace = T.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return { texture: t, dispose() { t.dispose() } } };

const EARTH = `varying vec3 l,n,w;uniform sampler2D tL,tC,tN;uniform float nt;uniform vec3 sun;uniform float t,cl;
vec2 eq(vec3 p){return vec2(atan(p.x,p.z)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.1415927+.5);}
vec4 tx(sampler2D s,vec2 u){vec2 v=vec2(fract(u.x+.5)-.5,u.y);return fwidth(u.x)<fwidth(v.x)+.0005?texture2D(s,u):texture2D(s,v);}`;
export class Space {
  /* r: the renderer to paint the sheets with. cities: [{lat,lon}] */
  constructor(r, cities, o = {}) {
    this.c = cities; this.root = new T.Group(); this.mode = 'menu'; this.t = 0; const [lo_, la_] = LANDS[Math.floor(Math.random() * LANDS.length)]; this.st = { yaw: lo_, pit: la_, mp: la_, D: 1830, ox: -.34, oy: -1.70, vy: 0, vp: 0, sel: -1, fl: 0, k: 0 }; this.drag = false; this.aspect = 1.78; this.fov = 50; this.white = 0; this.shk = 0;
    const pic = !!shs, [land, cloud, lamp] = this.rt = pic ? [sheet(shs[0]), sheet(shs[2]), sheet(shs[1])] : paint(r, o.size || 4096), g = this.g = new T.Group(); g.position.copy(EC); this.root.add(g); this.sun = V(-.62, .42, .66).normalize();
    const U = this.U = { tL: { value: land.texture }, tC: { value: cloud.texture }, tN: { value: (lamp || land).texture }, nt: { value: pic ? 1 : 0 }, sun: { value: this.sun }, t: { value: 0 }, cl: { value: 1 } }, vs = 'varying vec3 l,n,w;void main(){l=normalize(position);n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', sg = new T.SphereGeometry(ER, 160, 90);
    g.add(this.earth = new T.Mesh(sg, new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: EARTH + `void main(){vec3 N=normalize(n),E=normalize(cameraPosition-w);vec2 u=eq(normalize(l)),uc=u+vec2(t*.00045,0.);vec4 g=tx(tL,u);if(nt>.5)g.a=tx(tN,u).r;vec3 c=g.rgb*g.rgb;float d=dot(N,sun),day=smoothstep(-.10,.42,d),sea=smoothstep(.10,.0,c.r-c.b*.62)*step(c.r,.12);
      float k=tx(tC,uc).r*cl,sh=tx(tC,uc+vec2(-.0016,.0012)).r*cl;vec3 H=normalize(sun+E);float sh_=max(dot(N,H),0.),sp=(.10*pow(sh_,24.)+.16*pow(sh_,90.))*sea;
      c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.18);/* ice: not a lamp. Blue in its hollows, with drifts and cracks to it */float ic=smoothstep(.42,.72,min(c.r,min(c.g,c.b)));if(ic>0.){float i_=tx(tC,u*3.+.17).g*.6+tx(tC,u*9.+.41).g*.4;c=mix(c,mix(vec3(.30,.40,.52),vec3(.50,.54,.58),smoothstep(.25,.75,i_)),ic);}vec3 r=c*(1.75*day*(1.-.6*sh))+vec3(1.,.86,.62)*sp*.30*day+c*.012;r=mix(r,vec3(.92,.95,1.)*(1.25*day+.004)*(.62+.55*tx(tC,uc*2.).g),k*.93);/* nothing the sun lights may burn out to plain white */float mx=max(r.r,max(r.g,r.b));if(mx>.5)r*=(.5+.36*(1.-exp(-(mx-.5)/.36)))/mx;
      r+=vec3(1.7,.98,.40)*g.a*g.a*1.5*(1.-k*.7)*smoothstep(.12,-.12,d);float f=pow(1.-max(dot(N,E),0.),3.2);r=mix(r,vec3(.22,.50,1.)*(1.55*smoothstep(-.25,.5,d)),f*.78);r+=vec3(.9,.30,.10)*exp(-pow((d+.02)/.09,2.))*.10*(1.-f);gl_FragColor=vec4(r,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })));
    // the air: a thin blue shell seen edge on
    g.add(this.air = new T.Mesh(new T.SphereGeometry(ER * 1.075, 120, 70), new T.ShaderMaterial({ uniforms: U, vertexShader: vs, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fragmentShader: `varying vec3 l,n,w;uniform vec3 sun;void main(){vec3 N=normalize(n),E=normalize(cameraPosition-w);float r=length(cross(E,w-vec3(${EC.toArray().map(v => v.toFixed(1)).join()})))/${ER.toFixed(1)};float a=exp(-max(r-1.,0.)*46.)*smoothstep(1.075,1.04,r);vec3 q=normalize(w-vec3(${EC.toArray().map(v => v.toFixed(1)).join()}));float d=dot(q,sun);gl_FragColor=vec4(mix(vec3(.9,.38,.16),vec3(.20,.50,1.),smoothstep(-.12,.22,d))*a*1.35*smoothstep(-.32,.35,d),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })));
    // stars and the glow of the sun
    this.root.add(this.sky = new T.Mesh(new T.SphereGeometry(4300, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 sun;uniform float t;${NOI}
      vec3 st(vec3 v,float s,float th){vec3 q=v*s,i=floor(q),f=fract(q)-.5;float a=h3(i);vec3 o=(vec3(h3(i+3.1),h3(i+7.7),h3(i+13.3))-.5)*.6;float b=smoothstep(.16,.0,length(f-o))*step(th,a);return b*mix(vec3(1.,.82,.62),vec3(.70,.84,1.),h3(i+21.))*(.35+2.2*pow(h3(i+5.5),4.));}
      void main(){vec3 v=normalize(d);vec3 c=vec3(.0016,.0024,.0060);float b=exp(-pow(dot(v,normalize(vec3(.35,.80,-.35)))*3.2,2.));c+=b*vec3(.030,.028,.045)*smoothstep(.32,.75,fb(v*5.));c+=st(v,95.,.972)+st(v,210.,.955+.02*(1.-b))*.55;float s=max(dot(v,sun),0.);c+=vec3(1.,.86,.66)*(pow(s,900.)*8.+pow(s,60.)*.10);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }))); this.sky.frustumCulled = false; this.sky.renderOrder = -5;
    // pins
    const n = cities.length, pg = new T.BufferGeometry(), P_ = new Float32Array(n * 3); cities.forEach((c, i) => onE(c.lat, c.lon, ER * 1.004).toArray(P_, i * 3)); pg.setAttribute('position', new T.BufferAttribute(P_, 3)); this.pa = new T.BufferAttribute(new Float32Array(n * 4), 4); pg.setAttribute('k', this.pa); this.pu = { px: { value: 1 }, a: { value: 0 }, t: U.t };
    g.add(this.pins = new T.Points(pg, new T.ShaderMaterial({ uniforms: this.pu, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'attribute vec4 k;uniform float px,a,t;varying vec3 c;varying float s,f;void main(){c=k.rgb;s=k.a;vec4 w=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*position);f=smoothstep(.02,.16,dot(n,normalize(cameraPosition-w.xyz)))*a;gl_Position=projectionMatrix*viewMatrix*w;gl_PointSize=px*(s>1.5?46.:s>.5?30.:20.);}', fragmentShader: 'varying vec3 c;varying float s,f;uniform float t;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),z=s>1.5?.30:s>.5?.40:.50,w=fwidth(r);float d=smoothstep(z+w,z-w,r),o=smoothstep(z+.16+w,z+.16-w,r);float q=fract(t*.55),rn=s>.5?smoothstep(.09,.0,abs(r-mix(z,.95,q)))*(1.-q):0.;vec3 k=mix(vec3(.02),c,d);float a=max(o,rn*.9);if(o<.5)k=mix(c,k,o);gl_FragColor=vec4(k,a*f);\n#include <colorspace_fragment>\n}' })));
    this.lab = new Float32Array(n * 3);
    // the clouds he falls through
    this.fu = { tC: U.tC, t: { value: 0 }, as: { value: 1.78 }, tint: { value: new T.Color('#b8986a') }, wh: { value: 1 }, sp: { value: null }, fr: { value: 0 }, sa: { value: 0 } };
    this.fall = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.fu, depthTest: false, depthWrite: false, vertexShader: QUAD, fragmentShader: `varying vec2 u;uniform sampler2D tC,sp;uniform float t,as,wh,fr,sa;uniform vec3 tint;float h(float n){return fract(sin(n*127.1)*43758.5453);}
      void main(){vec2 p=(u*2.-1.)*vec2(as,1.);p-=vec2(.10*sin(t*.31),-.16+.06*sin(t*.43));float r=length(p);vec3 c=mix(mix(vec3(.40,.60,.84),sqrt(tint),.30),vec3(.13,.36,.72),smoothstep(-.55,.75,p.y));c=mix(c,vec3(.66,.80,.93),.55*exp(-r*r*2.2));
       float ph=t*.62,b=floor(ph),f=ph-b;for(int i=0;i<9;i++){float z=(float(i)+f)/9.,id=float(i)-b,s=mix(.26,.010,pow(z,.55)),a=h(id)*6.28;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 o=vec2(h(id+3.),.32+.36*h(id+9.)),q=R*p*s;float d=textureLod(tC,o+q,0.).r,e=textureLod(tC,o+R*(p+vec2(-.09,.13))*s,0.).r,g=textureLod(tC,o+q*3.,0.).b;
        d=smoothstep(.22,.80,d+(g-.5)*.32);float al=d*smoothstep(0.,.22,z)*(1.-smoothstep(.80,1.,z))*.92;vec3 k=mix(vec3(1.02,1.,.98),vec3(.55,.66,.80),clamp(e*.75-.10+(.5-g)*.5,0.,1.));k=mix(vec3(.66,.78,.90),k,smoothstep(0.,.6,z));c=mix(c,k,al);}
       float an=atan(p.y,p.x)*46.,ia=floor(an),l=h(ia+1.),m=fract(l*7.+t*(1.3+l)*1.1);c+=smoothstep(.5,.0,abs(fract(an)-.5)*2.)*step(.72,l)*smoothstep(.09,.0,abs(r-.25-m*2.2))*.22*smoothstep(.2,.8,r);
       vec4 q=vec4(0.);if(sa>0.){vec2 v=(u*2.-1.)*vec2(as,1.)-vec2(.05*sin(t*1.1),-.12+.035*sin(t*1.7));float z=.62,ro=.10*sin(t*.9);v=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*v/z;if(max(abs(v.x),abs(v.y))<1.){vec2 k=v*.5+.5;float j=mod(fr,8.);q=texture2D(sp,(vec2(mod(j,4.),1.-floor(j/4.))+k)/vec2(4.,2.));}c=mix(c,q.rgb,q.a*sa);}
       c=mix(c,vec3(.93,.96,.98),wh);gl_FragColor=vec4(c,1.);}` })); this.fall.frustumCulled = false; this.fall.renderOrder = 50; this.fall.visible = false; this.root.add(this.fall); this.mkMet() }
  setPins(a) { a.forEach((p, i) => this.pa.setXYZW(i, p[0], p[1], p[2], p[3])); this.pa.needsUpdate = true }
  // the first thing the player ever sees: something burning comes in past the camera and hits the desert
  mkMet() { const g = this.mt = new T.Group(), add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }; g.add(new T.Mesh(new T.IcosahedronGeometry(5, 1), new T.MeshBasicMaterial({ color: 0xffe9c0 })));
    this.mu = { t: { value: 0 }, a: { value: 1 } }; const cone = (r, l, k) => { const m = new T.Mesh(new T.ConeGeometry(r, l, 24, 12, true).translate(0, l / 2, 0), new T.ShaderMaterial({ ...add, uniforms: { ...this.mu, L: { value: l }, k: { value: new T.Vector3(...k) } }, vertexShader: 'uniform float L,t;varying float h,f;void main(){h=position.y/L;vec3 p=position;p.xz*=1.+.18*sin(h*34.-t*26.);vec3 n_=normalize(normalMatrix*normal);f=abs(n_.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 k;uniform float a;varying float h,f;void main(){gl_FragColor=vec4(mix(k,vec3(1.,.22,.04),smoothstep(0.,.7,h))*pow(1.-h,1.7)*f*a*1.6,1.);}' })); m.renderOrder = 4; g.add(m) }; cone(6.5, 230, [1, .62, .22]); cone(12, 110, [1, .5, .16]);
    this.root.add(g); g.visible = false; this.hit = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ ...add, depthTest: false, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a;varying vec2 u;void main(){float r=length(u),c=exp(-r*r*70.)*3.*(1.-a*.4)+exp(-pow((r-a*.9)*16.,2.))*(1.-a)*.9+exp(-r*r*9.)*.7*(1.-a);gl_FragColor=vec4(vec3(1.,.74,.42)*c*smoothstep(1.,.8,r),1.);}' })); this.hit.visible = false; this.hit.renderOrder = 40; this.root.add(this.hit) }
  met(cam) { const S = this.st, k = S.dk, c = this.c[S.sel], n = onE(c.lat, c.lon, 1).applyQuaternion(this.g.quaternion), e = n.clone().multiplyScalar(ER * 1.001).add(EC), s = V(EC.x + 700, EC.y + 560, EC.z + 1850), q = cl(k / .78, 0, 1) ** 1.35, b = s.clone().sub(e).normalize();
    this.mt.visible = k < .78; this.mt.position.lerpVectors(s, e, q); this.mt.quaternion.setFromUnitVectors(V(0, 1, 0), b); this.mu.t.value = this.t; const h = cl((k - .78) / .22, 0, 1); this.hit.visible = h > 0; this.hit.material.uniforms.a.value = h; this.hit.position.copy(e); this.hit.quaternion.copy(cam.quaternion); this.hit.scale.setScalar(150) }
  go(mode, i) { const S = this.st; if (mode != 'meteor' && this.mt.visible + this.hit.visible) this.mt.visible = this.hit.visible = false; if (mode == 'meteor') { S.dk = 0; S.D0 = S.D; S.ox0 = S.ox; S.oy0 = S.oy; S.y0 = S.yaw; S.p0 = S.pit } if (mode == 'fall') { this.fall.visible = true; this.earth.visible = this.air.visible = this.pins.visible = this.sky.visible = false; this.fu.wh.value = 1; this.ft = 0 } if (mode == 'dive') { S.dk = 0; S.D0 = S.D; S.ox0 = S.ox; S.oy0 = S.oy; S.y0 = S.yaw; S.p0 = S.pit } this.mode = mode; if (i != null) this.pick(i) }
  pick(i) { this.st.sel = i; this.st.id = 0; this.st.fl = i >= 0 ? 1 : 0; this.st.vy = this.st.vp = 0 }
  /* where the globe may be: [x, y, r], the middle and radius of a free circle, in halves of the picture (x to the right, y up, r in halves of the height) */
  fit() { const S = this.st, q = this.view, th = Math.tan(this.fov * D2 / 2), a = this.aspect; if (!q) return null; const e = c => { const m = Math.atan(c - q[2] * th), n = Math.atan(c + q[2] * th); return [Math.tan((m + n) / 2), (n - m) / 2] }, [x, ax] = e(q[0] * th * a), [y, ay] = e(q[1] * th); return [ER * 1.1 / Math.sin(min(ax, ay)), x / th / a, y / th] }
  spin(dx, dy) { const S = this.st; S.id = 0; const k = .055 * (S.D - ER * .72) / 1500; S.fl = 0; S.yaw -= dx * k * 1.7; S.pit = cl(S.pit + dy * k * 1.7, -70, 75); S.vy = S.vy * .5 - dx * k * 50; S.vp = S.vp * .5 + dy * k * 50 }
  step(dt, cam, w, h) {
    const S = this.st, m = this.mode, e = r => 1 - exp(-dt * r), wide = w > h * 1.05; this.t += dt; this.U.t.value = this.t; this.aspect = w / h;
    if (m == 'fall') { this.ft += dt; this.fu.t.value = this.t; this.fu.as.value = w / h; this.fu.wh.value = this.out ? min(1, this.fu.wh.value + dt * 1.5) : max(0, 1 - this.ft * 1.1); this.fu.fr.value = floor(this.t * 12); return }
    const wd = (a, b) => ((b - a + 540) % 360 + 360) % 360 - 180;
    if (m == 'menu') { S.yaw += dt * .12; S.pit += (S.mp - S.pit) * e(1.4); const L = this.L || { gd: 1830, gx: -.34, gy: -1.70 }; S.D += ((wide ? L.gd : 1900) - S.D) * e(2.2); S.ox += ((wide ? L.gx : .1) - S.ox) * e(2.6); S.oy += ((wide ? L.gy : -1.15) - S.oy) * e(2.6) }
    else if (m == 'globe') { const c = this.c[S.sel]; /* left alone, it turns slowly east, so the cities on the far side come round. It waits while one is pointed at */ S.id = this.drag || this.still ? 0 : (S.id || 0) + dt; if (S.id > 6 && !this.calm) { S.fl = 0; S.vy = S.vp = 0; S.yaw += dt * 4 * min(1, (S.id - 6) / 2); S.pit += (22 - S.pit) * e(.3) } else if (S.fl && c) { S.yaw += wd(S.yaw, c.lon) * e(4); S.pit += (cl(c.lat, -60, 65) - 4 - S.pit) * e(4) } else if (!this.drag) { S.yaw += S.vy * dt; S.pit = cl(S.pit + S.vp * dt, -70, 75); S.vy *= exp(-dt * 2.4); S.vp *= exp(-dt * 2.4) } const f = this.fit() || [3000, wide ? -.17 : 0, wide ? 0 : .3]; S.D += (max(f[0], ER * 1.5) - S.D) * e(3.2); S.ox += (f[1] - S.ox) * e(3.2); S.oy += (f[2] - S.oy) * e(3.2) }
    else if (m == 'meteor') { S.dk = min(1, S.dk + dt / 5.6); const k = S.dk, c = this.c[S.sel], a = min(1, k * 2.6), f = a * a * (3 - 2 * a), z = k * k * (3 - 2 * k); S.yaw = S.y0 + wd(S.y0, c.lon - 9) * f; S.pit = S.p0 + (c.lat - 10 - S.p0) * f; S.ox = S.ox0 * (1 - f); S.oy = S.oy0 * (1 - f); S.D = S.D0 + (ER * 1.62 - S.D0) * z; this.white = cl((k - .86) / .13, 0, 1) }
    else if (m == 'dive') { S.dk = min(1, S.dk + dt / 2.5); const k = S.dk, q = k * k * (3 - 2 * k), c = this.c[S.sel], a = min(1, k * 1.7), f = a * a * (3 - 2 * a); S.yaw = S.y0 + wd(S.y0, c.lon) * f; S.pit = S.p0 + (c.lat - S.p0) * f; S.ox = S.ox0 * (1 - f); S.oy = S.oy0 * (1 - f); S.D = ER * 1.006 + (S.D0 - ER * 1.006) * (1 - q ** 1.7) ** 1.25; this.white = cl((k - .72) / .24, 0, 1) }
    this.pu.a.value += ((m == 'globe' ? 1 : m == 'dive' ? .0 : 0) - this.pu.a.value) * e(6); this.pins.visible = this.pu.a.value > .01;
    this.g.quaternion.setFromEuler(new T.Euler(S.pit * D2, 0, 0)).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -S.yaw * D2)); this.g.updateMatrixWorld(true);
    const th = Math.tan(this.fov * D2 / 2), z = S.D; cam.position.set(EC.x, EC.y, EC.z + z); cam.up.set(0, 1, 0); this.look = V(EC.x - S.ox * th * this.aspect * z, EC.y - S.oy * th * z, EC.z); cam.lookAt(this.look); this.sky.position.copy(cam.position); cam.updateMatrixWorld(true);
    const v = V(), n = V(); for (let i = 0; i < this.c.length; i++) { onE(this.c[i].lat, this.c[i].lon, 1, n).applyQuaternion(this.g.quaternion); v.copy(n).multiplyScalar(ER * 1.004).add(EC); const f = n.dot(cam.position.clone().sub(v).normalize()); v.project(cam); this.lab[i * 3] = v.x; this.lab[i * 3 + 1] = v.y; this.lab[i * 3 + 2] = this.pu.a.value > .5 ? cl((f - .10) / .12, 0, 1) : 0 } if (m == 'meteor') this.met(cam) }
  sprite(img) { const t = new T.Texture(img); t.colorSpace = T.NoColorSpace; t.flipY = !(typeof ImageBitmap != 'undefined' && img instanceof ImageBitmap); t.needsUpdate = true; this.fu.sp.value = t; this.fu.sa.value = 1 }
  dispose() { this.root.removeFromParent(); this.root.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.() }); for (const t of this.rt) t.dispose() } }

/* A renderer of its own, on a worker thread where the browser allows it */
export function run(canvas, m, post) { let f = null; const q = []; sheets().then(() => { f = run_(canvas, m, post); for (const d of q) f(d) }); return d => f ? f(d) : q.push(d) }
function run_(canvas, m, post) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 1, 9000); r.toneMapping = T.ACESFilmicToneMapping; let w = m.w, h = m.h, dead = 0, last = 0;
  const size = () => { r.setPixelRatio(min(m.dpr, 1.5)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); sp.pu.px.value = min(m.dpr, 1.5) }, sp = new Space(r, m.cities, { size: m.size }); scene.add(sp.root); Object.assign(sp.st, m.st || {}); if (m.tint) sp.fu.tint.value.set(m.tint); if (m.pins) sp.setPins(m.pins); sp.go(m.mode, m.sel); size();
  const raf = typeof requestAnimationFrame == 'function' ? requestAnimationFrame : f => setTimeout(() => f(performance.now()), 16), loop = t => { if (dead) return; raf(loop); const dt = cl((t - last) / 1000, .001, .05); last = t; sp.step(dt, cam, w, h); r.render(scene, cam); if (sp.mode != 'fall') post({ lab: sp.lab, st: { ...sp.st }, t: sp.t, mode: sp.mode, white: sp.white }) }; raf(t => { last = t; loop(t); post({ ok: 1 }) });
  return d => { if (d.size) [w, h] = d.size, size(); if (d.go) sp.go(...d.go); if (d.pick != null) sp.pick(d.pick); if (d.spin) sp.spin(...d.spin); if (d.drag != null) sp.drag = d.drag; if (d.still != null) sp.still = d.still; if (d.calm != null) sp.calm = d.calm; if (d.pins) sp.setPins(d.pins); if (d.view) sp.view = d.view; if (d.tint) sp.fu.tint.value.set(d.tint); if (d.sprite) sp.sprite(d.sprite); if (d.out) sp.out = 1; if (d.end) { dead = 1; sp.dispose(); r.dispose(); r.forceContextLoss?.() } } }
if (typeof WorkerGlobalScope != 'undefined' && self instanceof WorkerGlobalScope) { let f = null; self.onmessage = e => { const d = e.data; if (d.start) f = run(d.start.canvas, d.start, m => self.postMessage(m)); else f?.(d) } }
