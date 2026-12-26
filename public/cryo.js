// A dilution refrigerator, the "golden chandelier" of a quantum computer: real parts, one unit is 10 cm. Returns the parts, merged by floor and by metal.
import * as THREE from './lib/three.module.min.js';
import { V, bag, turned, cyl, box, nut as hexa, tube, profile, slab, drawn, turning, lampGlow, smooth } from './kit.js?v=ecf26413b9';
import { simple } from './materials.js?v=ecf26413b9';
const { PI, sin, cos, min, floor } = Math; let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const FLOORS = [{ y: 0, r: 2.10 }, { y: -1.22, r: 1.86 }, { y: -2.34, r: 1.64 }, { y: -3.26, r: 1.42 }, { y: -3.96, r: 1.32 }, { y: -4.76, r: 1.24 }];

export function build() {
  seed = 7; const B = bag(), { put, screw } = B;
  // ------------------------------------------------------------------ the plates: fine rings, so that the shade has enough points
  FLOORS.forEach(({ y, r }, i) => { const h = i ? .095 : .15;
    for (const e of [1, -1]) { const g = new THREE.RingGeometry(.02, r - .008, 72, 20), p = g.attributes.position, uv = g.attributes.uv; for (let j = 0; j < p.count; j++) uv.setXY(j, p.getX(j) / 4.3 + .5, p.getY(j) / 4.3 + .5); g.rotateX(-e * PI / 2); put(i, i ? 'plate' : 'platealu', g, 0, y + e * h / 2, 0); }
    put(i, i ? 'gold' : 'alu', profile([[r - .008, -h / 2], [r + .008, -h / 2], [r + .02, -h / 2 + .014], [r + .02, h / 2 - .014], [r + .008, h / 2], [r - .008, h / 2]], 120), 0, y, 0);
    const n = [36, 30, 28, 24, 24, 20][i]; for (let j = 0; j < n; j++) { const a = (j + .5) / n * PI * 2; screw(i, cos(a) * (r - .075), y + h / 2, sin(a) * (r - .075)); } });
  const top = i => FLOORS[i].y + (i ? .0475 : .075), under = i => FLOORS[i].y - (i ? .0475 : .075);

  // ------------------------------------------------------------------ the posts between the plates
  for (let i = 0; i < 5; i++) { const n = i < 2 ? 6 : 3, d = FLOORS[i + 1].r - .24, a0 = under(i), a1 = top(i + 1), h = a0 - a1; for (let j = 0; j < n; j++) { const a = (j / n) * PI * 2 + .26 + (i > 1 ? .5 : 0), x = cos(a) * d, z = sin(a) * d; put(i, i < 2 ? 'steel' : 'gold', cyl(.034, h, 14, 8), x, a0 - h / 2, z);
    for (const [y, k] of [[a0, -1], [a1, 1]]) { put(i, 'gold', turned(.085, .05, .008, 32), x, y + k * .025, z); put(i, 'gold', turned(.052, .10, .008, 24), x, y + k * .09, z); for (let s = 0; s < 3; s++) { const b = s / 3 * PI * 2 + a; screw(i, x + cos(b) * .064, y + k * .05, z + sin(b) * .064, k); } } } }

  // ------------------------------------------------------------------ the microwave lines: rows of thin cables, an elbow on every floor so that they can shrink
  const nut = hexa(.040, .045), barrel = turned(.027, .10, .004, 10), flange = box(.10, .014, .10), pad = turned(.036, .20, .006, 12), ring = turned(.0385, .02, .003, 12);
  for (const k of RACKS) for (let i = 0; i < 5; i++) { const A = k.at(i), B = k.at(i + 1), out = V(cos(k.a), 0, sin(k.a)), side = V(-sin(k.a), 0, cos(k.a)), y0 = under(i), y1 = top(i + 1);
    A.forEach(([x, z], j) => { const [x2, z2] = B[j], row = floor(j / k.n), metal = k.metal[i] ?? 'steel';
      put(i, 'gold', flange, x, top(i) + .006, z, -k.a); put(i, 'brass', nut, x, top(i) + .035, z); put(i, 'brass', barrel, x, y0 - .05, z); put(i, 'brass', nut, x, y0 - .115, z, R());
      let a = y0 - .13; if (i > 0 && (i + k.odd) % 2 === 0 || i === 4) { put(i, 'steel', pad, x, a - .10, z); put(i, 'brass', ring, x, a - .03, z); put(i, 'brass', ring, x, a - .17, z); a -= .20; put(i, 'brass', nut, x, a - .02, z); a -= .04; }
      const b = y1 + .10; put(i, 'brass', nut, x2, y1 + .075, z2, R()); const h = a - b, P = (o, y, s = 0) => { const t = (a - y) / h; return V(x + (x2 - x) * t, y, z + (z2 - z) * t).addScaledVector(out, o).addScaledVector(side, s); };
      const w = k.bow * (1 - row * .32), pts = k.loop?.includes(i) ? (() => { const r = min(.19, h * .27) * (1 - row * .12), m = a - h * .5, l = [P(0, a), P(0, m + r * .55)]; for (let s = 0; s <= 14; s++) { const t = s / 14 * PI * 2; l.push(P(r - r * cos(t), m - r * sin(t), (s / 14 - .5) * .035)); } l.push(P(0, m - r * .55, .0), P(0, b)); return l; })()
        : [P(0, a), P(0, a - h * .10), P(w * .45, a - h * .24), P(w, a - h * .42), P(w, a - h * .58), P(w * .45, a - h * .76), P(0, a - h * .90), P(0, b)];
      put(i, metal, tube(pts, .0135, k.loop?.includes(i) ? 44 : 24, 6)); });
    // the clamp that holds the row
    if (i < 5) { const c = B.reduce((s, [x, z]) => [s[0] + x / B.length, s[1] + z / B.length], [0, 0]); put(i + 1, 'gold', box(.05 + .115 * (B.length / k.n - 1) + .09, .05, k.n * .115 + .10), c[0], y1 + .025, c[1], -k.a); for (const e of [-1, 1]) screw(i + 1, c[0] + side.x * e * (k.n * .0575 + .02), y1 + .05, c[1] + side.z * e * (k.n * .0575 + .02)); } }

  // ------------------------------------------------------------------ the cold head: two steel tubes, copper flanges, braids that carry the heat
  { const x = -.62, z = -.52; put(0, 'alu', turned(.46, .16, .02, 64), x, .155, z); put(0, 'alu', turned(.36, .42, .02, 64), x, .44, z); for (let j = 0; j < 10; j++) { const a = j / 10 * PI * 2; screw(0, x + cos(a) * .41, .235, z + sin(a) * .41); }
    put(0, 'steel', cyl(.17, 1.04, 32, 10), x - .12, -.60, z); put(0, 'steel', cyl(.11, 1.04, 24, 10), x + .19, -.60, z); put(0, 'copper', turned(.38, .10, .012, 64), x, -1.08, z); put(1, 'steel', cyl(.12, .98, 24, 10), x - .1, -1.75, z); put(1, 'steel', cyl(.085, .98, 20, 10), x + .16, -1.75, z); put(1, 'copper', turned(.31, .10, .012, 64), x, -2.18, z);
    for (const [f, y, r] of [[0, -1.10, .38], [1, -2.20, .31]]) for (let j = 0; j < 7; j++) { const a = j / 7 * PI * 2, u = cos(a), v = sin(a); for (let s = -1; s <= 1; s++) { const o = s * .018, dx = -v * o, dz = u * o; put(f, 'copper', tube([V(x + u * (r - .05) + dx, y + .06, z + v * (r - .05) + dz), V(x + u * (r + .03) + dx, y + .12, z + v * (r + .03) + dz), V(x + u * (r + .12) + dx, y + .05, z + v * (r + .12) + dz), V(x + u * (r + .14) + dx, y - .07, z + v * (r + .14) + dz)], .016, 14, 6)); } } }

  // ------------------------------------------------------------------ the dilution unit: the still, the spiral, the plate exchangers, the mixing chamber
  { const x = .12, z = -.30; put(2, 'steel', cyl(.15, .82, 28, 8), x, -2.83, z); put(2, 'gold', turned(.24, .05, .01, 48), x, -2.415, z); put(3, 'silver', turned(.33, .26, .02, 64), x, -3.45, z); put(3, 'silver', turned(.37, .035, .008, 64), x, -3.33, z); for (let j = 0; j < 12; j++) { const a = j / 12 * PI * 2; screw(3, x + cos(a) * .345, -3.35, z + sin(a) * .345, -1); }
    const s = []; for (let t = 0; t <= 5.5; t += .06) s.push(V(x + cos(t * PI * 2) * .25, -3.63 - t * .042, z + sin(t * PI * 2) * .25)); put(3, 'silver', tube(s, .018, 260, 6));
    for (let j = 0; j < 5; j++) { const y = -4.10 - j * .108; put(4, 'silver', turned(.27, .062, .012, 56), x, y, z); put(4, 'silver', tube([V(x + .25, y, z + .05), V(x + .34, y - .02, z + .05), V(x + .34, y - .09, z + .05), V(x + .25, y - .108, z + .05)], .015, 14, 8)); put(4, 'steel', cyl(.05, .05, 20), x, y - .055, z); }
    put(5, 'silver', turned(.34, .20, .02, 64), x, -4.91, z); put(5, 'silver', turned(.40, .04, .008, 64), x, -4.83, z); for (let j = 0; j < 12; j++) { const a = j / 12 * PI * 2; screw(5, x + cos(a) * .37, -4.85, z + sin(a) * .37, -1); } }
  // thin gas tubes that run down beside it
  for (const [x, z, a, b] of [[.62, -.55, 0, 5], [.72, -.46, 0, 4], [-.10, -.72, 0, 3]]) for (let i = a; i < b; i++) put(i, 'steel', tube([V(x * .97 ** i, under(i), z), V(x * .97 ** i + .05, (under(i) + top(i + 1)) / 2, z + .03), V(x * .97 ** (i + 1), top(i + 1), z)], .026, 14, 10));

  // ------------------------------------------------------------------ small things of every laboratory: sensors with their wires, looms, filters
  for (let i = 1; i < 6; i++) for (let j = 0; j < 4; j++) { const a = 1.15 + j * .27 + i * .9, d = FLOORS[i].r - .32, x = cos(a) * d, z = sin(a) * d, y = top(i); if (RACKS.some(k => k.at(i).some(([u, v]) => Math.hypot(u - x, v - z) < .24))) continue; put(i, 'gold', turned(.055, .10, .008, 24), x, y + .05, z); put(i, 'wire', turned(.047, .05, .004, 20), x, y + .055, z); screw(i, x, y + .10, z); put(i, 'wire', tube([V(x, y + .06, z + .05), V(x + .12, y + .015, z + .10), V(x + .22 * cos(a + 1.4), y + .012, z + .25 * sin(a + 1.4)), V(cos(a + .5) * (d - .1), y + .012, sin(a + .5) * (d - .1))], .006, 24, 5)); }
  for (let i = 0; i < 5; i++) for (let s = 0; s < 9; s++) { const a = 3.55 + s * .011, d = FLOORS[i + 1].r - .12, y0 = under(i), y1 = top(i + 1); put(i, 'loom', tube([V(cos(a) * d, y0, sin(a) * d), V(cos(a) * (d + .07), (y0 * 2 + y1) / 3, sin(a) * (d + .07)), V(cos(a) * (d + .07), (y0 + y1 * 2) / 3, sin(a) * (d + .07)), V(cos(a) * d, y1, sin(a) * d)], .0062, 18, 5)); }

  // ------------------------------------------------------------------ under the last plate: isolators, the bracket, the shield with the chip inside
  { const y = under(5); for (const k of RACKS) { const at = k.at(5), out = [cos(k.a), sin(k.a)]; at.forEach(([x, z], j) => { put(5, 'brass', barrel, x, y - .05, z); put(5, 'brass', nut, x, y - .115, z, R()); if (floor(j / k.n) === 0 && j % 2 === 0) { const b = y - .33; put(5, 'black', new THREE.BoxGeometry(.17, .24, .19), x, b, z, -k.a); put(5, 'alu', new THREE.BoxGeometry(.176, .035, .196), x, b + .03, z, -k.a); put(5, 'brass', nut, x, b + .145, z); put(5, 'brass', nut, x, b - .145, z); put(5, 'copper', tube([V(x, y - .13, z), V(x, b + .13, z)], .0135, 3, 8)); }
      const s = floor(j / k.n) === 0 && j % 2 === 0 ? y - .49 : y - .14, u = (j % k.n - (k.n - 1) / 2) * .05, ex = out[0] * .30 - out[1] * u, ez = out[1] * .30 + out[0] * u + .10, e = -5.98; put(5, 'copper', tube([V(x, s, z), V(x, s - .12, z), V((x * 2 + ex) / 3, s - .30, (z * 2 + ez) / 3), V((x + ex * 3) / 4, (s + e) / 2 - .06, (z + ez * 3) / 4), V(ex, e + .16, ez), V(ex, e, ez)], .0135, 40, 8)); }); }
    const bar = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); for (let v = -h / 2 + .12; v < h / 2 - .06; v += .13) for (const u of [-w / 4, w / 4]) s.holes.push(new THREE.Path().absarc(u, v, .022, 0, PI * 2, true)); const g = new THREE.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -.0175); return g; };
    for (const e of [-1, 1]) put(5, 'gold', bar(.26, 1.16), e * .47, y - .585, .10, PI / 2); put(5, 'gold', turned(.60, .06, .012, 72), 0, y - 1.18, .10); for (let j = 0; j < 14; j++) { const a = j / 14 * PI * 2; screw(5, cos(a) * .54, y - 1.15, .10 + sin(a) * .54); }
    for (let j = 0; j < 16; j++) { const a = j / 16 * PI * 2; put(5, 'brass', nut, cos(a) * .30, y - 1.13, .10 + sin(a) * .30); }
    // the can, that slides down when the machine is cold
    B.group = 'can'; put(5, 'shield', profile([[0, -1.10], [.36, -1.10], [.40, -1.085], [.425, -1.05], [.43, -1.0], [.43, -.66], [.43, -.33], [.43, 0], [.46, 0], [.46, .05], [.40, .05], [.40, -1.0], [0, -1.05]], 72), 0, y - 1.265, .10); for (let j = 0; j < 10; j++) { const a = j / 10 * PI * 2 + .2; screw(5, cos(a) * .445, y - 1.265, .10 + sin(a) * .445, -1, .6); } B.group = '';
    // what it hides: a cold finger, the gold box, the chip behind its lines
    put(5, 'gold', turned(.10, .12, .01, 28), 0, y - 1.27, .02); put(5, 'gold', box(.30, .84, .05), 0, y - 1.70, -.02); for (const v of [-1.40, -2.04]) for (const u of [-.10, .10]) screw(5, u, y + v, .005, 1, .5);
    const f = slab(.60, .60, .10, .05, [[0, 0, .40, .40, .03]], .010); f.rotateX(PI / 2); put(5, 'gold', f, 0, y - 1.72, .075); const w = slab(.60, .60, .04, .05, null, .008); w.rotateX(PI / 2); put(5, 'gold', w, 0, y - 1.72, .02); const film = new THREE.PlaneGeometry(.40, .40, 12, 12); put(5, 'film', film, 0, y - 1.72, .068);
    for (const u of [-.25, .25]) for (const v of [-.25, .25]) { const g = turned(.022, .02, .003, 12); g.rotateX(PI / 2); put(5, 'steel', g, u, y - 1.72 + v, .135); }
    for (let j = 0; j < 5; j++) { const u = (j - 2) * .085; put(5, 'brass', hexa(.028, .05), u, y - 1.395, .075); put(5, 'copper', tube([V(u, y - 1.37, .075), V(u * 1.15, y - 1.31, .075), V(u * 1.25, y - 1.26, .085), V(u * 1.3, y - 1.20, .10)], .0105, 10, 6)); } }

  // ------------------------------------------------------------------ on top: what holds it, the connectors, the hoses
  for (let j = 0; j < 3; j++) { const a = j / 3 * PI * 2 + .55, x = cos(a) * 1.78, z = sin(a) * 1.78; put(0, 'steel', cyl(.05, 2.4, 20, 6), x, 1.27, z); put(0, 'black', turned(.12, .10, .015, 32), x, .125, z); }
  { const x = .55, z = -.45; put(0, 'steel', profile([[.20, -.02], [.29, -.02], [.29, .03], [.20, .05], [.20, 1.9]], 36), x, .10, z); for (let j = 0; j < 22; j++) put(0, 'steel', new THREE.TorusGeometry(.205, .017, 6, 32), x, .42 + j * .043, z, 0, PI / 2); }

  // a small lamp on the edge of every plate: it lights when this floor is cold
  const lamps = FLOORS.map(({ y, r }, i) => { const a = 1.475, d = r + .035; put(i, 'black', box(.17, .075, .05), cos(a) * d, y, sin(a) * d, PI / 2 - a); return V(cos(a) * (d + .034), y, sin(a) * (d + .034)); });
  return { parts: B.parts(), lamps };
}
// the rows of cables: where they cross every plate
const rack = (a, d, n, rows, more) => ({ a, n, at: i => { const k = d * (.62 + .38 * FLOORS[i].r / FLOORS[1].r), o = []; for (let r = 0; r < rows; r++) for (let j = 0; j < n; j++) { const u = (j - (n - 1) / 2) * .115, w = k - r * .15; o.push([cos(a) * w - sin(a) * u, sin(a) * w + cos(a) * u]); } return o; }, ...more });
const RACKS = [rack(1.98, 1.12, 8, 2, { bow: .30, odd: 0, loop: [0, 2], metal: ['steel', 'steel', 'steel', 'copper', 'copper'] }), rack(.98, 1.14, 7, 2, { bow: .26, odd: 1, loop: [1, 3], metal: ['copper', 'steel', 'steel', 'steel', 'copper'] }), rack(-.18, 1.20, 6, 1, { bow: .20, odd: 0, metal: ['steel', 'steel', 'copper', 'steel', 'copper'] }), rack(3.05, 1.18, 6, 1, { bow: .20, odd: 1, loop: [1], metal: ['steel', 'copper', 'steel', 'steel', 'copper'] })];

