// The back of the device: a plate of brushed metal with what a real rack unit has there. Fan, balanced sockets, speaker posts, network, mains.
// Places on the plate are (u, v): u to the right and v up, as seen by somebody who stands behind the device. In the shell that is y = u and x = v.
import * as THREE from './lib/three.module.min.js';
const {PI, sin, cos, min} = Math;
export const Z0 = -1.953, FACE = -1.992;      // where the plate starts, and its outer face
export const FAN = [-.42, .20, .262], SWITCH = [.60, -.60], MAINS = [.30, -.60];
const XLR = [[.24, .385, 0], [.54, .385, 0], [.24, .055, 1], [.54, .055, 1]], POSTS = [[.17, -.27, 1], [.31, -.27, 0], [.49, -.27, 1], [.63, -.27, 0]], PORTS = [[-.63, -.60], [-.45, -.60]], USB = [-.25, -.60], FUSE = [.04, -.60], VENTS = Array.from({length: 11}, (_, i) => -.67 + i * .05);
// small lamps on the plate, in the form details.js wants: part, x, y, z, colour, rhythm
export const backLamps = (G, A) => [[.725, .60, G, 'on'], [.226, .39, G, 'beat'], [.226, .39 + .06, A, 'data'], [-.505, -.665, G, 'data'], [-.505, -.595, A, 'busy'], [-.505, -.485, G, 'busy'], [-.505, -.415, A, 'data']].map(([v, u, c, r]) => ['back', v, u, FACE, c.map(x => x * .42), r]);

const ring = (r, t, n = 72) => new THREE.TorusGeometry(r, t, 8, n), disc = (r, n = 40) => new THREE.CircleGeometry(r, n), moved = (g, x, y, z = 0, turn = 0) => { if (turn) g.rotateZ(turn); return g.translate(x, y, z); };

function plate() {      // with real holes for the fan, the slots and every socket
  const s = new THREE.Shape(), a = .80, r = .20, hole = (u, v, r) => { const p = new THREE.Path(); p.absarc(u, v, r, 0, 2 * PI, true); s.holes.push(p); };
  s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.absarc(a - r, -a + r, r, -PI / 2, 0); s.lineTo(a, a - r); s.absarc(a - r, a - r, r, 0, PI / 2); s.lineTo(-a + r, a); s.absarc(-a + r, a - r, r, PI / 2, PI); s.lineTo(-a, -a + r); s.absarc(-a + r, -a + r, r, PI, 1.5 * PI);
  hole(FAN[0], FAN[1], FAN[2]); for (const [u, v] of XLR) hole(u, v, .078);
  for (const u of VENTS) { const p = new THREE.Path(), w = .011, b = -.40, t = -.20; p.moveTo(u - w, b); p.absarc(u, t, w, PI, 0, true); p.absarc(u, b, w, 0, PI, true); s.holes.push(p); }
  return new THREE.ExtrudeGeometry(s, {depth: Z0 - FACE - .005, bevelThickness: .005, bevelSize: .005, bevelSegments: 2, curveSegments: 40});
}

