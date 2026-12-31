/* Albion (after London): a brown tidal river that bends twice through a flat carpet of four-storey brick and cream terraces, garden squares and four royal parks,
   with towers only in clusters: the City, the glass spike at the bridge station, Blackfriars, the Elephant and Nine Elms.
   Street lines and the river are surveyed (see lon_map.js, made by a script), at half the real distances. North is -z.
   This file holds the ground, streets, districts and plots. Landmarks, houses, bridges and street furniture live in lon_*.js: each exports (h, L) => ({ pieces, build, treesAt, props, houses, dress, paint }). */
import { ROADS, RIVER, RAIL, SITES } from './lon_map.js?v=7aefe6da';
import west from './lon_west.js?v=69be9c76';
import south from './lon_south.js?v=2a3ad8cf';
import city from './lon_city.js?v=7e13bc56';
import north from './lon_north.js?v=23fe4afc';
import batt from './lon_batt.js?v=1d5b122b';
import houses from './lon_houses.js?v=9872368a';
import street from './lon_street.js?v=238f0c81';
import bridge from './lon_bridge.js?v=076094a4';
import old from './lon_old.js?v=71bb324e';
import blocks from './lon_blocks.js?v=e1c8d0bd';

let KB;
export default h => {
  const { S, spick, min, max, abs, sin, cos, PI, hypot, smo, noise, floor, round, clamp, T } = h, at2 = Math.atan2, ROW = [], NOP = [], RKEY = new Set();
  const X0 = -1646, X1 = 1646, Z0 = -1440, Z1 = 1610;
  // metres from the water's edge (below 0 in the river)
  const rd = (x, z) => { let m = 1e9; for (let i = 1; i < RIVER.length; i++) { const [a, b, w0] = RIVER[i - 1], [c, d, w1] = RIVER[i], X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z), 0, 1); m = min(m, hypot(x - a - X * t, z - b - Z * t) - (w0 + (w1 - w0) * t) / 2) } return m };
  const inP = (q, x, z) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i], b = q[j]; if (a[1] > z != b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c };
  const G = (la, lo) => [(lo + .1175) * 34645, -(la - 51.5085) * 55625];
  // the royal parks and other greens, as outlines
  const PARKS = {
    hyde: [[-1700, -262], [-1452, -238], [-1396, -90], [-1318, 6], [-1240, 92], [-1200, 196], [-1172, 286], [-1230, 316], [-1330, 330], [-1500, 334], [-1700, 338]],
    green: [[-748, 296], [-790, 236], [-826, 172], [-862, 112], [-920, 140], [-1008, 216], [-1100, 290], [-1050, 318], [-850, 326], [-770, 324]],
    jpark: [[-748, 396], [-700, 332], [-610, 266], [-524, 212], [-448, 158], [-428, 190], [-424, 262], [-446, 366], [-560, 386], [-690, 408]],
    palace: [[-900, 338], [-1040, 336], [-1106, 356], [-1150, 380], [-1112, 430], [-1050, 500], [-1010, 548], [-930, 556], [-900, 520], [-872, 480], [-860, 410]],
    regent: [[-1300, -905], [-1010, -968], [-994, -1100], [-990, -1440], [-1400, -1440], [-1446, -1200], [-1420, -1050]],
    batt: [[-1700, 1500], [-1360, 1478], [-1150, 1420], [-1130, 1450], [-1128, 1578], [-1700, 1578]],
  }, inPark = (x, z) => { for (const n in PARKS) if (inP(PARKS[n], x, z)) return n; return 0 };
  // garden squares: name, middle, size, turn. A street runs all round each
  const SQ = [['Grosvenor Square', ...G(51.5115, -.1514), 74, 62, -.17], ['Berkeley Square', ...G(51.5094, -.1462), 40, 74, .3], ['Hanover Square', ...G(51.5137, -.1445), 40, 40, -.17], ['Cavendish Square', ...G(51.5166, -.1441), 44, 44, -.17], ['Portman Square', ...G(51.5160, -.1572), 52, 44, -.17], ['Manchester Square', ...G(51.5178, -.1520), 40, 40, -.17],
    ['Soho Square', ...G(51.5150, -.1328), 40, 40, -.46], ['Leicester Square', ...G(51.5106, -.1304), 46, 40, -.3], ['Hero Square', ...G(51.5079, -.1291), 0, 0, 0], ["Court Square", ...G(51.5070, -.1361), 46, 46, -.62], ['Belgrave Square', ...G(51.4990, -.1545), 84, 84, -.785], ['Eaton Square', ...G(51.4957, -.1518), 150, 34, -.785], ['Chester Square', ...G(51.4942, -.1505), 96, 24, -.785], ['Lowndes Square', ...G(51.5003, -.1572), 26, 62, -.1],
    ['Warwick Square', ...G(51.4912, -.1420), 76, 34, .64], ['Eccleston Square', ...G(51.4913, -.1462), 76, 34, .64], ["St George's Square", ...G(51.4871, -.1343), 34, 92, -.35], ['Vincent Square', ...G(51.4940, -.1345), 84, 66, .62], ['Smith Square', ...G(51.4960, -.1278), 40, 40, .05],
    ['Russell Square', ...G(51.5219, -.1268), 74, 74, -.55], ['Bloomsbury Square', ...G(51.5192, -.1236), 34, 54, -.5], ['Bedford Square', ...G(51.5190, -.1312), 46, 46, -.5], ['Tavistock Square', ...G(51.5252, -.1300), 40, 56, -.55], ['Gordon Square', ...G(51.5240, -.1322), 40, 56, -.55], ['Fitzroy Square', ...G(51.5222, -.1405), 40, 40, -.5], ['Brunswick Square', ...G(51.5245, -.1222), 46, 56, -.55], ['Mecklenburgh Square', ...G(51.5256, -.1186), 40, 54, -.5],
    ["Lincoln's Inn Fields", ...G(51.5160, -.1160), 90, 76, -.2], ['Red Lion Square', ...G(51.5194, -.1175), 44, 32, -.2], ['Charterhouse Square', ...G(51.5214, -.1010), 40, 34, .1], ['Finsbury Square', ...G(51.5215, -.0838), 44, 40, .1], ['Finsbury Circus', ...G(51.5186, -.0855), 56, 40, .1], ['Myddelton Square', ...G(51.5290, -.1120), 50, 40, .3], ['Hoxton Square', ...G(51.5290, -.0822), 40, 36, .1],
    ['Merrick Square', ...G(51.4990, -.0905), 40, 34, .7], ['Cleaver Square', ...G(51.4900, -.1085), 60, 26, .75], ['West Square', ...G(51.4968, -.1078), 44, 40, .5], ['Bermondsey Square', ...G(51.4985, -.0820), 36, 36, .7], ['Surrey Square', ...G(51.4895, -.0860), 50, 32, .75], ['Lorrimore Square', ...G(51.4860, -.0990), 50, 40, .55], ['Bonnington Square', ...G(51.4838, -.1190), 40, 36, .3], ['Claremont Square', ...G(51.5318, -.1130), 40, 34, .2], ['Argyle Square', ...G(51.5288, -.1212), 34, 50, -.45]].filter(q => q[3]);
  // the districts: name, middle, turn of its small streets, how far apart they run, what stands there (key of MIX)
  const DI = [['Mayfair', -1090, -130, -.17, 96, 'may'], ['Mayfair', -900, -190, -.17, 94, 'may'], ['Marylebone', -1080, -560, -.17, 94, 'mar'], ['Marylebone', -1390, -520, -.17, 96, 'mar'], ['Marylebone', -900, -640, -.2, 92, 'mar'], ['Lisson Grove', -1560, -700, -.2, 104, 'est'], ['Fitzrovia', -690, -640, -.46, 88, 'fit'], ['Soho', -590, -220, -.46, 82, 'soh'], ['Court Quarter', -620, 60, -.62, 100, 'stj'], ['Covent Garden', -240, -230, -.66, 84, 'cov'],
    ['Bloomsbury', -300, -760, -.52, 100, 'blo'], ['Bloomsbury', -170, -640, -.52, 96, 'blo'], ["King's Cross", -150, -1010, -.45, 100, 'vic'], ['Holborn', 60, -640, .35, 96, 'hol'], ['Temple', 180, -300, -.12, 100, 'hol'], ['Clerkenwell', 260, -860, .42, 92, 'cle'], ['Finsbury', 250, -1130, .3, 96, 'cle'], ['Islington', 150, -1370, .05, 100, 'vic'], ["St Luke's", 730, -900, .16, 96, 'cle'], ['Smithfield', 480, -640, .25, 88, 'hol'],
    ['The City', 860, -480, -.08, 84, 'cit'], ['The City', 840, -210, -.12, 80, 'cit'], ['The City', 1160, -190, -.1, 80, 'cit'], ['The City', 1200, -470, .35, 80, 'cit'], ['Shoreditch', 1130, -900, .12, 94, 'sho'], ['Shoreditch', 1230, -1220, .06, 100, 'sho'], ['Spitalfields', 1470, -680, .32, 90, 'sho'], ['Aldgate', 1520, -240, .08, 92, 'ald'], ['Hoxton', 830, -1250, .06, 104, 'est'],
    ['Somers Town', -480, -1330, -.42, 102, 'est'], ['Camden', -850, -1250, -.02, 106, 'mar'], ['Knightsbridge', -1470, 470, .12, 94, 'kni'], ['Belgravia', -1240, 560, -.785, 100, 'bel'], ['Belgravia', -1130, 760, -.785, 98, 'bel'], ['Chelsea', -1480, 830, -.55, 96, 'kni'], ['Chelsea', -1420, 1120, -.5, 98, 'kni'], ['Victoria', -760, 620, -.12, 98, 'wes'], ['Westminster', -420, 640, .05, 90, 'wes'], ['Westminster', -480, 860, .6, 92, 'wes'], ['Pimlico', -800, 960, .64, 86, 'pim'], ['Pimlico', -640, 1160, .64, 88, 'pim'],
    ['South Bank', 90, 210, .5, 96, 'ban'], ['Waterloo', 330, 380, .62, 92, 'lam'], ['Bankside', 560, 130, .08, 92, 'ban'], ['Southwark', 580, 400, .1, 94, 'sou'], ['Borough', 860, 260, .3, 88, 'sou'], ['Borough', 870, 560, .72, 94, 'sou'], ['London Bridge', 1240, 320, .4, 92, 'sou'], ['Bermondsey', 1420, 660, .42, 98, 'est'], ['Bermondsey', 1540, 340, .3, 94, 'ber'], ['Lambeth', 60, 640, .3, 96, 'lam'], ['Lambeth', 0, 900, .3, 98, 'lam'], ['Kennington', 350, 980, .78, 92, 'ken'], ['Kennington', 180, 1330, .55, 98, 'ken'],
    ['Elephant', 560, 800, .72, 100, 'ele'], ['Walworth', 860, 900, .16, 96, 'ken'], ['Walworth', 1000, 1250, .3, 100, 'est'], ['Walworth', 1450, 1050, .72, 104, 'est'], ['Walworth', 1450, 1450, .72, 106, 'est'], ['Oval', 560, 1420, .7, 100, 'est'], ['Vauxhall', -40, 1180, .25, 94, 'lam'], ['South Lambeth', -60, 1500, .22, 98, 'ken'], ['Nine Elms', -480, 1450, -.42, 110, 'nin'], ['Battersea', -900, 1500, -.2, 110, 'nin'], ['Bankside', 300, 160, .1, 94, 'ban']];
  const near = (x, z) => { let b = 1e9, o = DI[0]; for (const q of DI) { const d = hypot(q[1] - x, q[2] - z); if (d < b) b = d, o = q } return o };
  // is a point on the ground of a landmark (g metres round it)
  let SL = Object.values(SITES); const inSite = (x, z, g) => SL.some(([a, b, r, w, d]) => { const X = x - a, Z = z - b, c = cos(r), s = sin(r); return abs(X * c - Z * s) < w / 2 + g && abs(X * s + Z * c) < d / 2 + g });
  const inSq = (x, z, g) => SQ.some(([, a, b, w, d, r]) => { const X = x - a, Z = z - b, c = cos(r), s = sin(r); return abs(X * c + Z * s) < w / 2 + g && abs(-X * s + Z * c) < d / 2 + g });
  const SEG = []; for (const [n, w, P] of ROADS) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; SEG.push([a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, l, w]) }
  // a small street may cross a main road but not creep along beside it
  const along = (x, z, dx, dz, g = 30) => SEG.some(([a, b, X, Z, l, w]) => { const u = (x - a) * X + (z - b) * Z; return u > -g && u < l + g && abs((x - a) * Z - (z - b) * X) < g + w / 2 && abs(X * dx + Z * dz) > .84 });
  const RL = Object.values(RAIL).flatMap(P => P.slice(1).map((b, i) => [P[i], b])), rail = (x, z, dx, dz) => RL.some(([a, b]) => { const X = b[0] - a[0], Z = b[1] - a[1], l = hypot(X, Z), u = ((x - a[0]) * X + (z - a[1]) * Z) / l; return u > -12 && u < l + 12 && abs((x - a[0]) * Z - (z - a[1]) * X) / l < 24 && abs(X * dx + Z * dz) / l > .75 });
  const YARD = [[-585, -1440, 40], [-262, -1440, 78]], inYard = (x, z) => z < -1130 && abs(x + 585) < 44 || z < -1240 && abs(x + 262) < 76; // the tracks north of the two stations
  const OLDN = 'Church Mill Garden Orchard Bishop King Queen Duke George William Albert Victoria Charlotte Frederick Henry Rose Crown Bell Swan Angel Castle Bridge Market Lamb Hay Bread Silver Milk Wood Stone Chapel Maiden Baker Carter Tanner Cooper Weaver Brewer Fisher Archer Falcon Heron Vine Cherry Elm Ash Holly Ivy Temple Abbey Friar Prior Well Spring Hill Meadow Park Grove'.split(' '), KINDN = ['Street', 'Street', 'Street', 'Row', 'Lane', 'Place', 'Yard', 'Gardens', 'Terrace'];
  let nn = 0; const sname = () => { nn++; return OLDN[nn * 17 % OLDN.length] + ' ' + KINDN[nn * 5 % KINDN.length] };

  // modelled houses in the rows of the streets: L is a list of [kind, width, depth, height, colour]
  let L1 = ['', '']; const NAR = () => { const a = floor(S() * 4), b = floor(S() * 2), q = [['geo' + a, 6.2, 10, 13.5], ['vic' + b, 5.6, 10, 11]]; return S() < .06 ? [['pub' + a, 11, 11, 13], ...q] : q };
  const row = (x, z, e, k, L) => { const ux = x - e.A.x, uz = z - e.A.z, u0 = ux * e.dx + uz * e.dz - 12, sd = uz * e.dx - ux * e.dz > 0 ? 1 : -1, nx = -e.dz * sd, nz = e.dx * sd, rot = at2(-nx, -nz); let u = u0;
    const put = ([kd, w, d, h, c]) => { if (u + w > e.len - e.B.r - 2) return 0; const o = e.w / 2 + 4.1 + d / 2, cx = e.A.x + e.dx * (u + w / 2) + nx * o, cz = e.A.z + e.dz * (u + w / 2) + nz * o; if (!k.isFree(cx, cz, rot, w, d, 3.7) || abs(k.terr(cx, cz)) > .4) return 0; k.take(cx, cz, rot, w, d); ROW.push({ x: cx, z: cz, w, d, h, rot, face: 1, kd, c }); const X = abs(e.dx) * w / 2 + abs(nx) * d / 2, Z = abs(e.dz) * w / 2 + abs(nz) * d / 2; NOP.push([cx - X, cz - Z, cx + X, cz + Z]); for (let a = -X; a <= X; a += 3) for (let b = -Z; b <= Z; b += 3) RKEY.add(floor((cx + a) / 4) + ',' + floor((cz + b) / 4)); u += w; return 1 };
    for (const q of L) { if (q[0] == L1[0]) { const m = /^(pub|shp|por|gsh|vsh)(\d)$/.exec(q[0]); if (m) q[0] = m[1] + (+m[2] + 1) % HK[m[1]][3] } if (put(q)) { L1 = [q[0], L1[0]]; continue } let ok = 0; for (const v of NAR()) if (put(v)) { ok = 1; break } if (!ok) break } return ['gap', max(4, u - u0)] };
  /* the kinds of house (models in lon_houses.js): [width, depth, height, how many looks]. A terrace is one run of three houses, so the street keeps one look and one colour for a while */
  const HK = { geo: [6.2, 10, 13.5, 4], get: [18.6, 10, 13.5, 4], gsh: [18, 10, 13.5, 4], stu: [21, 12, 17, 3], vic: [5.6, 10, 11, 2], vit: [16.8, 10, 11, 3], vsh: [18, 11, 14.5, 4], red: [20, 13, 23, 3], por: [16, 14, 23, 4], pub: [11, 11, 13, 4], mew: [15, 7, 7.6, 2], wha: [20, 14, 18, 3], pea: [22, 11, 18.5, 2], cou: [24, 11, 17, 3], shp: [12, 11, 14, 3] };
  const run = (k, n) => { const [w, d, H, v] = HK[k], i = floor(S() * v); return [...Array(n)].map((_, j) => [k + (/^(pub|shp|por|gsh|vsh)$/.test(k) /* these carry names: never the same sign twice in a row */ ? (i + j) % v : i), w, d, H]) };
  // weights: house kinds by name; big blocks (real frames inside) as [type, cells wide, cells deep, storeys lo, hi]
  const MIX = {
    may: [['get', 30], ['red', 16], ['por', 12], ['gsh', 14], ['mew', 5], ['pub', 2], [['prt', 11, 5, 4, 5], 14], [['bri', 9, 5, 4, 5], 7]], mar: [['get', 38], ['red', 15], ['gsh', 12], ['por', 6], ['mew', 5], ['pub', 3], [['rdb', 10, 5, 4, 5], 9], [['prt', 10, 5, 4, 5], 8]], fit: [['gsh', 26], ['get', 18], ['vsh', 18], ['pub', 5], ['wha', 8], [['ofb', 10, 5, 4, 6], 14], [['wrk', 9, 5, 4, 5], 11]], soh: [['gsh', 32], ['vsh', 20], ['pub', 9], ['shp', 12], ['por', 10], [['wrk', 8, 5, 4, 5], 9], [['ofb', 8, 5, 4, 5], 8]],
    stj: [['por', 34], ['get', 16], ['gsh', 10], [['prt', 12, 5, 4, 5], 30], [['ofb', 10, 5, 4, 5], 10]], cov: [['vsh', 30], ['gsh', 24], ['pub', 9], ['wha', 14], ['por', 8], [['prt', 9, 5, 4, 5], 8], [['wrk', 9, 5, 3, 4], 7]], blo: [['get', 46], ['por', 10], ['red', 12], ['mew', 3], ['pub', 2], [['prt', 11, 5, 4, 5], 12], [['bri', 11, 5, 4, 5], 9], [['ofb', 10, 5, 4, 5], 6]], hol: [['por', 24], ['gsh', 14], ['vsh', 12], ['pub', 4], [['prt', 11, 5, 4, 6], 20], [['ofg', 10, 6, 5, 7], 14], [['ofb', 10, 5, 5, 7], 12]],
    cle: [['wha', 26], ['get', 16], ['vsh', 16], ['pub', 5], ['pea', 6], ['cou', 8], [['wrk', 9, 5, 3, 5], 14], [['ofb', 9, 5, 4, 5], 9]], cit: [['por', 14], ['pub', 3], [['prt', 10, 6, 5, 7], 30], [['ofg', 10, 6, 6, 11], 26], [['ofb', 10, 6, 5, 8], 20], [['gra', 9, 6, 6, 9], 12]], sho: [['wha', 20], ['vsh', 22], ['gsh', 14], ['pub', 6], ['cou', 6], [['wrk', 9, 5, 3, 5], 16], [['ofg', 8, 6, 5, 9], 9], [['fla', 8, 5, 5, 9], 8]], ald: [['vsh', 18], ['gsh', 14], ['cou', 10], ['pub', 4], [['ofg', 9, 6, 8, 14], 20], [['fla', 8, 6, 8, 15], 16], [['ofb', 9, 6, 5, 8], 14]],
    est: [['cou', 24], ['pea', 12], ['vit', 26], ['get', 8], ['vsh', 9], ['pub', 4], [['cnc', 11, 4, 5, 8], 9], [['fla', 9, 5, 4, 6], 6]], kni: [['stu', 26], ['red', 24], ['get', 14], ['mew', 6], ['gsh', 8], ['pub', 3], [['rdb', 10, 5, 4, 5], 14], [['prt', 10, 5, 4, 5], 5]], bel: [['stu', 68], ['mew', 16], ['get', 6], ['red', 5], ['pub', 2]], pim: [['stu', 58], ['get', 10], ['vit', 8], ['red', 6], ['pub', 5], ['gsh', 5], ['cou', 5]], wes: [['get', 16], ['red', 24], ['por', 14], ['pea', 6], ['pub', 3], [['prt', 12, 5, 4, 6], 17], [['ofg', 10, 6, 5, 8], 12], [['ofb', 10, 5, 5, 7], 8]],
    ban: [['wha', 16], ['pea', 8], ['pub', 4], ['cou', 6], ['vsh', 8], [['ofg', 10, 6, 5, 9], 26], [['fla', 9, 5, 5, 9], 18], [['ofb', 10, 6, 5, 8], 14]], sou: [['wha', 20], ['vsh', 18], ['gsh', 12], ['pub', 6], ['cou', 10], ['pea', 7], [['ofb', 9, 5, 4, 7], 13], [['fla', 8, 5, 5, 8], 8], [['wrk', 9, 5, 3, 5], 6]], ber: [['wha', 38], ['vsh', 10], ['cou', 10], ['pub', 5], ['pea', 8], [['wrk', 10, 5, 4, 6], 18], [['fla', 9, 5, 5, 8], 11]], lam: [['get', 26], ['vit', 12], ['cou', 22], ['pea', 10], ['vsh', 10], ['pub', 5], [['cnc', 11, 4, 5, 8], 8], [['fla', 8, 5, 5, 8], 7]], ken: [['get', 40], ['vit', 18], ['cou', 14], ['pub', 5], ['pea', 5], ['vsh', 8], [['cnc', 10, 4, 5, 8], 5], [['fla', 8, 5, 4, 6], 5]],
    ele: [['vsh', 12], ['cou', 14], ['get', 10], ['pub', 4], [['fla', 8, 6, 7, 16], 32], [['cnc', 11, 4, 6, 9], 12], [['ofb', 9, 5, 5, 8], 8], [['ofg', 9, 6, 6, 11], 8]], nin: [[['fla', 9, 6, 7, 14], 46], [['ofg', 9, 6, 6, 11], 14], [['brf', 10, 6, 6, 10], 26], ['cou', 8], ['vit', 6]], vic: [['get', 28], ['vit', 16], ['vsh', 20], ['pub', 5], ['wha', 8], ['cou', 10], [['bri', 10, 5, 4, 5], 7], [['ofb', 9, 5, 4, 6], 6]]
  };
  for (const k in MIX) { let s = 0; MIX[k] = MIX[k].map(([a, w]) => [a, s += w]) }
  // a slab of ground laid over an outline
  const lay = (k, P, c, s = 12, in_ = () => 1) => { const xs = P.map(p => p[0]), zs = P.map(p => p[1]); for (let z = max(Z0, min(...zs)); z < min(Z1, max(...zs)); z += s) { let a = null; for (let x = max(X0, min(...xs)); x <= max(...xs) + s; x += s) { const q = x < min(X1, max(...xs)) && inP(P, x + s / 2, z + s / 2) && in_(x + s / 2, z + s / 2); if (q) a ??= x; else if (a !== null) { k.zone(a, x, z, z + s, c); a = null } } } };
  const Lx = { SITES, RIVER, RAIL, ROADS, SQ, PARKS, DI, HK, rd, inP, inPark, inSite, inSq, near, G, lay, ROW, X0, X1, Z0, Z1, get k() { return KB } };
  const M = [west, south, city, north, batt, houses, street, bridge, old, blocks].map(f => f(h, Lx)); SL = Object.values(SITES); /* with the plots the landmark files added */ const each = (n, ...a) => { for (const m of M) m[n]?.(...a) };
  const lean = (s, n = 6) => [...Array(n)].map((_, i) => s);

  return {
    half: 1650, lotNo: NOP, piers: false, wallMax: .92, lim: [1840, 1840], ring: 0, cove: 0, tree: 'leaf',
    outline: [[X0, Z0 + 14], [X0 + 14, Z0], [X1 - 14, Z0], [X1, Z0 + 14], [X1, Z1 - 14], [X1 - 14, Z1], [X0 + 14, Z1], [X0, Z1 - 14]],
    ground(x, z, d) {
      if (d > 26) return 0;
      const o = 26 - d, r = rd(x, z), n = noise(x * .0014 + 5, z * .0014), g = smo(0, 500, o) * 7 * n + smo(300, 2200, o) * (z < -1500 ? 95 : z > 1700 ? 62 : 14) * (.45 + .75 * n);
      const q = z < Z0 ? min(smo(56, 150, abs(x + 585)), smo(80, 170, abs(x + 262))) : 1; // level ground for the railways to the north
      return r < 0 ? max(-9, r * 1.4 - 2.7) : g * smo(4, 190, r) * q - .13 * (1 - q);
    },
    rivers: RIVER.slice(3, -2).slice(1).map(([a, b, w], i) => ({ w: (RIVER[i + 3][2] + w) / 2, pts: [[RIVER[i + 3][0], RIVER[i + 3][1]], [a, b]] })),
    lakes: [[-1560, 200, 86, 26, -4.4], [-690, 352, 36, 17, -4.4], [-630, 318, 44, 19, -4.4], [-560, 280, 46, 20, -4.4], [-490, 248, 38, 20, -4.4], [-1010, 440, 36, 24, -4.4], [-1310, -1120, 74, 34, -4.4], [-1235, -1010, 60, 24, -4.4], [-1330, 1520, 58, 26, -4.4]],
    hills: [], keep: Object.entries({ hyde: [[-1560, 60, 130, 250], [-1370, 170, 150, 130]], jpark: [[-590, 300, 150, 80]], palace: [[-1000, 440, 120, 90]], regent: [[-1200, -1230, 190, 200]], batt: [[-1400, 1530, 220, 40]] }).flatMap(q => q[1]),
    tgh: .8, wildC: [0x55683a, 0x657547], grass: [0x46602f, 0x5f7440], rock: 0x8f897c, sand: 0x8a7d66, mapC: [168, 166, 150],
    park: [-1632, -1462, -190, 160], parkFlat: 1,
    aisle: 1.57, hov: { x: 60, y: 150, z: 470, view: -.95, down: .16 },
    wild: 1700, kerb: 1.1, hoTall: 45 /* the terraces share pieces with the tall mansion blocks: without this every house kept its full model out to 1100 m */, treeAt: (x, z) => !RKEY.has(floor(x / 4) + ',' + floor(z / 4)) && !inYard(x, z) && !inSite(x, z, 3),
    news: { x: -560, z: 720, nx: 8, nz: 6, ny: 7 },
    gas: [[-1560, -900], [1180, 760], [420, 1180], [560, -1330], [1500, -1000]],
    squares: [[-392, 52, 62, 50, 'Hero Square']],
    pock: [], low: [],
    dist: DI.map(q => [q[0], q[1], q[2]]).filter((q, i, a) => a.findIndex(r => r[0] == q[0]) == i).concat([['Hyde Park', -1530, 60], ['Green Park', -920, 230], ["Palace Lake Park", -590, 300], ["Regent's Park", -1200, -1230], ['Battersea Park', -1400, 1530], ['Whitehall', -310, 230], ['The Tower', 1440, 30]]),
    names: [['Halcyon Tower', 'the Portland Tower'], ['Central Avenue', 'the Strand'], ['Governor Hale', 'the Mayor']],

    streets(q) {
      const lim = p => [clamp(p[0], X0 + 4, X1 - 4), clamp(p[1], Z0 + 4, Z1 - 4)];
      for (const [n, w, P, br] of ROADS) q.road(n, w, P.map(lim), { k: w > 15 ? 'av' : 'st', ...(br ? { br: 1 } : {}) });
      // the street round each garden square
      for (const [n, x, z, w, d, r] of SQ) { const a = w / 2 + 11, b = d / 2 + 11, c = cos(r), s = sin(r); q.road(n, 13, [[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]), { k: 'st' }) }
      // the small streets of each district, each with its own turn; an end runs on until it meets another street
      const NT = [], net = (a, b) => NT.push([a, b]); for (const [, , P] of ROADS) for (let i = 1; i < P.length; i++) net(lim(P[i - 1]), lim(P[i])); for (const [, x, z, w, d, r] of SQ) { const a = w / 2 + 11, b = d / 2 + 11, c = cos(r), s = sin(r), L = [[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); for (let i = 1; i < 5; i++) net(L[i - 1], L[i]) }
      const reach = (p, dx, dz, g) => { let m = 1e9; for (const [a, b] of NT) { const X = b[0] - a[0], Z = b[1] - a[1], D = dx * Z - dz * X; if (abs(D) < .2 * hypot(X, Z)) continue; const u = ((a[0] - p[0]) * Z - (a[1] - p[1]) * X) / D, v = ((a[0] - p[0]) * dz - (a[1] - p[1]) * dx) / D; if (u > -2 && u < m && v > -.02 && v < 1.02) m = u } if (m > 110) return 0; for (let u = 6; u < m; u += 6) if (!g(u)) return 0; return m };
      for (const D of DI) { const [, cx, cz, a, gap] = D, c = cos(a), s = sin(a);
        for (const ax of [0, 1]) { const dx = ax ? -s : c, dz = ax ? c : s; let v = -430 + S(0, 30); for (; v < 430; v += gap * S(.94, 1.12) * (ax ? 1.35 : 1)) {
          const at = u => [cx + dx * u - dz * v, cz + dz * u + dx * v], ok = u => { const [x, z] = at(u); return near(x, z) == D && x > X0 + 40 && x < X1 - 40 && z > Z0 + 40 && z < Z1 - 40 && rd(x, z) > 46 && !inPark(x, z) && !inSite(x, z, 15) && !inSq(x, z, 9) && !inYard(x, z) && !along(x, z, dx, dz) && !rail(x, z, dx, dz) && !(abs(x + 392) < 44 && abs(z - 52) < 38) };
          let st = null; for (let u = -470; u <= 476; u += 6) { if (ok(u)) st ??= u; else if (st !== null) { if (u - st > 40) { const g = v => { const [x, z] = at(v); return x > X0 + 8 && x < X1 - 8 && z > Z0 + 8 && z < Z1 - 8 && rd(x, z) > 26 && !inPark(x, z) && !inSite(x, z, 11) && !inYard(x, z) }; const a = reach(at(st), -dx, -dz, v => g(st - v)), b = reach(at(u - 6), dx, dz, v => g(u - 6 + v)), A = at(st - a), B = at(u - 6 + b); if (hypot(A[0] - B[0], A[1] - B[1]) > 46) { q.road(sname(), 13, [A, B], { k: 'st' }); net(A, B) } } st = null } }
        } }
      }
    },
    paint(q) { each('paint', q) },
    homeC: [0xa5835c, 0x8f7450, 0x9d5f45, 0xe8dfcb, 0xb09468], homeRoofC: 0x565b63,
    homes(q) {
      // rear terraces, mews and yards inside the blocks, turned like the streets of their district
      const n0 = ROW.length, FILL = { cit: ['por', 'wha'], nin: ['cou', 'vit'], bel: ['mew', 'stu'], pim: ['stu', 'vit'], kni: ['mew', 'red'], ele: ['cou', 'pea'], est: ['cou', 'vit'], may: ['mew', 'get'], ber: ['wha', 'pea'] };
      for (let v = -520; v < 520; v += 5) for (const D of DI) { const [, cx, cz, a, , mk] = D, c = cos(a), s = sin(a), F = FILL[mk] || ['vit', 'get', 'wha', 'vit']; { const kd = F[floor(S() * F.length)], [w, d, H, n] = HK[kd], i = floor(S() * n); for (let u = -520; u < 520;) { if (ROW.length > 13000) break; const x = cx + u * c - v * s, z = cz + u * s + v * c; if (near(x, z) == D && x > X0 + 30 && x < X1 - 30 && z > Z0 + 30 && z < Z1 - 30 && rd(x, z) > 40 && KB.isFree(x, z, -a, w, d, 5) && abs(KB.terr(x, z)) < .4) { KB.take(x, z, -a, w, d); ROW.push({ x, z, w, d, h: H, rot: -a + (S() < .5 ? PI : 0), face: 1, kd: kd + i }); u += w } else u += 6 } } }
      for (const o of ROW) q.home(o);
      each('homes', q);
    },
    houses(H) { for (const m of M) if (m.houses) m.houses(H); const kn = H.K || {}; // stand-ins until the real models are in
      if (!M.some(m => m.houses)) for (const k in HK) for (let i = 0; i < HK[k][3]; i++) H.kind(k + i, { w: HK[k][0], d: HK[k][1], h: HK[k][2], min: 3, max: 60, p: 1, c: [0xa5835c, 0x8f7450, 0xe8dfcb], make(q) { q.body(HK[k][2]); q.grid(1, HK[k][2] - 2, 6, 4, 0) } });
      return o => o.kd || (o.H > 15 ? ['cou0', 'cou1', 'cou2'] : o.H > 12 ? ['get0', 'get1', 'get2'] : ['vit0', 'vit1', 'vit2']) },
    types: {
      prt: { st: 9, k: ['box'], c: [0xd9d4c4, 0xcfc9b8, 0xe2ddcf, 0xc6bfad], cor: 1, belt: 1, shop: 1 }, bri: { st: 3, k: ['box'], c: [0x9a7b55, 0x86694a, 0xa98a62], cor: 1, belt: 1, shop: .6 }, rdb: { st: 3, k: ['box'], c: [0x9c4e38, 0xa8573f, 0x8f4634], cor: 1, belt: 1, shop: .7 }, wrk: { st: 5, k: ['box'], c: [0xa5875c, 0x8d7049, 0x7d6347], belt: 1, shop: .5 },
      ofb: { st: 4, k: ['box'], c: [0xd8d2c4, 0xb9b2a4, 0xc9b79a, 0x9fa3a2], par: 1, door: 1 }, ofg: { st: 1, k: ['box', 'step'], c: [0x86a3a6, 0x7b98a2, 0x93a9a4, 0x6f8b93], par: 1, door: 1 }, gra: { st: 9, k: ['box'], c: [0x8f8d88, 0xa39d92, 0x7f8082], par: 1, door: 1 }, cnc: { st: 8, k: ['slab'], c: [0xb0aca0, 0xa89f8e, 0x9a7f5e], par: 1, bal: 1, door: 1 }, fla: { st: 8, k: ['box', 'step'], c: [0xc9b48e, 0xb58a63, 0xdad6ca, 0x8a7a68], par: 1, bal: 1, shop: .5, door: 1 }, brf: { st: 3, k: ['box', 'step'], c: [0xb99a6c, 0xa9875c, 0x8d6a4c], par: 1, bal: 1, door: 1 },
      stone: { st: 9, k: ['box'], c: [0xd9d4c4], cor: 1, belt: 1 }, blnk: { st: 0, k: ['box'], c: [0xd9d4c4] }, brick: { st: 3, k: ['box'], c: [0x9a5a42], belt: 1 }
    },
    lot(x, z, e) {
      if (!KB) return ['gap', 5]; const D = near(x, z), l = MIX[D[5]], q = S() * l[l.length - 1][1], [t] = l.find(m => q < m[1]);
      if (typeof t == 'string') return row(x, z, e, KB, t == 'pub' ? run('pub', 1).concat(run(l[0][0].map ? 'vsh' : l[0][0], 1)) : t == 'mew' ? run('mew', 2) : run(t, HK[t][0] > 19 ? spick([1, 2, 3]) : spick([2, 3, 3, 4])));
      const X = x - e.A.x, Z = z - e.A.z, u = X * e.dx + Z * e.dz - 12, sd = Z * e.dx - X * e.dz > 0 ? 1 : -1, nx = -e.dz * sd, nz = e.dx * sd, rot = at2(-nx, -nz), room = floor((e.len - e.B.r - 2 - u) / 5.4), [ty, w, d, lo, hi] = t; let a = w + floor(S(-2, 3)), b = d; const H = round(S(lo, hi)); if (a >= room) a = room; else if (room - a < 4) a = min(room, a + 3);
      const fits = (a, b) => { const w = a * 5.4, d = b * 5.4, o = e.w / 2 + 4.4 + d / 2; return KB.isFree(e.A.x + e.dx * (u + w / 2) + nx * o, e.A.z + e.dz * (u + w / 2) + nz * o, rot, w, d, 3.7) };
      for (let B = b; B > 2; B--) for (let A = a; A > 4; A--) if (fits(A, B)) return [ty, A, B, H];
      const f = l.find(m => typeof m[0] == 'string'); return row(x, z, e, KB, run(f ? f[0] : 'vsh', 2));
    },
    dress(b, o, k) { each('dress', b, o, k) },
    pieces(k) { each('pieces', k) },
    build(k) {
      KB = k; const { take, zone } = k;
      for (const [x, z, r, w, d] of SL) take(x, z, r, w + 5, d + 5);
      for (const [n, x, z, w, d, r] of SQ) { const c = cos(r), s = sin(r); take(x, z, -r, w, d); lay(k, [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]), 2, 5) }
      for (const n in PARKS) { lay(k, PARKS[n], 2, 12); const P = PARKS[n], xs = P.map(p => p[0]), zs = P.map(p => p[1]); for (let x = max(X0, min(...xs)) + 7; x < max(...xs); x += 14) for (let z = max(Z0, min(...zs)) + 7; z < min(Z1, max(...zs)); z += 14) if (inP(P, x, z)) take(x, z, 0, 14, 14) }
      for (const [x, , w] of YARD) x < -500 ? take(x, -1292, 0, w * 2, 300) : take(x, -1342, 0, w * 2, 204);
      each('build', k);
    },
    ships: null, drop: [1780, 240],
    lines: [
      { kind: 'rail', pts: RAIL.char, st: [560, 1330], y: 7.6, w: 10, col: 0xf2f3f1, stripe: 0x24508f, deckC: 0x8c7350, wallC: 0x8c7350, pierC: 0x7d6546, pier: 'two', every: 14, stRoof: 0xc9ccc9, trains: 3, cars: 6, v: 15 },
      { kind: 'rail', pts: RAIL.wat, st: [860], y: 7.6, w: 12, col: 0xd8262c, stripe: 0x24508f, deckC: 0x8c7350, wallC: 0x8c7350, pierC: 0x7d6546, pier: 'two', every: 14, stRoof: 0xc9ccc9, trains: 3, cars: 6, v: 16 },
      { kind: 'rail', pts: RAIL.blk, st: [100, 1060], y: 7.6, w: 9, col: 0xe8eaec, stripe: 0xe0608a, deckC: 0x8c7350, wallC: 0x8c7350, pierC: 0x7d6546, pier: 'two', every: 14, stRoof: 0xc9ccc9, trains: 2, cars: 5, v: 14 },
      { kind: 'rail', pts: RAIL.vic, st: [120], y: 7.6, w: 12, col: 0x2f7a4a, stripe: 0xe8e4d8, deckC: 0x8c7350, wallC: 0x8c7350, pierC: 0x7d6546, pier: 'two', every: 14, stRoof: 0xc9ccc9, trains: 2, cars: 6, v: 15 },
      ...[-603, -585, -567, -324, -306, -213, -196].map((x, i) => ({ kind: 'tram', pts: [[x, i < 3 ? -1140 : i < 5 ? -1296 : -1376], [x, -2500]], col: [0x2a3550, 0xeef0ee, 0x3f8f5a, 0x7a1f2a, 0xdfe2e4, 0xf0c53a, 0x24508f][i], stripe: [0xd8262c, 0x5a7f3a, 0xeef0ee, 0xe8e4d8, 0xd8262c, 0x1a2a4a, 0xf0c53a][i], trains: i % 2 ? 2 : 1, cars: 6, v: 18 })),
    ],
    treesAt(k) {
      const { tree } = k;
      for (const [n, x, z, w, d, r] of SQ) { const c = cos(r), s = sin(r), m = round(w * d / 190); for (let i = 0; i < m + 6; i++) { const e = i < 6 ? 1 : 0, u = S(-.44, .44) * w, v = e ? (i & 1 ? .42 : -.42) * d : S(-.42, .42) * d; tree(x + u * c - v * s, z + u * s + v * c, S(1.2, 1.9)) } }
      const N = { hyde: 190, green: 110, jpark: 90, palace: 110, regent: 190, batt: 90 }; for (const n in PARKS) { const P = PARKS[n], xs = P.map(p => p[0]), zs = P.map(p => p[1]); for (let i = 0, m = 0; i < N[n] * 6 && m < N[n]; i++) { const x = S(max(X0, min(...xs)), max(...xs)), z = S(max(Z0, min(...zs)), min(Z1, max(...zs))); if (!inP(P, x, z) || k.roadD(x, z) < 4 || k.terr(x, z) < -.3 || inSite(x, z, 8) || noise(x * .012, z * .012 + 7) < .42) continue; tree(x, z, S(1.2, 2.1)); m++ } }
      for (let i = 0; i < 1100; i++) { const a = S(0, 2 * PI), r = S(1650, 2700), x = cos(a) * r, z = sin(a) * r + 85; if ((x < X0 - 10 || x > X1 + 10 || z < Z0 - 10 || z > Z1 + 10) && !inYard(x, z) && rd(x, z) > 10) tree(x, z, S(1.2, 2.2)) }
      each('treesAt', k); for (let i = k.trees.length - 1; i >= 0; i--) if (hypot(k.trees[i][0] + 72, k.trees[i][1] - 286) < 7) k.trees.splice(i, 1); // the deck of the wheel lies here
    },
    props(k) { for (let i = k.props.length - 1; i >= 0; i--) { const p = k.props[i], y = p.ty; if (y == 'bin' ? i % 6 : y == 'lamp' ? i % 5 > 3 : y == 'cart' ? i % 5 : y == 'nbox' || y == 'plnt' || y == 'shelter' || y == 'mail' || y == 'kios' || y == 'news' ? i % 3 : y == 'hyd' ? 1 : y == 'bench' ? i % 4 : 0) k.props.splice(i, 1) } each('props', k) },

    heroes: [
      { id: 'smoke', nm: 'Big Smoke', say: 'Lovely weather. You will not see a thing.', from: 'the four chimneys', body: 'm', suit: 0x4b4f4a, dark: 0x23272a, cape: 0x6d6a58, trim: 0xd8c36a, power: 'storm', n: 1, look: 'brass gas mask with round lenses under a bowler hat' },
      { id: 'pearl', nm: 'Pearl Regent', say: 'Mind your manners in my city.', from: 'the Saturday market', body: 'f', suit: 0x16181d, dark: 0x0b0c0f, cape: 0x16181d, trim: 0xf4f1e8, power: 'throw', n: 1, look: 'black suit covered in pearl buttons, wide feathered hat' },
      { id: 'nightbus', nm: 'Night Bus', say: 'All change, please.', from: 'the last stop', body: 'm', suit: 0xb3202a, dark: 0x3a0f13, cape: null, trim: 0xf4ead0, power: 'charge', n: 1, look: 'red helmet with two headlamps and a lit number board' },
    ],
    mil: { name: 'the Home Regiment', ground: 0x4c5238, ground2: 0x6a5c44, heli: 0x3f4a35, jet: 0x7d868b, police: [0xf2f4f2, 0x1f4fa8], lights: [0x2a55ff, 0x2a55ff] },
  };
};