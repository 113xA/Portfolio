// The moving parts of the loudspeaker: rubber edge, woven cone, dust cap, the tube of the voice coil and the spider that keeps it in the middle.
// They replace the ones from Blender, and take over the light that was baked for those, as an average around the axis.
import * as THREE from './lib/three.module.min.js';
const {PI, sin, cos, min, max, hypot, round, abs, sqrt, exp} = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), step = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const IN = .642, NECK = .218, cone = r => .030 - .292 * clamp((IN - r) / (IN - .205)) ** 1.32;      // height of the cone at a distance from the axis: flat at the rim, steep at the neck
const span = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n));

// The basket: one shell from the flange on the plate down to the magnet, with two rows of eight windows. Every window is a rounded opening; the metal around it is spun
// out to the borders of its own field, and the fields share their borders, so that rim, legs and foot are one piece with soft corners.
export function basket() {
  const N = 8, M = 48, H = .013, curve = new THREE.CatmullRomCurve3([[.846, -.040], [.848, -.050], [.838, -.060], [.812, -.066], [.782, -.086], [.735, -.134], [.670, -.206], [.606, -.276], [.574, -.308], [.548, -.330], [.530, -.356], [.515, -.396], [.500, -.420], [.470, -.437], [.420, -.441], [.360, -.441]].map(([r, z]) => new THREE.Vector3(r, 0, z)), false, 'centripetal');
  const K = 240, line = curve.getSpacedPoints(K), L = curve.getLength(), at = s => { const q = clamp(s) * K, i = min(K - 1, q | 0), f = q - i, a = line[i], b = line[i + 1]; return [a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f]; };
  const find = z => { let i = 0; while (line[i].z > z) i++; return i / K; }, mid = find(-.322), rows = [[find(-.076), mid, find(-.106), find(-.284), .054, 0], [mid, find(-.424), find(-.352), find(-.406), .066, 1]];      // field from and to, window from and to, half the width of a leg, and to which end the strip beyond it runs
  const pos = [], side = [], ix = [], sup = v => Math.sign(v) * abs(v) ** (2 / 5), D = [0, .0011, .0034, .0068, .0130, .022], TAIL = 7, half = PI / N;
  for (const [s0, s1, w0, w1, leg, end] of rows) {
    const sc = (w0 + w1) / 2, hs = (w1 - w0) / 2, rm = at(sc)[0], hole = q => { const x = sup(cos(q)), y = sup(sin(q)), s = sc + y * hs; return [s, x * (half - leg / at(s)[0]), x, y]; };
    const rimmed = Array.from({length: 192}, (_, i) => hole(i / 96 * PI)), away = (s, a) => { let m = 9; for (let i = 0; i < 192; i++) { const p = rimmed[i], q = rimmed[(i + 1) % 192], ex = (q[0] - p[0]) * L, ey = (q[1] - p[1]) * rm, dx = (s - p[0]) * L, dy = (a - p[1]) * rm, h = clamp((dx * ex + dy * ey) / (ex * ex + ey * ey || 1)); m = min(m, hypot(dx - ex * h, dy - ey * h)); } return m; };      // how far a point is from the window
    const rays = Array.from({length: M}, (_, j) => { const [sw, aw, x, y] = hole(j / M * 2 * PI), m = max(abs(x), abs(y)), Y = abs(abs(x) - abs(y)) < 1e-9 ? Math.sign(y) : y / m, X = abs(abs(x) - abs(y)) < 1e-9 ? Math.sign(x) : x / m, sb = Y > 0 ? sc + Y * (s1 - sc) : sc + Y * (sc - s0), ab = X * half, ring = [], top = away(sb, ab);
      for (const w of D) { let lo = 0, hi = 1; for (let i = 0; w && i < 11; i++) { const f = (lo + hi) / 2; away(sw + (sb - sw) * f, aw + (ab - aw) * f) < min(w, top * .75 * w / .022) ? lo = f : hi = f; } ring.push(w ? hi : 0); }
      const last = ring[ring.length - 1]; for (let i = 1; i <= TAIL; i++) ring.push(last + (1 - last) * i / TAIL); return {edge: Y === (end ? 1 : -1), p: ring.map(f => { const s = sw + (sb - sw) * f, a = aw + (ab - aw) * f; return [s, a, f ? away(s, a) : 0]; })}; });
    const STRIP = 14, put = (s, a, d, k, out) => { const [r, z] = at(s), [r0, z0] = at(s - .004), [r1, z1] = at(s + .004), l = hypot(r1 - r0, z1 - z0) || 1, nr = -(z1 - z0) / l, nz = (r1 - r0) / l, e = clamp(d / H), rib = out > 0 && !end ? .010 * e * exp(-(((half - abs(a)) * r / .020) ** 2)) * step(s0, w0 + .10, s) * step(s1, w1 - .06, s) : 0, h = out * H * sqrt(1 - (1 - e) ** 2) + rib, R = r + nr * h, A = a + (k + .5) * 2 * half; pos.push(R * cos(A), R * sin(A), z + nz * h); side.push(out); };      // a full round edge at the window, and a low rib along the middle of every leg
    for (let k = 0; k < N; k++) for (const out of [1, -1]) {
      const base = pos.length / 3, rings = D.length + TAIL, quad = (a, b, c, d) => out > 0 ? ix.push(a, b, c, c, b, d) : ix.push(a, c, b, c, d, b); for (const ray of rays) for (const [s, a, d] of ray.p) put(s, a, d, k, out);
      for (let j = 0; j < M; j++) for (let i = 0; i < rings - 1; i++) { const a = base + j * rings + i, b = base + (j + 1) % M * rings + i; quad(a, a + 1, b, b + 1); }
      const from = pos.length / 3, rim = rays.map((r, j) => [r, j]).filter(([r]) => r.edge).map(([r]) => r.p[rings - 1][1]).sort((a, b) => a - b), n = rim.length; for (let i = 0; i <= STRIP; i++) for (const a of rim) put(end ? s1 + (1 - s1) * i / STRIP : s0 * i / STRIP, a, 1, k, out);
      for (let i = 0; i < STRIP; i++) for (let j = 0; j < n - 1; j++) { const a = from + i * n + j; quad(a, a + 1, a + n, a + n + 1); }
    }
  }
  // points in the same place become one, so that the light runs on across the borders
  const seen = new Map(), P = [], O = [], to = []; for (let i = 0; i < side.length; i++) { const k = [0, 1, 2].map(c => round(pos[i * 3 + c] * 20000)).join(); let v = seen.get(k); if (v === undefined) { v = O.length; seen.set(k, v); P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); O.push(side[i]); } to.push(v); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(ix.map(i => to[i])); g.computeVertexNormals();
  const Q = g.attributes.normal, n = O.length, S = new Uint8Array(n * 4), G = new Uint8Array(n * 4), W = new Float32Array(n * 2); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) S[i * 4 + c] = round(255 * clamp([Q.getX(i), Q.getY(i), Q.getZ(i)][c] * (O[i] > 0 ? .75 : .35) * .5 + .5));
  g.setAttribute('aSky', new THREE.BufferAttribute(S, 4, true)); g.setAttribute('aGlow', new THREE.BufferAttribute(G, 4, true)); g.setAttribute('aMove', new THREE.BufferAttribute(W, 2)); g.computeBoundingSphere(); return g;
}