export const zones = FLOORS.map((f, i) => [i === 5 ? 1.0 : .35, i < 5 ? (f.y + FLOORS[i + 1].y) / 2 : -5.35, i === 5 ? 1.2 : .95]), span = { at: [0, -2.9, 0], r: 4.6 }, around = true, apart = 'can';
/** the pictures on the parts: the threaded holes of the plates, the chip */
export function textures() { const holes = drawn(1024, 1024, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); const u = w / 4.3; for (let i = -13; i <= 13; i++) for (let j = -13; j <= 13; j++) { const x = w / 2 + i * .165 * u, y = w / 2 + j * .165 * u; g.fillStyle = '#d9d2c4'; g.beginPath(); g.arc(x, y, .030 * u, 0, 7); g.fill(); g.fillStyle = '#17130c'; g.beginPath(); g.arc(x, y, .021 * u, 0, 7); g.fill(); } });
  const film = drawn(512, 512, (g, w) => { g.fillStyle = '#e3bd78'; g.fillRect(0, 0, w, w); g.strokeStyle = '#2b2415'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const p = 40 + i * 54; for (const [a, b, c, d] of [[p, 0, 150 + i * 26, 128], [p, w, 150 + i * 26, w - 128], [0, p, 128, 150 + i * 26], [w, p, w - 128, 150 + i * 26]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } } g.fillStyle = '#8d99a6'; g.fillRect(128, 128, 256, 256); g.strokeStyle = '#26303a'; g.lineWidth = 3; for (const s of [-1, 1]) for (const e of [-1, 1]) { g.beginPath(); for (let i = 0; i < 7; i++) { const x = w / 2 + s * (38 + i * 11), h = 38; g.moveTo(x, w / 2 + e * 34); g.lineTo(x, w / 2 + e * (34 + h)); if (i < 6) g.lineTo(x + s * 11, w / 2 + e * (i % 2 ? 34 : 34 + h)); } g.stroke(); } g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 40 - 18, w / 2); g.lineTo(w / 2 + s * 40 + 18, w / 2); g.moveTo(w / 2 + s * 40, w / 2 - 18); g.lineTo(w / 2 + s * 40, w / 2 + 18); g.stroke(); } });
  return { plate: { color: 0xfddba2, map: holes, roughness: .34, metalness: 1, anisotropy: .75, ...turning() }, platealu: { color: 0xb4b8bb, map: holes, roughness: .42, metalness: 1, anisotropy: .75, ...turning() }, film: { color: 0xffffff, map: film, roughness: .24, metalness: .9 } }; }