function print(size) {      // everything engraved on the plate, black in the metal
  const c = document.createElement('canvas'), x = c.getContext('2d'), k = size / 1.6; c.width = c.height = size;
  const X = u => (u + .8) * k, Y = v => (.8 - v) * k, font = (s, w = 600, f = 'Mono') => { x.font = `${w} ${s * k}px "IBM Plex ${f}", ${f === 'Mono' ? 'Consolas, monospace' : 'sans-serif'}`; }, say = (s, u, v, h, how = 'center', w = 600, f) => { font(h, w, f); x.textAlign = how; x.fillText(s, X(u), Y(v)); };
  const line = (...p) => { x.beginPath(); p.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](X(u), Y(v))); x.stroke(); }, field = (l, r, t, b, name) => { x.beginPath(); x.roundRect(X(l), Y(t), (r - l) * k, (t - b) * k, .022 * k); x.stroke(); font(.026); const w = x.measureText(name).width / k + .03; x.save(); x.globalCompositeOperation = 'destination-out'; x.fillRect(X(l + .04), Y(t) - .02 * k, w * k, .04 * k); x.restore(); say(name, l + .055, t - .009, .026, 'left'); };
  x.fillStyle = x.strokeStyle = '#101314'; x.lineWidth = .0042 * k;
  say('113XA.NET', -.66, .625, .088, 'left', 700, 'Sans'); say('SOUND, CODE AND STAGE', -.655, .558, .040, 'left', 600); say('LIÈGE, BELGIUM', -.655, .508, .030, 'left', 500);
  field(.09, .70, .53, -.115, 'BALANCED LINE'); say('IN 1', .24, .220, .028); say('IN 2', .54, .220, .028); say('OUT 1', .24, -.099, .028); say('OUT 2', .54, -.099, .028); say('SIG', .388, .189, .017, 'center', 500); say('CLIP', .452, .189, .017, 'center', 500);
  field(.09, .70, -.165, -.405, 'SPEAKER'); say('LEFT', .24, -.385, .026); say('RIGHT', .56, -.385, .026); x.lineWidth = .003 * k; for (const [u, , red] of POSTS) say(red ? '+' : '−', u, -.215 + .008, .036);
  x.lineWidth = .0042 * k; field(-.735, -.155, -.465, -.735, 'DATA'); say('LINK 1', -.63, -.705, .024); say('LINK 2', -.45, -.705, .024); say('USB', -.25, -.705, .024);
  field(-.075, .735, -.465, -.735, 'MAINS'); say('T 2 A', .04, -.520, .024); say('230 V~ 50 Hz', .30, -.715, .022); say('I', .49, -.555, .034); say('O', .49, -.665, .034);
  x.save(); x.translate(X(-.665), Y(-.115)); x.lineWidth = .005 * k; x.lineJoin = 'round'; const h = .034 * k; x.beginPath(); x.moveTo(0, -h); x.lineTo(h * 1.05, h * .8); x.lineTo(-h * 1.05, h * .8); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(h * .10, -h * .45); x.lineTo(-h * .28, h * .16); x.lineTo(h * .06, h * .12); x.lineTo(-h * .10, h * .62); x.lineTo(h * .30, -h * .04); x.lineTo(-h * .04, 0); x.closePath(); x.fill(); x.restore();
  say('KEEP THE AIR FREE', -.61, -.13, .022, 'left', 500);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}