/** What buildSpeaker gives back, in its order: part and material. */
export const SPEAKER = [['cone', 'edge'], ['cone', 'edge'], ['cone', 'cloth'], ['cone', 'cloth'], ['cone', 'trim'], ['cone', 'cap'], ['cone', 'tube'], ['cone', 'spider'], ['cone', 'spider'], ['axiom', 'dark'], ['axiom', 'alu2'], ['axiom', 'alu2'], ['axiom', 'dark'], ['axiom', 'alu2'], ['axiom', 'dark']];
/** old: the geometries from Blender by material. Answers [{mat, g}], every g with aMove: how much of the stroke a point makes, and how steeply that changes outwards. */
export async function buildSpeaker(old, breath) {
  // the baked light by distance from the axis: along the axis, outwards, how much; and the light from inside
  const bins = 72, R = .78, sky = Array.from({length: bins}, () => [0, 0, 0, 0, 0, 0]);
  for (const g of Object.values(old)) { const P = g.attributes.position, S = g.attributes.aSky, G = g.attributes.aGlow; if (!S) continue; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), r = hypot(x, y), b = sky[min(bins - 1, r / R * bins | 0)], sx = S.getX(i) * 2 - 1, sy = S.getY(i) * 2 - 1; b[0] += S.getZ(i) * 2 - 1; b[1] += r > .01 ? (sx * x + sy * y) / r : 0; b[2]++; b[3] += G.getX(i); b[4] += G.getY(i); b[5] += G.getZ(i); } }
  const PIECE = [.218, .640, .768], of = i => PIECE.filter(e => (i + .5) * R / bins > e).length;      // cap, cone, rubber, rim: the light is not mixed across a border
  const full = sky.map((_, i) => { const o = [0, 0, 0, 0, 0, 0]; for (let w = of(i) === 1 ? 6 : 2; !o[2] && w < bins; w += 3) for (let k = max(0, i - w); k <= min(bins - 1, i + w); k++) if (of(k) === of(i)) for (let c = 0; c < 6; c++) o[c] += sky[k][c]; return [o[0], o[1], o[3], o[4], o[5]].map(v => v / (o[2] || 1)); }), light = r => { const u = clamp(r / R * bins - .5, 0, bins - 1.001), i = u | 0, f = u - i; return full[i].map((v, c) => v * (1 - f) + full[i + 1][c] * f); };
  const out = [], turn = (mat, prof, {move, back = 0, n = 160, dim = 1, part = 'cone', open = 0, fold = null}) => {
    const g = new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), n).rotateX(PI / 2); g.deleteAttribute('uv'); const P = g.attributes.position, c = P.count, S = new Uint8Array(c * 4), G = new Uint8Array(c * 4), W = new Float32Array(c * 2);
    for (let i = 0; i < c; i++) { const x = P.getX(i), y = P.getY(i), r = hypot(x, y), [az, ar, ...glow] = light(r), k = r > .004 ? 1 / r : 0, z = back ? -.34 : az * dim, a = back ? .12 : ar * dim; const f = fold ? fold(r) : 1, Q = g.attributes.normal; for (const [j, v] of (open ? [Q.getX(i) * open * f, Q.getY(i) * open * f, Q.getZ(i) * open * f] : [x * k * a * f, y * k * a * f, z * f]).entries()) S[i * 4 + j] = round(255 * clamp(v * .5 + .5)); glow.forEach((v, j) => { G[i * 4 + j] = round(255 * clamp(back ? v * .3 : v * dim)); }); const e = .004; W[i * 2] = move(r); W[i * 2 + 1] = (move(r + e) - move(r - e)) / (2 * e); }
    g.setAttribute('aSky', new THREE.BufferAttribute(S, 4, true)); g.setAttribute('aGlow', new THREE.BufferAttribute(G, 4, true)); g.setAttribute('aMove', new THREE.BufferAttribute(W, 2)); g.computeBoundingSphere(); out.push({mat, g, part});
  };
  const all = () => 1, edge = r => 1 - step(.650, .752, r), web = r => 1 - step(.225, .455, r);
  await breath();
  // rubber: a flange under the ring, half a roll, and a lip glued onto the cone
  turn('edge', [[.790, .034], [.788, .042], [.768, .0425], ...span(28, u => [.702 + .058 * cos(u * PI), .040 + .056 * sin(u * PI) ** .92]), [.640, .0375], [.626, cone(.626) + .0065], [.619, cone(.619) + .0045], [.617, cone(.617) - .002]], {move: edge, n: 192});
  turn('edge', [...span(20, u => [.648 + .108 * u, .034 + .050 * sin(u * PI)]), [.818, .033]], {move: edge, back: 1, n: 96});
  await breath();
  // the woven cone, front and back
  turn('cloth', span(44, u => { const r = .628 - (.628 - .205) * u; return [r, cone(r)]; }), {move: all, n: 192});
  turn('cloth', span(24, u => { const r = .205 + (.646 - .205) * u; return [r, cone(r) - .010]; }), {move: all, back: 1, n: 96});
  await breath();
  // dust cap: a rim glued to the cone, and a low dome
  const zc = cone(NECK + .012), dome = u => { const a = (1 - u) * 1.02, q = NECK / sin(1.02); return [q * sin(a), zc + .008 + q * (cos(a) - cos(1.02)) * .80]; };
  turn('trim', [[NECK + .019, cone(NECK + .019) - .002], [NECK + .017, cone(NECK + .017) + .006], [NECK + .010, zc + .0125], [NECK + .002, zc + .0125], [NECK - .002, zc + .006]], {move: all, n: 160});
  turn('cap', span(26, dome), {move: all, n: 160});
  await breath();
  // behind: the tube with the coil, and the spider, a disc pressed into waves
  turn('tube', [[.206, -.246], [.206, -.262], [.2085, -.268], [.2085, -.345], ...span(56, u => [.2095 + .0035 * abs(sin(u * PI * 14)), -.346 - .069 * u])].reverse(), {move: all, back: 1, n: 128, open: .22});      // plain where it is glued to the cone, wound with wire below
  const wave = r => -.318 + .024 * sin((r - .214) / .236 * PI * 9) * step(.214, .236, r) * step(.458, .436, r); turn('spider', span(110, u => { const r = .468 - .262 * u; return [r, wave(r)]; }), {move: web, n: 120, dim: .5, open: .3, fold: r => .35 + 1.1 * clamp((wave(r) + .342) / .048)}); turn('spider', span(110, u => { const r = .206 + .262 * u; return [r, wave(r) - .003]; }), {move: web, back: 1, n: 120, open: .3, fold: r => .35 + 1.1 * clamp((-.294 - wave(r)) / .048)});      // the valleys lie in shadow
  await breath();
  // what holds them: the ring the spider is glued to, and the basket. Both stand still
  for (const p of [[[.456, -.306], [.540, -.306], [.546, -.312], [.546, -.332], [.540, -.338], [.456, -.338], [.456, -.306]]]) turn('dark', p.reverse(), {move: () => 0, back: 1, n: 128, part: 'axiom'});
  await breath();
  // the pole in the middle of the magnet, that the coil moves around; its top stays below the lowest place of the cap
  turn('alu2', [[.186, -.470], [.186, -.400], [.183, -.393], [.176, -.390], [.080, -.390], [0, -.390]], {move: () => 0, back: 1, n: 96, part: 'axiom', open: .7});
  await breath();
  // a finer skin for the magnet: its baked picture was too coarse for such smooth metal
  for (const [m, p] of [['alu2', [[.400, -.4545], [.4185, -.4555], [.4185, -.4855], [.4165, -.4885], [.403, -.4985], [.370, -.4985]]], ['dark', [[.380, -.4945], [.440, -.4965], [.451, -.503], [.4535, -.512], [.4535, -.618], [.451, -.627], [.440, -.6325], [.380, -.6345]]], ['alu2', [[.380, -.6300], [.400, -.6315], [.410, -.638], [.4135, -.646], [.4135, -.680], [.411, -.687], [.402, -.6925], [.395, -.6935], [.385, -.6935], [.200, -.6935], [0, -.6935]]]]) turn(m, p.reverse(), {move: () => 0, back: 1, n: 160, part: 'axiom', open: .8});
  out.push({mat: 'dark', g: basket(), part: 'axiom'});
  return out;
}