const TEMP = [20, -223, -269, -272.3, -273.05, -273.14], AT = [.5, 1.35, 2.2, 3.05, 3.9, 4.75], OPEN = 5.7;
/** what the visitor sees move. k: how far the machine is switched on, in seconds */
export function life({ scene, group, lamps }) {
  const glow = lampGlow(), lights = lamps.map(p => { const m = new THREE.Mesh(new THREE.SphereGeometry(.021, 16, 10), simple({ color: 0xc9c3b8, roughness: .3, emissive: 0xffa850, emissiveIntensity: 0 })), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.position.copy(p); h.position.copy(p).add(V(.02, 0, .04)); h.scale.setScalar(.36); scene.add(m, h); return { m, h }; });
  const sweep = new THREE.PointLight(0xfff2de, 0, 9, 1.4), low = new THREE.PointLight(0xffe2ba, 0, 5, 1.6); sweep.position.set(1.2, 1, 3.6); low.position.set(.9, -6.0, 2.2); scene.add(sweep, low); let step = -1;
  return { length: 8.2, back: 1.9, wide: k => .60 + .20 * smooth(OPEN - .5, 8.0, k),
    // the studio goes dark, then every floor gets its light back as the cold reaches it
    levels: k => { const d = smooth(0, .45, k), l = AT.map(a => 1 - .72 * d * (1 - smooth(a, a + .45, k)) + .25 * smooth(a, a + .2, k) * (1 - smooth(a + .3, a + 1.3, k))); l.key = 1 - .8 * d * (1 - smooth(3.4, 5.4, k)); return l; }, shot: k => { const z = smooth(OPEN - .5, 8.0, k); return { at: [0, -3.22 - 2.62 * z, .05 * z], d: 26.8 - 16.9 * z, up: .057 + .06 * z, turn: .09 + .10 * z }; },
    pose(k, on, { say, sound }) { lights.forEach((l, i) => { const v = smooth(AT[i], AT[i] + .18, k); l.m.material.emissiveIntensity = v * 4; l.h.material.opacity = v * .8; }); const p = smooth(.2, 5.2, k); sweep.position.y = .6 - 6.4 * p; sweep.intensity = 16 * smooth(.1, .8, k) * (1 - smooth(4.9, 6.0, k)); const o = smooth(OPEN, 7.7, k); group('can').position.y = -3.4 * o * o; low.intensity = 7 * o;
      if (on) { let s = -1; AT.forEach((a, i) => { if (k > a) s = i; }); if (k > 7.4) s = 6; if (s !== step) { step = s; if (s >= 0 && s < 6) { say('floor', TEMP[s]); sound.touch('cool'); } if (s === 6) { say('open'); sound.latch(true); } } } else if (step !== -1) { step = -1; say('start'); } } };
}
