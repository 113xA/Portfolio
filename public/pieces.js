// A part of the device taken to pieces, for the page of its chapter. The pieces stand at places in the page (site.js says where) and move with the scroll.
import * as THREE from './lib/three.module.min.js';
import {make, glass} from './materials.js?v=7a77c9362d';
const {PI, sin, cos, min, max, abs, hypot} = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, t) => a + (b - a) * t;

// One kit for every part. of: which piece a triangle belongs to, from the mesh it is in and its middle. apart: how far each piece goes along the axis when the whole part is taken apart.
// sets: what can stand at a place in the page. Every piece has an offset along the axis there. roll, sway: how far the set turns on its way up the screen; tip: how much it leans; whole: opens and closes with the scroll.
const KIT = {
  code: {
    from: ['code'], of: (p, m, x, y, z, big) => m === 'pcb' ? 'board' : big && (m === 'alu2' || m === 'chip') || m === 'ink' ? (m === 'chip' ? abs(x) < .3 && abs(y) < .3 ? 'cpu' : 'plug' : 'lid') : m === 'print' ? 'print' : m === 'chip' ? 'memory' : m === 'alu2' || m === 'dark' ? 'power' : m === 'gold' ? 'ports' : m === 'led' ? 'ports' : m === 'ceram' ? 'dust' : abs(x) < .36 && abs(y) < .36 ? 'legs' : 'pins',
    apart: {lid: 1.5, print: 1.5, cpu: 1.12, memory: .82, pins: .82, legs: .5, power: .62, plug: .62, dust: .3, ports: .14, board: -.2},
    sets: {whole: 0, core: {lid: .3, print: .3, cpu: 0}, chips: {memory: .3, pins: .3, power: .52, dust: .14, board: 0}, mask: {mask: 0}},
  },
  study: {
    from: ['study', 'wheel'], of: (p, m) => p === 'study' ? m === 'steel' ? 'bolts' : 'ring' : {titan: 'wheel', ink: 'wheel', steel: 'hub', flex: 'flex', copper: 'coils'}[m],
    apart: {hub: 1.15, coils: .55, flex: .55, wheel: .55, bolts: .5, ring: -.45}, spin: ['wheel', 'hub', 'coils', 'flex'],
    sets: {whole: 0, drive: {wheel: 0, flex: 0, coils: 0, hub: .12}, winding: {coils: 0, flex: .10, hub: .30}, between: {ring: -.3, bolts: -.1, wheel: .3, flex: .3, coils: .3, hub: .55}},
  },
  axiom: {
    from: ['axiom', 'cone'], of: (p, m, x, y, z) => p === 'cone' ? {edge: 'edge', cloth: 'cone', cap: 'dome', trim: 'dome', tube: 'coil', spider: 'spider'}[m] : {dark: z < -.46 ? 'magnet' : 'frame', alu2: z < 0 ? 'magnet' : 'ring', copper: 'coil', steel: 'screws', ink: 'screws', tin: 'frame'}[m],
    apart: {screws: 2.05, ring: 1.6, edge: 1.12, dome: .92, cone: .52, frame: -.18, spider: -.40, coil: -.62, magnet: -1.12}, glued: {cone: 'edge', dome: 'edge'},      // they stay on the rubber until the part is well open: a small distance looks like a crack
    sets: {whole: 0, driver: {edge: 0, cone: 0, dome: 0}},
  },
  fest: {
    from: ['fest'], of: (p, m, x, y, z) => { const one = hypot(x, y) < .125; return m === 'alu' ? 'fins' : m === 'dark' || (m === 'tin' && hypot(x, y) > .80) ? 'panel' : {tin: 'cups', bezel: 'cups', lamp: 'bulbs', lens: 'lenses'}[m] + (one ? '1' : ''); },
    apart: {lenses: 1.5, lenses1: 1.5, bulbs: .98, bulbs1: .98, cups: .58, cups1: .58, panel: 0, fins: -.55},
    sets: {whole: 0, lamps: {lenses: .3, lenses1: .3, bulbs: 0, bulbs1: 0, cups: 0, cups1: 0}, one: {lenses1: .36, bulbs1: .20, cups1: 0}, back: {cups: 1.02, cups1: 1.02, panel: .56, fins: 0}},
  },
  past: {
    from: ['past', 'module0', 'module1', 'module2'], of: p => p === 'past' ? 'frame' : p, apart: {module0: .55, module1: .95, module2: 1.35, frame: -.4},
    sets: {whole: 0, first: {module0: 0}, second: {module1: 0}, third: {module2: 0}},
  },
};
const TURN = {axiom: 1.5}, ASIDE = {one: .62, back: .72};      // aside: a set that says more from the side than from the front

