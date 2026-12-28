// The flat cables and the round ones between the parts, with their plugs. Built again whenever the parts move along the rails.
// Axes: x is up, y to the side, z to the front. Every wire leaves a face straight, hangs free of the plates outside their edge, and comes back straight.
import * as THREE from './lib/three.module.min.js';
const {PI, sin, cos, abs, min, max, hypot} = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const wind = u => u < .25 ? u * u / .375 : u > .75 ? 1 - (1 - u) * (1 - u) / .375 : (u - .125) / .75;      // from 0 to 1, slow at both ends
const EDGE = .862;      // where everything is plugged in: between the round openings of the parts and the edge of the plates
const BACK = {front: -.12, code: -.0225, study: -.085, axiom: -.045, fest: -.43, past: -.06}, FACE = {code: .0225, study: .085, axiom: .045, fest: .05, past: .06, shell: -.285};
// from, to, top (1) or bottom (-1), its middle, width, how far it stands out
const RIB = [['front', 'code', 1, .24, .34, .27], ['code', 'study', 1, -.26, .28, .21], ['study', 'axiom', -1, -.26, .26, .23], ['axiom', 'fest', -1, -.26, .34, .23], ['fest', 'past', 1, -.20, .30, .24], ['past', 'shell', -1, -.10, .34, .13]];
// from, to, its place, material, radius, how deep it hangs, twisted with its neighbour round this middle
const CAB = [['front', 'code', .46, 'caby', .013, .25, .495], ['front', 'code', .53, 'cabk', .013, .25, .495], ['front', 'code', -.50, 'cabk', .017, .31],
  ['code', 'study', -.105, 'cabk', .017, .30], ['code', 'study', -.175, 'cabk', .017, .26], ['code', 'study', .10, 'cabb', .014, .24, .135], ['code', 'study', .17, 'caby', .014, .24, .135],
  ['study', 'axiom', .10, 'cabs', .014, .25, .135], ['study', 'axiom', .17, 'cabk', .014, .25, .135], ['study', 'axiom', -.52, 'cabs', .015, .30],
  ['axiom', 'fest', -.51, 'cabs', .014, .27, .545], ['axiom', 'fest', -.58, 'cabk', .014, .27, .545], ['axiom', 'fest', .06, 'cabk', .020, .33],
  ['fest', 'past', -.34, 'cabk', .020, .32], ['fest', 'past', .12, 'cabb', .016, .26], ['past', 'shell', .34, 'cabk', .020, .24], ['past', 'shell', -.42, 'cabs', .016, .19]].map(c => c[6] && c[2] < 0 ? [...c.slice(0, 6), -c[6]] : c);
const PLUG = .046, BOOT = .074, THIN = .018;

