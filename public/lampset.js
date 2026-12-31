// The nineteen lamps of the Unifestival part: a black turned ring, a reflector of flat mirrors, a yellow LED chip, and a shallow lens in front. What the lens shows is worked out in glass() in materials.js.
import * as THREE from './lib/three.module.min.js';

const {PI, cos, sin, hypot} = Math, TAU = 2 * PI, SIDES = 24, RINGS = 5;
/** The reflector is a paraboloid: r² = BOWL.k (z + BOWL.c). chip: how deep the chip lies, and how large what shines on it is. The shader of the lens uses the same numbers. */
export const BOWL = {k: .1246, c: .0442, top: .046, chip: -.030, light: .026};
const bowl = r => r * r / BOWL.k - BOWL.c;

/** Builds one shape for all lamps out of the shape of one: points [x, y, z], normals, and how far each point is open to the room (0 to 1). */
function repeat(bulbs, {pos, nor, open, index}) {
  const n = pos.length / 3, all = n * bulbs.length, P = new Float32Array(all * 3), N = new Float32Array(all * 3), S = new Uint8Array(all * 4), G = new Uint8Array(all * 4), I = new Uint32Array(index.length * bulbs.length);
  bulbs.forEach(([x, y], b) => {
    for (let i = 0; i < n; i++) { const o = (b * n + i) * 3; P.set([pos[i * 3] + x, pos[i * 3 + 1] + y, pos[i * 3 + 2]], o); N.set(nor.slice(i * 3, i * 3 + 3), o); S.set([128, 128, 128 + 127 * open[i], 255], (b * n + i) * 4); }
    for (let i = 0; i < index.length; i++) I[b * index.length + i] = index[i] + b * n;
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aSky', new THREE.BufferAttribute(S, 4, true)); g.setAttribute('aGlow', new THREE.BufferAttribute(G, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}
/** A shape turned around the middle of a lamp. prof: [radius, height] from the middle outwards. */
function turned(prof, sides, open) {
  const g = new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), sides).rotateX(PI / 2), P = g.attributes.position; g.computeVertexNormals();
  const N = g.attributes.normal, flip = N.getZ(1) < 0 ? -1 : 1, index = Array.from(g.index.array); if (flip < 0) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
  return {pos: Array.from(P.array), nor: Array.from(N.array, v => v * flip), open: Array.from({length: P.count}, (_, i) => open(hypot(P.getX(i), P.getY(i)), P.getZ(i))), index};
}
/** Flat mirrors side by side: every one has points of its own, so that its edges stay sharp. */
function mirrors() {
  const from = .042, to = .106, pos = [], nor = [], open = [], index = [];
  for (let j = 0; j < RINGS; j++) for (let i = 0; i < SIDES; i++) {
    const r = k => from + (to - from) * k / RINGS, at = (a, k) => [r(k) * cos(a * TAU / SIDES), r(k) * sin(a * TAU / SIDES), bowl(r(k))], q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], base = pos.length / 3, m = (i + .5) * TAU / SIDES, w = r(j + .5);
    const n = new THREE.Vector3(-2 * w * cos(m), -2 * w * sin(m), BOWL.k).normalize(); for (const p of q) { pos.push(...p); nor.push(n.x, n.y, n.z); open.push(.45 + .45 * (p[2] + .03) / .076); } index.push(base, base + 2, base + 1, base, base + 3, base + 2);
  }
  return {pos, nor, open, index};
}

/** What buildLamps gives back, in its order: material and kind. */
export const LAMP = [['tin', 'small'], ['tin', 'small'], ['lamp', 'small'], ['bezel', 'small'], ['lens', 'clear']];
/** tin: the old shape with all lamps in it. What does not belong to a lamp is kept. Answers [{mat, kind, g}]. */
export function buildLamps(tin, bulbs) {
  const P = tin.attributes.position, near = i => bulbs.some(([x, y]) => hypot(P.getX(i) - x, P.getY(i) - y) < .134) && P.getZ(i) > -.04, rest = [], I = tin.index.array; for (let i = 0; i < I.length; i += 3) if (!(near(I[i]) && near(I[i + 1]) && near(I[i + 2]))) rest.push(I[i], I[i + 1], I[i + 2]);
  tin.setIndex(rest); const out = rest.length ? [{mat: 'tin', kind: 'small', g: tin}] : [];
  out.push({mat: 'tin', kind: 'small', g: repeat(bulbs, mirrors())});
  out.push({mat: 'lamp', kind: 'small', g: repeat(bulbs, turned([[0, BOWL.chip], [.02, BOWL.chip], [.0435, BOWL.chip]], 32, () => .5))});
  out.push({mat: 'bezel', kind: 'small', g: repeat(bulbs, turned([[.1036, .0425], [.1052, .0446], [.1064, .0452], [.1085, .056], [.1105, .0615], [.1135, .0635], [.1225, .0635], [.1265, .0612], [.1295, .056], [.1310, .046], [.1312, .036]], 56, r => r < .109 ? .7 : 1))});
  out.push({mat: 'lens', kind: 'clear', g: repeat(bulbs, turned([[0, .0600], [.02, .0598], [.045, .0588], [.070, .0568], [.090, .0535], [.101, .0498], [.1068, .0455], [.1070, .040]], 56, () => 1))});
  return out;
}