/** Puts the plate on the shell. add, lathe, slab, settle: the tools of details.js. Answers the parts that move. */
export async function createBack({breath, add, lathe, slab, settle, paper, shell, coarse}) {
  const on = (g, m, u, v, z = FACE, turn = 0) => add('shell', g, m, 'back', v, u, z, turn), size = coarse ? 1024 : 2048, F = FACE;
  on(plate(), 'alu', 0, 0, Z0); on(disc(FAN[2] + .02), 'rubber', FAN[0], FAN[1], Z0 - .0005); on(new THREE.PlaneGeometry(.58, .24), 'rubber', -.42, -.30, Z0 - .0005);
  const tex = print(size), face = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), paper(tex)); face.userData.clear = 1; face.renderOrder = 1; face.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1))); face.position.z = F - .0012; shell.add(face);
  document.fonts?.ready.then(() => { const n = print(size); tex.image = n.image; tex.needsUpdate = true; });

  const bolt = lathe([[.024, 0], [.024, .005], [.019, .010], [.011, .010], [.010, .003], [0, .003]], 24), small = lathe([[.014, 0], [.014, .003], [.011, .006], [.006, .006], [.005, .002], [0, .002]], 18);
  for (const u of [-.70, .70]) for (const v of [-.70 - .035, .70]) on(bolt, 'steel', u * (v < 0 ? .89 : 1), v < 0 ? -.768 : v);

  await breath();
  // the fan: a wire guard in front, the wheel turns behind it
  { const [u, v, r] = FAN; on(lathe([[r - .004, -.03], [r - .004, .002], [r + .004, .006], [r + .018, .006], [r + .022, 0]], 72), 'chip', u, v); for (const k of [.30, .48, .66, .84, 1.02]) on(moved(ring(r * k, .0052), 0, 0, .016), 'steel', u, v); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; on(moved(new THREE.CylinderGeometry(.0052, .0052, r * .80, 8), cos(a) * r * .70, sin(a) * r * .70, .010, a - PI / 2), 'steel', u, v); on(small, 'steel', u + cos(a) * (r + .040), v + sin(a) * (r + .040)); on(moved(ring(.017, .0052, 20), 0, 0, .010), 'steel', u + cos(a) * (r + .040), v + sin(a) * (r + .040)); } on(moved(disc(r * .30), 0, 0, .0155), 'chip', u, v); }

  await breath();
  // balanced sockets: a black flange with a round opening, a latch on the ones that hold a plug
  const flange = slab(.205, .245, .030, .010, .004), wall = lathe([[.076, -.030], [.076, .014], [.080, .018], [.088, .018], [.092, .012]], 48), inner = lathe([[.0750, .017], [.0722, .010], [.0722, -.034]], 56), floor_ = disc(.076), pin = lathe([[.009, -.028], [.009, .006], [.006, .012], [0, .012]], 14), sleeve = lathe([[.0135, -.001], [.0128, .0014], [.0108, .0014], [.0095, -.002], [.0088, -.024]], 28);
  const insert = (() => { const s = new THREE.Shape(); s.absarc(0, 0, .076, 0, 2 * PI); for (let i = 0; i < 3; i++) { const a = PI / 2 + (i + .5) * 2 * PI / 3, h = new THREE.Path(); h.absarc(cos(a) * .040, sin(a) * .040, .0115, 0, 2 * PI, true); s.holes.push(h); } const key = new THREE.Path(); key.absarc(0, .058, .007, 0, 2 * PI, true); s.holes.push(key); return new THREE.ShapeGeometry(s, 32); })();      // the ones that take a plug: three real holes, lined with gold
  for (const [u, v, male] of XLR) {
    { const s = new THREE.Shape(), w = .1025, h = .1225, q = .026; s.moveTo(-w + q, -h); s.lineTo(w - q, -h); s.quadraticCurveTo(w, -h, w, -h + q); s.lineTo(w, h - q); s.quadraticCurveTo(w, h, w - q, h); s.lineTo(-w + q, h); s.quadraticCurveTo(-w, h, -w, h - q); s.lineTo(-w, -h + q); s.quadraticCurveTo(-w, -h, -w + q, -h); const o = new THREE.Path(); o.absarc(0, 0, .077, 0, 2 * PI, true); s.holes.push(o); on(new THREE.ExtrudeGeometry(s, {depth: .008, bevelThickness: .003, bevelSize: .003, bevelSegments: 2, curveSegments: 32}), 'chip', u, v); }
    on(wall, 'chip', u, v); on(inner, 'rubber', u, v); on(small, 'steel', u - .080, v + .100, F - .011); on(small, 'steel', u + .080, v - .100, F - .011);
    for (let i = 0; i < 3; i++) { const a = PI / 2 + (i + .5) * 2 * PI / 3 * (male ? 1 : 1) + PI / 3 * 0, U = u + cos(a) * .040, W = v + sin(a) * .040; if (male) on(pin, 'gold', U, W, F + .008); else { on(sleeve, 'gold', U, W, F + .003); on(moved(disc(.011, 20), 0, 0, 0), 'rubber', U, W, F + .026); } }
    on(male ? floor_ : insert, male ? 'rubber' : 'chip', u, v, male ? F + .024 : F + .003); if (!male) { on(slab(.046, .022, .006, .012, .003), 'steel', u, v + .098, F - .009); }
  }
  await breath();
  // speaker posts: a knurled cap on a gold collar
  { const n = 20, per = 8, prof = [[.040, .016, 0], [.0445, .018, .4], [.0465, .023, 1], [.0465, .072, 1], [.0455, .078, .7], [.0425, .083, .25], [.037, .0855, 0], [.030, .086, 0]], P = [], I = [], m = n * per; for (const [r, h, deep] of prof) for (let i = 0; i < m; i++) { const a = i / m * 2 * PI, k = 1 - .075 * deep * (.5 - .5 * cos(i / per * 2 * PI)) ** 2.2; P.push(cos(a) * r * k, sin(a) * r * k, h); } for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; I.push(a, b, b + m, a, b + m, a + m); }      // round flutes, a soft edge in front
    let cap = new THREE.BufferGeometry(); cap.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cap.setIndex(I); cap.computeVertexNormals(); const top = lathe([[.030, .086], [.022, .0862]], 40);
    const collar = lathe([[.052, 0], [.052, .006], [.046, .010], [.030, .010], [.030, .020]], 36), hole = lathe([[.021, .0862], [.021, .0885], [.016, .0885], [.015, .074], [0, .074]], 24); for (const [u, v, red] of POSTS) { on(collar, 'chip', u, v); on(cap, red ? 'redm' : 'chip', u, v); on(top, red ? 'redm' : 'chip', u, v); on(hole, 'gold', u, v); on(moved(ring(.036, .005, 36), 0, 0, .018), 'gold', u, v); } }
  await breath();
  // network, usb, fuse
  for (const [u, v] of PORTS) { on(slab(.150, .130, .008, .012, .003), 'steel', u, v); on(slab(.116, .080, .004, .002, .001), 'rubber', u, v - .012, F - .0145); on(slab(.050, .022, .003, .002, .001), 'rubber', u, v - .058, F - .0145); for (let i = 0; i < 8; i++) on(new THREE.BoxGeometry(.0045, .030, .003), 'gold', u - .035 + i * .010, v + .012, F - .0185); }
  { const [u, v] = USB; on(slab(.098, .098, .012, .012, .003), 'steel', u, v); on(slab(.076, .076, .010, .002, .001), 'rubber', u, v, F - .0145); on(slab(.040, .034, .004, .004, .001), 'ceram', u, v, F - .0155); }
  { const [u, v] = FUSE; on(lathe([[.060, 0], [.060, .008], [.052, .014], [.046, .014], [.046, .046], [.040, .052], [0, .052]], 40), 'chip', u, v); on(new THREE.BoxGeometry(.052, .010, .004), 'rubber', u, v, F - .0525); }
  await breath();
  // mains: a round locking socket for the thick cable, and the switch
  const mains = new THREE.Group(); shell.add(mains); settle();
  { const [u, v] = MAINS; on(slab(.225, .225, .030, .010, .004), 'chip', u, v); on(lathe([[.108, .008], [.108, .022], [.100, .028], [.092, .028], [.092, .006]], 56), 'steel', u, v); for (const a of [.785, 2.356, 3.927, 5.498]) on(small, 'steel', u + cos(a) * .131, v + sin(a) * .131, F - .013); }
  settle(mains);
  { const [u, v] = SWITCH, s = slab(.150, .220, .018, .014, .004); on(s, 'chip', u, v); on(slab(.120, .188, .008, .002, .001), 'rubber', u, v, F - .0175); }
  settle();

  const wheel = new THREE.Group(), rocker = new THREE.Group(); shell.add(wheel, rocker);
  { const r = FAN[2] * .95; for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, g = new THREE.PlaneGeometry(1, 1, 8, 4), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const s = p.getX(k) + .5, w = p.getY(k), R = .085 + (r - .085) * s, A = a + w * (.62 + .16 * s) + s * .42; p.setXYZ(k, cos(A) * R, sin(A) * R, .012 + w * .026); } g.computeVertexNormals(); add('shell', g, 'blade', 'back', 0, 0, 0); } add('shell', lathe([[.090, 0], [.090, .020], [.082, .026], [0, .026]], 40), 'chip', 'back', 0, 0, 0); settle(wheel); wheel.position.set(FAN[1], FAN[0], Z0 + .002); }
  { const g = new THREE.BoxGeometry(.108, .172, .040, 16, 24, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getZ(k) > 0) { const y = p.getY(k) / .086, e = Math.max(0, (Math.abs(p.getX(k)) / .054 - .80) / .20), g = Math.max(0, (Math.abs(y) - .88) / .12); p.setZ(k, .020 - .016 * (1 - y * y) - .006 * min(1, e * e + g * g)); } g.computeVertexNormals(); add('shell', g, 'rocker', 'back', 0, 0, 0); add('shell', new THREE.BoxGeometry(.006, .034, .002), 'dot', 'back', .046, 0, -.0158); add('shell', moved(ring(.015, .003, 28), 0, 0, 0), 'dot', 'back', -.046, 0, -.0152); settle(rocker); rocker.position.set(SWITCH[1], SWITCH[0], F - .024); }

  // boxes and names of what can be touched here, for touch.js
  const box = (u, v, w, h, d = .09) => [v - h, u - w, F - d, v + h, u + w, F + .04];
  return {wheel, rocker, mains, boxes: {switch: box(...SWITCH, .08, .115), fan: box(FAN[0], FAN[1], .27, .27, .03), slots: box(-.42, -.30, .29, .12, .01), fuse: box(...FUSE, .06, .06), usb: box(...USB, .05, .05, .03), xlr: XLR.map(([u, v]) => box(u, v, .105, .125, .03)), post: POSTS.map(([u, v]) => box(u, v, .05, .05)), port: PORTS.map(([u, v]) => box(u, v, .075, .065, .03))}};
}