export function createWires(links, plain, coarse, calm) {
  const NR = coarse ? 48 : 72, NC = coarse ? 72 : 110, SC = coarse ? 8 : 12;      // on a phone the wires are thinner than a few pixels
  const COS = Array.from({length: SC + 1}, (_, j) => cos(j / SC * 2 * PI)), SIN = Array.from({length: SC + 1}, (_, j) => sin(j / SC * 2 * PI)), was = new Map(), same = (k, ...v) => { const o = was.get(k); if (o && v.every((x, i) => abs(x - o[i]) < 1e-6)) return true; was.set(k, v); return false; };      // a wire is only built again when one of its ends has moved
  const dynamic = (n, ix, uv) => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); if (uv) g.setAttribute('aBake', new THREE.BufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ix); return g; }, mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; links.add(o); return o; }, many = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; links.add(o); return o; };
  const lathe = (p, n) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n).rotateX(PI / 2);

  // ---- a flat cable is a thin strip with an upper side, a lower side and two edges. One ring: 5 points above, 5 below, 2 on each edge
  const RING = 14, rix = []; for (let i = 0; i < NR; i++) { const a = i * RING, b = a + RING, quad = (p, q) => rix.push(a + p, b + p, a + q, a + q, b + p, b + q); for (let k = 0; k < 4; k++) { quad(k, k + 1); quad(5 + k, 6 + k); } quad(10, 11); quad(12, 13); }
  const tape = plain('tape'), ribs = RIB.map(() => mesh(dynamic((NR + 1) * RING, rix, true), tape));
  const plugs = many(new THREE.BoxGeometry(1, 1, 1), plain('chip'), RIB.length * 2), latch = many(new THREE.BoxGeometry(1, 1, 1), plain('ivory'), RIB.length * 2);
  const cix = []; for (let i = 0; i < NC; i++) for (let j = 0; j < SC; j++) { const a = i * (SC + 1) + j, b = a + SC + 1; cix.push(a, a + 1, b, b, a + 1, b + 1); }
  const skin = {}, cabs = CAB.map(c => mesh(dynamic((NC + 1) * (SC + 1), cix), skin[c[3]] ??= plain(c[3])));
  // the boot that keeps a cable from breaking where it leaves the part, for a cable of .015; and its nut
  const rings = []; for (let i = 0; i < 4; i++) { const z = .022 + i * .011, r = .0235 - i * .0013; rings.push([r, z], [r, z + .006], [r - .0035, z + .0075], [r - .0035, z + .0105]); }
  const boots = many(lathe([[.029, 0], [.029, .016], [.026, .020], ...rings, [.0165, .068], [.0150, BOOT + .003], [.0135, BOOT + .004], [0, BOOT + .004]], 20), plain('chip'), CAB.length * 2), nuts = many(lathe([[.0385, 0], [.0385, .009], [.034, .014], [.028, .014]], 6), plain('steel'), CAB.length * 2);

  const M = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3(), ahead = new THREE.Quaternion(), round = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI), none = () => M.makeScale(0, 0, 0);
  // how a wire runs from za to zb: how far it stands out at each point. In the shell there is no room beside the plates, so it stays straight there.
  const course = (za, zb, out, shell, into) => { const end = into ? max(zb, min(za, shell + .06)) : zb, L = za - end, k = out * clamp((into ? L : (za - zb)) / 1.0) * (into ? 1 : clamp((zb - shell - .02) / .5)); const flat = min(.055, L * .14); return z => { const u = L > .01 ? clamp((za - z - flat) / (L - 2 * flat)) : 1; const w = 2 * min(u, 1 - u); return k * (.42 * max(0, sin(PI * u)) ** 1.8 + .58 * w * w * w * (10 - 15 * w + 6 * w * w)); }; };      /* a wide round bend at the lowest point: seen from the side a narrow one looks broken */

  // each wire can swing: x is how much further than usual it stands out
  const swing = [...RIB, ...CAB].map(() => ({x: 0, v: 0, to: 0})), hit = new THREE.Vector3(); let last = null;
  function layout(Z) {
    last = Z;
    RIB.forEach(([a, b, side, y0, w, out], k) => {
      const f1 = Z[a] + BACK[a], f2 = Z[b] + FACE[b], on = f1 - f2 >= .12, o = ribs[k], wob = swing[k].x; o.visible = on;
      for (const [j, z, d] of [[0, f1, -1], [1, f2, 1]]) { plugs.setMatrixAt(k * 2 + j, on ? M.compose(p.set(side * EDGE, y0, z + d * .018), ahead, s.set(.058, w + .05, .036)) : none()); latch.setMatrixAt(k * 2 + j, on ? M.compose(p.set(side * EDGE, y0, z + d * .040), ahead, s.set(.040, w + .034, .012)) : none()); } if (!on || same(o, f1, f2, Z.shell, wob)) return;
      const z1 = f1 - PLUG + .02, z2 = f2 + PLUG - .02, L = z1 - z2, at = course(z1, z2, out * (1 + wob), Z.shell, b === 'shell'), zOf = u => z1 - L * (u + .035 * sin(2 * PI * u)), P = o.geometry.attributes.position, N = o.geometry.attributes.normal, U = o.geometry.attributes.aBake, pa = P.array, na = N.array, ua = U.array; let run = 0, X = 0, Zz = 0; const lens = [];
      for (let i = 0; i <= NR; i++) { const z = zOf(i / NR), x = at(z); if (i) run += hypot(x - X, z - Zz); lens.push(run); X = x; Zz = z; }
      for (let i = 0; i <= NR; i++) {
        const u = i / NR, za = zOf(max(0, u - .004)), zb = zOf(min(1, u + .004)), dx = at(zb) - at(za), dz = zb - za, l = Math.sqrt(dx * dx + dz * dz) || 1, nx = -dz / l, nz = dx / l, e = min(lens[i], run - lens[i]), h = THIN * lerp(1.9, 1, step(.10, .112, e)) / 2, z = zOf(u), x = EDGE + at(z), free = step(.05, .3, e) * min(1, L), roll = .11 * sin(2 * PI * u + k) * free, bow = .020 * free;
        const put = (n, t, up, ny, across) => { const y = (t - .5) * w, lift = up * h + roll * y + bow * (1 - (2 * t - 1) * (2 * t - 1)), i2 = (i * RING + n) * 2, i3 = (i * RING + n) * 3, q = roll - bow * 8 * (t - .5) / w; pa[i3] = side * (x + nx * lift); pa[i3 + 1] = y0 + y; pa[i3 + 2] = z + nz * lift; const a = ny ? 0 : up, b = ny || -q * up, m = Math.sqrt(1 + q * q); na[i3] = side * nx * a / m; na[i3 + 1] = b / (ny ? 1 : m); na[i3 + 2] = nz * a / m; ua[i2] = across; ua[i2 + 1] = e; };
        for (let j = 0; j < 5; j++) { put(j, side > 0 ? j / 4 : 1 - j / 4, 1, 0, j / 4); put(5 + j, side > 0 ? 1 - j / 4 : j / 4, -1, 0, j / 4); }
        const lo = side > 0 ? 0 : 1; put(10, lo, -1, lo ? 1 : -1, 2); put(11, lo, 1, lo ? 1 : -1, 3); put(12, 1 - lo, 1, lo ? -1 : 1, 3); put(13, 1 - lo, -1, lo ? -1 : 1, 2);
      }
      P.needsUpdate = N.needsUpdate = U.needsUpdate = true;
    });
    CAB.forEach(([a, b, y, , r, out, mid], k) => {
      const f1 = Z[a] + BACK[a], f2 = Z[b] + FACE[b], on = f1 - f2 >= (mid === undefined ? .20 : .32), o = cabs[k], wob = swing[RIB.length + k].x;      /* a pair has no room for its twist before that */ o.visible = on;
      for (const [j, z, turn] of [[0, f1, round], [1, f2, ahead]]) { boots.setMatrixAt(k * 2 + j, on ? M.compose(p.set(-EDGE, y, z), turn, s.set(r / .015, r / .015, 1)) : none()); nuts.setMatrixAt(k * 2 + j, on ? M.compose(p.set(-EDGE, y, z), turn, s.set(r / .015, r / .015, 1)) : none()); } if (!on || same(o, f1, f2, Z.shell, wob)) return;
      const z1 = f1 - BOOT + .012, z2 = f2 + BOOT - .012, L = z1 - z2, at = course(z1, z2, (1 + wob) * (mid === undefined ? out : out * step(.2, .6, f1 - f2)), Z.shell, b === 'shell'), sway = (1 + wob * 2.4) * (mid === undefined ? .055 : .03) * step(.3, 1, L) * (a === 'code' || a === 'study' ? -1 : 1), turns = 2, P = o.geometry.attributes.position, N = o.geometry.attributes.normal, pa = P.array, na = N.array; let n = 0;
      // two twisted wires turn round their common middle, square to the way it runs, and are never closer than their own width
      const spot = (u, v) => { const z = z1 - L * u, x = -EDGE - at(z); if (mid === undefined) return v.set(x, y + sway * sin(2 * PI * u) * sin(PI * u), z);
        const R = lerp(abs(y - mid), r * 1.05, step(.0, .24, u) * step(1, .76, u)), th = 2 * PI * turns * wind(clamp((u - .05) / .9)) + (y > mid ? 0 : PI), e = .004, za = min(z1, z + e), zb = max(z2, z - e), dx = at(zb) - at(za), dz = za - zb, l = Math.sqrt(dx * dx + dz * dz) || 1, o = R * sin(th); return v.set(x - o * dz / l, mid + R * cos(th) + sway * sin(2 * PI * u) * sin(PI * u), z + o * dx / l); };
      for (let i = 0; i <= NC; i++) {
        const u = i / NC; spot(max(0, u - .004), A); spot(min(1, u + .004), T).sub(A).normalize(); spot(u, A); B.set(0, 1, 0).cross(T).normalize(); C.copy(T).cross(B);
        for (let j = 0; j <= SC; j++, n += 3) { const c = COS[j], d = SIN[j], nx = B.x * c + C.x * d, ny = B.y * c + C.y * d, nz = B.z * c + C.z * d; na[n] = nx; na[n + 1] = ny; na[n + 2] = nz; pa[n] = A.x + nx * r; pa[n + 1] = A.y + ny * r; pa[n + 2] = A.z + nz * r; }
      } P.needsUpdate = N.needsUpdate = true;
    });
    for (const o of [plugs, latch, boots, nuts]) o.instanceMatrix.needsUpdate = true;
  }
  return {layout,
    /** Which wire is under the pointer: the line of sight in the space of the device, and how near is near enough (1 for a mouse). */
    pick(ray, pad) {
      let best = null; const look = (o, k, step, from, near) => { if (!o.visible) return; const P = o.geometry.attributes.position; for (let i = from + step * 3; i < P.count - step * 3; i += step * 4) { hit.fromBufferAttribute(P, i); const d = ray.origin.distanceTo(hit); if (ray.distanceSqToPoint(hit) < near * near && (!best || d < best.d)) best = {k, d, at: hit.clone()}; } };
      ribs.forEach((o, k) => look(o, k, RING, 2, .10 + .05 * pad)); cabs.forEach((o, k) => look(o, RIB.length + k, SC + 1, 0, .02 + .035 * pad)); return best; },
    kick(k, v = 5) { if (!calm) swing[k].v += v; }, lean(k) { swing.forEach((s, i) => { s.to = i === k && !calm ? .16 : 0; }); },
    /** The swinging goes on. Answers whether a wire has moved. */
    tick(dt) { let on = false; for (const s of swing) { if (s.x === s.to && !s.v) continue; on = true; for (let n = 4, h = dt / 4; n--;) { s.v += ((s.to - s.x) * 150 - s.v * 5) * h; s.x += s.v * h; } if (abs(s.x - s.to) < 2e-3 && abs(s.v) < .03) { s.x = s.to; s.v = 0; } } if (on && last) layout(last); return on; }};
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), T = new THREE.Vector3();
