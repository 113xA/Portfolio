// Everything on the device and in the room that answers to a finger, apart from the dial, the button and the show piece of each part (hands.js).
// An item is a ball or a box in the space of a part. Under the pointer it stirs a little, pressed it does something. Axes of a part: x is up, y to the side (-1 is the side the camera sees), z to the front.
import * as THREE from './lib/three.module.min.js';
const {PI, sin, cos, exp, abs, min, max, random, hypot} = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const CORNER = .748;      // the four service screws of the front

/** The rods can swing like strings: a bend in the middle, worked out in the shader. */
export function stringed(material, bend) {
  const was = material.onBeforeCompile, key = material.customProgramCacheKey; material.customProgramCacheKey = () => 'string' + key();
  material.onBeforeCompile = s => { was(s); s.uniforms.uBend = bend; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uBend[4]; varying float vHot;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 b = uBend[gl_InstanceID]; float s = sin(3.14159*clamp(-position.z,0.,1.)); transformed.xy += b.xy*s; vHot = b.z; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHot;').replace('#include <opaque_fragment>', 'outgoingLight *= 1.+vHot*1.6; outgoingLight += vec3(1.,.80,.56)*vHot*.05;\n#include <opaque_fragment>'); };
  return material;
}

export function createTouch({node, DEV, scene, metal, hands, details, wires, fixed, air, screen, bend, floorZ, calm, say, Z, rodAt, api}) {
  const inv = new THREE.Matrix4(), local = new THREE.Ray(), box = new THREE.Box3(), ball = new THREE.Sphere(), at = V(), w1 = V(), w2 = V(), q1 = new THREE.Quaternion();

  // ---- the service screws: they turn out of their thread, fall to the floor and lie there until they are put back
  const lathe = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 28).rotateX(PI / 2), headG = lathe([[0, .020], [.030, .020], [.044, .016], [.052, .008], [.052, 0], [.022, 0], [.022, -.13], [.017, -.15], [0, -.15]]), slotG = new THREE.BoxGeometry(.070, .013, .006), holeG = lathe([[.040, .001], [0, .001]]), ringG = lathe([[.058, 0], [.058, .004], [.052, .005], [.052, 0]]), steel = metal('steel'), ink = metal('chip');
  const screws = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y], i) => {
    const g = new THREE.Group(), head = new THREE.Mesh(headG, steel), a = new THREE.Mesh(slotG, ink), b = new THREE.Mesh(slotG, ink), home = V(x * CORNER, y * CORNER, .1225); a.position.z = b.position.z = .0185; b.rotation.z = PI / 2; g.add(head, a, b); g.position.copy(home); g.rotation.z = .3 + i * 1.1; g.rotation.order = 'ZYX';
    const hole = new THREE.Mesh(holeG, ink), ring = new THREE.Mesh(ringG, steel); hole.position.copy(home); hole.position.z -= .0005; ring.position.copy(home); node.front.add(g, hole, ring); return {g, home, a0: g.rotation.z, lift: 0, turn: 0, to: 0, hot: 0, stage: 'in', p: V(), v: V(), spin: V(), k: 0};
  });
  const count = () => screws.filter(s => s.to).length; let told = false;
  function driven(s, dt) {      // one moment of one screw. Answers whether it moved
    const want = s.to ? 1 : 0;
    if (s.stage === 'in') {
      const hot = s.hot && !s.to ? 1 : 0; if (!(s.to && s.turn === 1) && s.turn === want && abs(s.lift - hot) < .004) { if (s.lift !== hot) { s.lift = hot; set(s); return true; } return false; }
      s.lift = calm ? hot : s.lift + (hot - s.lift) * (1 - exp(-12 * dt)); s.turn = calm ? want : max(0, min(1, s.turn + (want ? 1 : -1) * dt / .62)); set(s);
      if (s.turn === 1 && s.to) { s.g.getWorldPosition(s.p); s.g.getWorldQuaternion(q1); scene.attach(s.g); s.v.set(0, 0, 1).applyQuaternion(q1).multiplyScalar(1.7 + random()); s.v.z += 1.4; s.spin.set(random() - .5, random() - .5, random() - .5).multiplyScalar(18); s.stage = 'air'; if (calm) { s.p.z = floorZ + .05; s.stage = 'floor'; s.g.position.copy(s.p); s.g.rotation.set(PI / 2, 0, random() * 6); } if (count() === 4 && !told) { told = true; say('service', null); } }
      return true;
    }
    if (s.stage === 'air') {
      s.v.z -= 22 * dt; s.p.addScaledVector(s.v, dt); q1.setFromAxisAngle(w1.copy(s.spin).normalize(), s.spin.length() * dt); s.g.quaternion.premultiply(q1);
      if (s.p.z < floorZ + .052) { s.p.z = floorZ + .052; if (abs(s.v.z) > .7) { say('screwdrop', null); s.v.z *= -.34; s.v.x *= .6; s.v.y *= .6; s.spin.multiplyScalar(.6); } else { s.stage = 'floor'; w1.set(1, 0, 0).applyQuaternion(s.g.quaternion); s.g.rotation.set(PI / 2 - .32, 0, Math.atan2(w1.y, w1.x), 'ZYX'); } } s.g.position.copy(s.p); if (!s.to) back(s); return true;
    }
    if (s.stage === 'floor') { if (!s.to) { back(s); return true; } return false; }
    s.k = calm ? 1 : min(1, s.k + dt / .55); const e = s.k * s.k * (3 - 2 * s.k); w1.set(0, 0, .20).add(s.home); s.g.position.lerpVectors(s.p, w1, e); s.g.position.z += sin(PI * e) * .5; s.g.quaternion.slerpQuaternions(s.q, q1.identity(), e); if (s.k >= 1) { s.stage = 'in'; s.turn = 1; s.lift = 0; set(s); } return true;      // it flies back in front of its hole
  }
  const set = s => { const u = s.turn, e = u * u * (3 - 2 * u); s.g.position.set(s.home.x, s.home.y, s.home.z + e * .155 + s.lift * .016 * (1 - u)); s.g.rotation.set(0, 0, s.a0 + e * 7 * PI + s.lift * .5); };
  const back = s => { node.front.attach(s.g); s.p.copy(s.g.position); s.q = s.g.quaternion.clone(); s.k = 0; s.stage = 'fly'; };

  // ---- the rods as strings
  const strings = [0, 1, 2, 3].map(() => ({a: 0, t: 0, hot: 0, to: 0, x: 0, y: 0}));
  const rod = (ray, i, near) => { const [x, y, z0, z1] = rodAt(i), D = ray.distanceSqToSegment(w1.set(x, y, z0), w2.set(x, y, z1), null, at); return D < near * near ? {d: ray.origin.distanceTo(at), at: at.clone()} : null; };

  // ---- the items. when: whether it can be reached now. n: the way it faces
  const F = 'front', S = 'shell', side = [0, -1, 0], rear = [0, 0, -1], items = [
    ...screws.map((s, i) => ({id: 'screw' + i, on: F, ball: [s.home.x, s.home.y, .13, .062], n: [0, 0, 1], kind: 'screw', hover: v => { s.hot = v; }, press: () => { if (s.to) { s.to = 0; told = false; } else s.to = 1; }})),
    {id: 'mic', on: F, ball: [.862, .569, .125, .088], n: [0, 0, 1], kind: 'led', press: () => { if (details.power) screen.show('meter'); }},
    {id: 'lamps', on: F, box: [-.92, -.05, .10, -.81, .30, .14], n: [0, 0, 1], kind: 'led', press: () => details.chase('front')},
    {id: 'display', on: F, ball: [0, 0, .056, .56], flat: .056, n: [0, 0, 1], kind: 'glass', press: h => { if (!details.power) return; const c = cell(h.at); if (screen.mode) screen.tap(...c); else { say('ripple', h.at); screen.tap(...c); } }},
    {id: 'plug0', on: S, box: [-.01, -1.36, -.39, .13, -1.02, -.25], hover: v => details.hover(v ? 0 : -1), press: () => pull(0)},
    {id: 'plug1', on: S, box: [-.01, -1.36, -.57, .13, -1.02, -.43], hover: v => details.hover(v ? 1 : -1), press: () => pull(1)},
    {id: 'plug2', on: S, ball: [-.60, .30, -2.16, .20], hover: v => details.hover(v ? 2 : -1), press: () => pull(2)},
    {id: 'switch', on: S, box: details.rear.switch, n: rear, press: () => say('mains', details.rocker())},
    {id: 'fan', on: S, box: details.rear.fan, n: rear, kind: 'fan', press: () => { details.blow(); if (!calm) for (const [x, y] of [[.32, -.52], [.10, -.32]]) air.puff(node.shell.localToWorld(w1.set(x, y, -2.05)).clone(), way('shell', .1, 0, -1.3).clone(), {r: .12, to: .9, a: .42, life: 1.5}); }},
    {id: 'slots2', on: S, box: details.rear.slots, n: rear, kind: 'vent', press: () => vent([[-.3, -.55, -2.04, 0, 0, -1], [-.3, -.30, -2.04, 0, 0, -1]])},
    ...['xlr', 'post', 'port'].flatMap(k => details.rear[k].map((box, i) => ({id: k + i, on: S, box, n: rear, kind: k, press: () => details.chase('back')}))), ...['usb', 'fuse'].map(k => ({id: k, on: S, box: details.rear[k], n: rear, kind: k === 'usb' ? 'port' : 'fuse', press: () => details.chase('back')})),
    {id: 'panel', on: S, box: [.28, -1.06, -.74, .40, -1.0, -.30], n: side, kind: 'led', press: () => details.chase('shell')},
    {id: 'plate', on: S, box: [.50, -1.03, -.62, .74, -1.0, -.25], n: side, kind: 'scan', press: () => details.scan()},
    {id: 'loud', on: S, box: [-.56, -1.12, -.50, -.28, -1.0, -.22], n: side, kind: 'sticker', hover: v => details.peelTo(v), press: () => details.peel(1)},
    {id: 'tape', on: S, box: [-.46, -1.03, -.97, -.34, -1.0, -.59], n: side, kind: 'sticker', press: () => details.flick()},
    {id: 'slots', on: S, box: [-.62, -1.03, -1.80, .62, -1.0, -1.0], n: side, kind: 'vent', press: () => vent([[.3, -1.05, -1.2, 0, -1, 0], [-.1, -1.05, -1.5, 0, -1, 0], [.1, -1.05, -1.7, 0, -1, 0]])},
    {id: 'top', on: S, box: [.99, -.62, -1.75, 1.05, .62, -.30], n: [1, 0, 0], kind: 'vent', press: () => vent([[1.05, -.3, -.6, 1, 0, 0], [1.05, .2, -1.0, 1, 0, 0], [1.05, -.1, -1.4, 1, 0, 0]])},
    ...[['code', [.35, -.95, .0, .64, -.86, .08]], ['code', [-.66, .84, .0, -.51, .93, .08]], ['study', [.17, -.97, .06, .35, -.88, .13]], ['axiom', [-.45, -.95, -.02, -.27, -.85, .05]], ['fest', [.81, .19, -.02, .92, .45, .05]], ['past', [.84, .21, .06, .94, .39, .13]]].map(([p, b], i) => ({id: 'led' + i, on: p, box: b, n: [0, 0, 1], kind: 'led', when: () => hands.focus === p, press: () => details.chase(p)})),
    ...[[.30, .73], [.30, .58], [-.37, -.54], [-.37, -.70]].map(([x, y], i) => ({id: 'cap' + i, on: 'code', ball: [x, y, .07, .075], n: [0, 0, 1], kind: 'relay', when: () => hands.focus === 'code', press: () => { hands.press({p: 'code', x, y}); air.spark(node.code.localToWorld(w1.set(x, y, .14)), way('code', .25, 0, 1.6), 9, .7); }})),
    {id: 'hub', on: 'study', ball: [0, 0, .12, .16], n: [0, 0, 1], kind: 'pop', when: () => hands.focus === 'study' && !calm, press: () => hands.perform()},
  ];
  const cell = p => [11 - p.y / .042, 13 - p.x / .036], way = (p, x, y, z) => w2.set(x, y, z).transformDirection(node[p].matrixWorld).multiplyScalar(hypot(x, y, z));
  let fan = 0, wait = [0, 0, 0],      // what was unplugged goes back in by itself after a while
     rock = {x: 0, v: 0}, over = null; const axis = V(0, 1, 0);
  const vent = list => { fan = 1; if (!calm) for (const [x, y, z, a, b, c] of list) air.puff(node.shell.localToWorld(w1.set(x, y, z)).clone(), way('shell', a * .9, b * .9, c * .9).clone(), {r: .11, to: .85, a: .55, life: 1.5}); };
  function pull(i, out = !details.plugs[i].to) { details.unplug(i, out); clearTimeout(wait[i]); wait[i] = out ? setTimeout(() => pull(i, false), 13000) : 0; say(out ? 'plugout' : 'plugin', i); if (out && i === 2 && !calm) air.spark(node.shell.localToWorld(w1.set(-.60, .30, -2.04)), way('shell', 0, .2, -1.4), 8, .8); }

  const hitItem = (it, ray, pad) => {
    if (it.when && !it.when()) return null; local.copy(ray).applyMatrix4(inv.copy((it.on === 'wall' ? fixed.group : node[it.on]).matrixWorld).invert()); if (it.n && local.direction.dot(w1.set(...it.n)) > -.05) return null; let p;
    if (it.flat !== undefined) { const s = (it.flat - local.origin.z) / local.direction.z; if (s < 0) return null; p = local.at(s, at); if (hypot(p.x, p.y) > it.ball[3]) return null; }
    else if (it.ball) p = local.intersectSphere(ball.set(w1.set(it.ball[0], it.ball[1], it.ball[2]), it.ball[3] * pad), at); else { const [a, b, c, d, e, f] = it.box, m = (pad - 1) * .035; box.min.set(a - m, b - m, c - m); box.max.set(d + m, e + m, f + m); p = local.intersectBox(box, at); }
    if (!p) return null; const own = p.clone(); return {it, at: own, d: own.clone().applyMatrix4((it.on === 'wall' ? fixed.group : node[it.on]).matrixWorld).distanceTo(ray.origin)};
  };
  const wall = fixed.items.map(it => ({...it, on: 'wall'}));
  return {
    items: [...items, ...wall], place: it => (it.on === 'wall' ? fixed.group : node[it.on]).localToWorld(it.ball ? V(it.ball[0], it.ball[1], it.ball[2]) : V((it.box[0] + it.box[3]) / 2, (it.box[1] + it.box[4]) / 2, (it.box[2] + it.box[5]) / 2)), screws, count, get fan() { return fan; }, rock, axis, pull, cell, get over() { return over; },
    /** What is under the pointer. block: how far away the first part is that the line of sight meets, and which one. open: how far the device is open. */
    pick(ray, {touch, block, open}) {
      const pad = touch ? 1.7 : 1; let best = null; const take = (h, slack = .10) => { if (h && (!block || h.d < block.d + slack || block.p === h.it.on) && (!best || h.d < best.d)) best = h; };
      for (const it of items) take(hitItem(it, ray, it.id === 'display' ? 1 : pad), it.on === 'shell' ? .4 : .1);
      if (open > .3) { const dev = local.copy(ray).applyMatrix4(inv.copy(DEV.matrixWorld).invert()).clone(); for (let i = 0; i < 4; i++) { const h = rod(dev, i, .034 + .03 * pad); if (h) take({it: {id: 'rod' + i, kind: 'rod', rod: i, press: () => pluck(i, h.at)}, ...h}, .02); } const w = wires.pick(dev, touch ? 2 : 1); if (w) take({it: {id: 'wire' + w.k, kind: 'wire', wire: w.k, press: () => wires.kick(w.k, 5)}, ...w}, .02); }
      { const r = details.rope(ray, touch ? 2.4 : 1), near = r && items.find(it => it.id === 'plug' + r.i); if (r && r.at < .09) take({it: near, d: r.d, at: ray.at(r.d, V())}, .4); else if (r) take({it: {id: 'rope' + r.i, kind: r.i === 2 || details.plugs[r.i].to ? '' : 'wire', rope: r.i, press: () => { if (r.i === 2 || details.plugs[r.i].to) pull(r.i); else details.wave(r.i, 0); }, hover: v => details.hover(v ? r.i : -1)}, d: r.d, at: ray.at(r.d, V())}, .02); }
      if (!best && !block && fixed.group.visible) for (const it of wall) take(hitItem(it, ray, touch ? 1.6 : 1.15)); return best;
    },
    /** The pointer has moved to another thing, or to none. */
    hover(h) {
      const it = h?.it || null; if (it?.id === over?.id) return false; over?.hover?.(0); if (over?.rod !== undefined) strings[over.rod].to = 0; if (over?.wire !== undefined) wires.lean(-1); over = it; if (!it) return true;
      it.hover?.(1); if (it.rod !== undefined) strings[it.rod].to = 1; if (it.wire !== undefined) wires.lean(it.wire); return true;
    },
    press(h) { const r = h.it.press(h); if (h.it.kind) say(h.it.kind, h.it.kind === 'lamp' || h.it.kind === 'relay' ? r : null); },
    /** A knock on the casing: it rocks away from the finger. */
    knock(p, dir) { if (calm) return; axis.copy(p).sub(DEV.parent.position).cross(dir); if (axis.lengthSq() < 1e-4) axis.set(0, 1, 0); axis.normalize(); rock.v += .62; details.shake(.45); },
    screwsBack() { told = false; for (const s of screws) s.to = 0; },
    /** One moment further. Answers whether something has moved. */
    tick(dt) {
      let on = false; for (const s of screws) if (driven(s, dt)) on = true;
      strings.forEach((s, i) => { const h = calm ? s.to : s.hot + (s.to - s.hot) * (1 - exp(-12 * dt)); if (abs(h - s.hot) > 1e-3) { s.hot = h; on = true; } else s.hot = s.to; if (s.a > .0008) { s.t += dt; s.a *= exp(-dt * 2.6); on = true; } else s.a = 0; const k = s.a * sin(s.t * 58); bend.value[i].set(s.x * k, s.y * k, s.hot + s.a * 5, 0); });
      if (rock.x || rock.v) { for (let n = 4, h = dt / 4; n--;) { rock.v += (-rock.x * 190 - rock.v * 6.5) * h; rock.x += rock.v * h; } if (abs(rock.x) < 2e-4 && abs(rock.v) < 3e-3) rock.x = rock.v = 0; on = true; }
      if (fan) { fan = max(0, fan - dt / 3); on = true; }
      return on;
    },
    get waiting() { return wait.some(Boolean); },
  };
  function pluck(i, p) { const s = strings[i]; if (calm) return; const a = random() * PI; s.x = cos(a); s.y = sin(a); s.a = .055; s.t = 0; }
}