/** How far a piece lies from its place when the part is open by k. */
function off(kit, n, k) { const own = kit.apart[n] || 0, on = kit.glued?.[n]; if (!on) return own * k; const u = Math.min(1, Math.max(0, (Math.abs(k) - .08) / .24)); return (kit.apart[on] + (own - kit.apart[on]) * u * u * (3 - 2 * u)) * k; }
export function createPieces(scene, meshes, {bake, extras = []}) {
  const free = {value: 1}, bits = {}, shown = {}, mats = [], spare = {}, work = {};
  // the triangles of one mesh, given out to the pieces
  function split(g, name) {
    const P = g.attributes.position, I = g.index.array, bin = new Map(); for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], n = name((P.getX(a) + P.getX(b) + P.getX(c)) / 3, (P.getY(a) + P.getY(b) + P.getY(c)) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3); let l = bin.get(n); if (!l) bin.set(n, l = []); l.push(a, b, c); }
    return [...bin].map(([n, l]) => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(new THREE.BufferAttribute(new I.constructor(l), 1)); const b = o.userData.box = new THREE.Box3(); for (const i of l) b.expandByPoint(v1.fromBufferAttribute(P, i)); return [n, o]; });
  }
  const felt = {}, still = {hot: 0, turn: 0, burst: 0};      // what the pointer did to each piece
  const me = {
    mats, any: false, seen: () => Object.values(shown).filter(o => o.visible),
    prepare(key) { while (!me.steps(key).next().done); },      // all that is left of it, now
    steps: key => work[key] ??= me.cut(key),      // one mesh at a time, so that the page can move in between
    *cut(key) {      // done once for a part, long before its chapter is opened
      const kit = KIT[key], own = bits[key] = {}, all = spare[key] = new THREE.Group(), add = (n, g, m) => (own[n] ??= []).push([g, m]);
      for (const m of meshes) if (kit.from.includes(m.part) && m.mat !== 'glow') { const s = {shade: {value: 1}, night: 0, inner: {value: 1}, glow: 0, free}, mat = m.kind === 'clear' ? glass(m.mat === 'lens', s.shade, undefined, free) : make(m.mat, m.kind.toUpperCase(), {...s, bake: bake(m.part), mark: m.part === 'code'}); mats.push(mat); for (const [n, g] of split(m.g, (x, y, z) => kit.of(m.part, m.mat, x, y, z, m.kind === 'big'))) add(n, g, mat); yield; }
      for (const [part, o] of extras) if (kit.from.includes(part)) { o.geometry.computeBoundingBox(); (own[part] ??= []).push([o.geometry, o.material, o.position]); }
      for (const n in own) fill(all, own[n]);
    },
    add(key, name, geometry, material) { geometry.computeBoundingBox(); (bits[key][name] ??= []).push([geometry, material]); if (material.userData.emit !== undefined || material.userData.u) mats.push(material); fill(spare[key], bits[key][name]); },
    /** The bare net of triangles in place of the finished surface. Answers how many triangles are in sight. */
    mesh(on) { let n = 0; for (const g of [...Object.values(spare), ...Object.values(shown)]) g.traverse(o => { if (!o.isMesh) return; for (const m of [o.material].flat()) if ('wireframe' in m) m.wireframe = on; }); for (const g of me.seen()) g.traverse(o => { if (o.isMesh && o.visible) n += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; }); return Math.round(n); },
    spare,      // one of everything of a part, never seen: what the graphics card has to get ready
    /** A pointer on a piece. hot: it rests there. turn: it was dragged round by so much. let: how fast it was let go. burst: it was pressed. */
    feel(id, {hot, turn, let: v, burst}) { const f = felt[id] ??= {hot: 0, hotTo: 0, turn: 0, v: 0, held: false, burst: 0, bv: 0}; if (hot !== undefined) f.hotTo = hot; if (turn !== undefined) { f.held = true; f.turn += turn; f.v = 0; } if (v !== undefined) { f.held = false; f.v = max(-9, min(9, v)); } if (burst) f.bv += burst; },
    /** One moment further. Answers whether a piece has moved. */
    tick(dt, calm) {
      let on = false; for (const id in felt) { const f = felt[id], d = f.hotTo - f.hot; if (d) { f.hot = calm || abs(d) < .004 ? f.hotTo : f.hot + d * (1 - Math.exp(-10 * dt)); on = true; } if (calm) { f.bv = f.v = 0; continue; }
        if (!f.held && (f.turn || f.v)) { for (let n = 4, h = dt / 4; n--;) { f.v += (-f.turn * 5 - f.v * 2.6) * h; f.turn += f.v * h; } if (abs(f.turn) < 2e-3 && abs(f.v) < .01) f.turn = f.v = 0; on = true; }
        if (f.burst || f.bv) { for (let n = 4, h = dt / 4; n--;) { f.bv += (-f.burst * 90 - f.bv * 7) * h; f.burst += f.bv * h; } if (abs(f.burst) < 1e-3 && abs(f.bv) < .02) f.burst = f.bv = 0; on = true; } } return on; },
    // list: [{id, key, set, x, y, w, h, p}], in pixels of the window; p runs from 0 (coming in from below) to 1 (gone at the top)
    place(list, cam, W, H, hands, look, heft = 0, node = {}) {      // heft: the page was pushed, the pieces trail behind and lean
      me.any = false; free.value = 1 - Math.max(0, ...list.map(s => s.home || 0)); for (const id in shown) shown[id].visible = false; if (!list.length) return;
      const inv = cam.projectionMatrixInverse, eye = cam.position, fwd = v1.set(0, 0, -1).transformDirection(cam.matrixWorld), D = 2.7, at = (x, y, o) => { o.set(x / W * 2 - 1, 1 - y / H * 2, .5).applyMatrix4(inv).applyMatrix4(cam.matrixWorld).sub(eye).normalize(); return o.multiplyScalar(D / o.dot(fwd)).add(eye); };
      const unit = at(W / 2, 0, v2).distanceTo(at(W / 2, H, v3)) / H;      // size of a pixel at that distance
      const toCam = v4.copy(fwd).negate(); toCam.z = 0; toCam.normalize(); const X = v5.set(0, 0, 1), Y = v6.copy(toCam).cross(X);      // the axis of a part points at the visitor, its x is up
      basis.makeBasis(X, Y, toCam); q0.setFromRotationMatrix(basis);
      for (const s of list) {
        if (!s.home && (s.y > H + 40 || s.y + s.h < -40) || !s.w) continue; me.prepare(s.key); const o = shown[s.id] || build(s); if (!o) continue;
        const {b, core, size, mid} = o.userData, kit = KIT[s.key], p = s.p, dx = look.x - .5, dy = look.y - .5, whole = s.set === 'whole'; o.visible = me.any = true; let yaw, tip, roll = 0, r, k = 1;
        if (whole) {
          k = s.close ? (1 - ease((p - .10) / .34)) * (1 - (s.home || 0)) : ease((p - .14) / .42); const [lo, hi] = o.userData.reach, long = (hi - lo) * k + .5; yaw = (s.close ? lerp(-1.15, -.42, 1 - k) : lerp(.35, .98, k) + (p - .5) * .5) * (s.flip ? -1 : 1); tip = lerp(.10, .16, k);
          r = max((long * abs(sin(yaw)) + size.y * abs(cos(yaw))) / s.w, (size.x + .06 + .5 * k) / s.h) / 2; core.position.z = -(lo + hi) / 2 * k;
        } else { const f = s.flip ? -1 : 1, turn = TURN[s.key] || 0; yaw = f * (.92 - p * 1.7 + (ASIDE[s.set] || 0)); tip = s.set === 'core' ? .46 - p * .16 : .30 - p * .5; roll = f * p * turn; r = max((size.y * .82 + size.z * .62) / s.w, (size.x + size.z * .3) / s.h) / 2 * 1.04; core.position.set(-mid.x, -mid.y, -mid.z); }
        const f = felt[s.id] || still, many = Object.keys(b).length > 1; yaw += f.turn;      // under the pointer it leans forward, pressed it springs apart
        for (const n in b) { const g = b[n]; g.position.z = (whole ? off(kit, n, k) : kit.sets[s.set][n]) + (many ? off(kit, n, max(-.12, f.burst) * (whole ? .5 : .8)) : 0); if (kit.spin?.includes(n)) g.rotation.z = hands.wheel.a; if (s.key === 'past' && n !== 'frame' && whole) g.position.z += hands.out[+n[6]] * .3; }
        o.scale.setScalar(unit / (2 * r) * (1 + .035 * f.hot + (many ? .02 : .10) * f.burst)); tip += .06 * f.hot + (many ? 0 : f.burst * .25); at(s.x + s.w / 2, s.y + s.h / 2 + heft * H * .022, o.position); o.quaternion.copy(q0).premultiply(q1.setFromAxisAngle(X, yaw + dx * .3)).premultiply(q1.setFromAxisAngle(Y, tip + dy * .16 + heft * .085)).multiply(q1.setFromAxisAngle(Zax, roll));
        if (s.home && node[s.key]) { node[s.key].matrixWorld.decompose(v2, q1, v3); o.position.lerp(v2, s.home); o.quaternion.slerp(q1, s.home); o.scale.lerp(v3, s.home); }      // home: how far it has flown back to its place in the device
        o.updateMatrixWorld(true);
      }
    }};
  function fill(g, list, box) { for (const [geo, mat, at] of list) { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; if (at) { m.position.copy(at); m.renderOrder = 1; } else if (mat.transparent) m.renderOrder = 2; g.add(m); if (box) { v7.copy(geo.userData.box || geo.boundingBox); if (at) v7.translate(at); box.union(v7); } } }
  function build({id, key, set}) {
    const kit = KIT[key], own = bits[key], want = kit.sets[set] || Object.fromEntries(Object.keys(kit.apart).map(n => [n, 0])), box = new THREE.Box3(), o = new THREE.Group(), core = new THREE.Group(), b = {}; if (set === 'mask' && !own.mask) return null;
    for (const n in want) { if (!own[n]) continue; const g = b[n] = new THREE.Group(), one = new THREE.Box3(); fill(g, own[n], one); one.translate(v1.set(0, 0, want[n])); box.union(one); core.add(g); }
    const far = Object.keys(b).map(n => kit.apart[n] || 0); o.add(core); o.userData = {b, core, size: box.getSize(new THREE.Vector3()), mid: box.getCenter(new THREE.Vector3()), reach: [min(...far), max(...far)]}; scene.add(o); return shown[id] = o;
  }
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), v6 = new THREE.Vector3(), v7 = new THREE.Box3(), basis = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), Zax = new THREE.Vector3(0, 0, 1);
  return me;
}
