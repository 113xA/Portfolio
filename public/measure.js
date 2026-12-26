// A net of fine lines over a part that is taken to pieces: small crosses on the vertices around the pointer, hairlines between neighbours, and beside each cross its distance to the pointer in millimetres.
// Drawn on its own flat canvas above the 3D picture. Every number comes from the 3D model; the device counts as 400 mm wide.
import * as THREE from './lib/three.module.min.js';
const MM = 200, COUNT = 6, {min, max, abs, hypot, round, floor, PI} = Math, calm = matchMedia('(prefers-reduced-motion: reduce)');      // MM: millimetres in one unit of the model; COUNT: crosses at one time
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), spot = V(), way = V(), inv = new THREE.Matrix4(), ray = new THREE.Raycaster(), near = new THREE.Ray(), plane = new THREE.Plane(), one = new THREE.Box3(), flat = new THREE.Vector2();

export function createMeasure(gl, pieces, cam) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.id = 'measure'; cv.setAttribute('aria-hidden', 'true'); gl.after(cv);
  const one_ = {}, at = {x: 0, y: 0, on: false}, nodes = [], links = new Map(); let W = 0, H = 0, asked = 0, last = 0, turn = 0, count = 0, fill = false;      // nodes: the crosses, each held to one vertex of one piece; links: the lines, by the two crosses they join

  /** Vertices of one piece, spread over it as far apart as can be, and its box. */
  function facts(g) {
    if (g.userData.facts) return g.userData.facts; const all = [], box = new THREE.Box3(), seen = new Set();
    for (const m of g.children) { const P = m.geometry.attributes.position, I = m.geometry.index?.array, n = I ? I.length : P.count, step = max(1, floor(n / 4000)); for (let i = 0; i < n; i += step) { a.fromBufferAttribute(P, I ? I[i] : i).add(m.position); const key = `${round(a.x * 200)},${round(a.y * 200)},${round(a.z * 200)}`; if (!seen.has(key)) { seen.add(key); all.push(a.clone()); box.expandByPoint(a); } } }
    const pts = [], left = new Float32Array(all.length).fill(99); let pick = 0; for (let n = 0; n < min(64, all.length); n++) { const p = all[pick]; pts.push(p); let best = 0; for (let i = 0; i < all.length; i++) { left[i] = min(left[i], all[i].distanceToSquared(p)); if (left[i] > left[best]) best = i; } pick = best; }
    return g.userData.facts = {box, pts};
  }
  /** The first surface on a line of sight, over all pieces: first the boxes, then the triangles of the boxes that were met. */
  function meet(sx, sy) {
    ray.setFromCamera(flat.set(sx / W * 2 - 1, 1 - sy / H * 2), cam); let best = null;
    for (const o of pieces.seen()) for (const n in o.userData.b) { const g = o.userData.b[n]; near.copy(ray.ray).applyMatrix4(inv.copy(g.matrixWorld).invert()); if (!near.intersectBox(one.copy(facts(g).box).expandByScalar(.01), a)) continue; const h = ray.intersectObject(g, true)[0]; if (h && (!best || h.distance < best.distance)) best = h; }
    return best;
  }
  const px = (v, g, o) => { b.copy(v).applyMatrix4(g.matrixWorld); o.z = b.distanceTo(cam.position); b.project(cam); o.x = (b.x + 1) / 2 * W; o.y = (1 - b.y) / 2 * H; return o; };
  const open = q => { const h = meet(q.x, q.y); return !h || h.distance > q.z - .02; };      // nothing stands between the eye and this vertex

  /** The vertices of the pieces in sight are picked out while nothing else happens, one piece at a time, so that the first hover has them ready. */
  let idle = 0; const later = window.requestIdleCallback || (f => setTimeout(f, 60)); function prepare() { if (idle) return; for (const o of pieces.seen()) for (const n in o.userData.b) if (!o.userData.b[n].userData.facts) { idle = 1; later(() => { idle = 0; facts(o.userData.b[n]); prepare(); }); return; } }

  /** The one part the net belongs to: the closest to the pointer. The lines never run from one part to another, and the net only moves over when the next part is clearly closer. */
  function nearest(live) {
    let best = null, d = 1e9; for (const o of pieces.seen()) { let l = 1e9; for (const k in o.userData.b) { const g = o.userData.b[k], p = facts(g).pts; for (let i = 0; i < p.length; i += 2) { const q = px(p[i], g, one_); l = min(l, hypot(q.x - at.x, q.y - at.y)); } } if (live[0]?.o === o) l = l * .7 - 20; if (l < d) { d = l; best = o; } } return best;
  }
  /** Keeps the crosses that are still near the pointer and in sight, and fills the free places: never two close together. */
  function choose() {
    fill = false; const R = min(330, max(170, W * .19)); let live = nodes.filter(n => !n.gone); const home = at.on ? nearest(live) : null, check = live[turn++ % max(1, live.length)];
    for (const n of live) if (!at.on || !n.o.visible || n.o !== home || n.y < 84 || hypot(n.x - at.x, n.y - at.y) > R * 2 || n === check && !open(n)) n.gone = true;
    if (!at.on || live.length - live.filter(n => n.gone).length >= COUNT) return; live = live.filter(n => !n.gone);
    const list = []; for (const o of home ? [home] : []) for (const k in o.userData.b) { const g = o.userData.b[k]; for (const v of facts(g).pts) { const q = px(v, g, {}), d = hypot(q.x - at.x, q.y - at.y); if (d < R * 1.8 && q.y > 84 && q.x > 8 && q.x < W - 34) list.push({...q, v, g, o, d}); } }
    list.sort((m, n) => m.d - n.d); let tries = 3;
    for (const [far, many] of [[R, 2], [R * 1.8, 4]]) { if (far > R && live.length >= 4) break; for (const q of list) { if (live.length >= COUNT || q.d > far) break; if (!tries) { fill = true; return; } if (live.some(n => hypot(n.x - q.x, n.y - q.y) < R * .34) || live.filter(n => n.g === q.g).length >= many) continue; tries--; if (!open(q)) continue; const n = {...q, id: ++count, k: 0, gone: false}; nodes.push(n); live.push(n); } }      // too few around: it looks further away, and more of them may sit on one piece
  }
  /** Which crosses are joined: a path from neighbour to neighbour, and one line more that closes a triangle. */
  function join() {
    const live = nodes.filter(n => !n.gone), want = new Set(), key = (m, n) => m.id < n.id ? `${m.id}-${n.id}` : `${n.id}-${m.id}`, tie = (m, n) => { const k = key(m, n); want.add(k); if (!links.has(k)) links.set(k, {from: m, to: n, k: 0}); links.get(k).gone = false; };
    if (live.length > 1) { const left = [...live].sort((m, n) => m.id - n.id), path = [left.shift()]; while (left.length) { const e = path.at(-1); let i = 0; left.forEach((n, j) => { if (hypot(n.x - e.x, n.y - e.y) < hypot(left[i].x - e.x, left[i].y - e.y)) i = j; }); path.push(left.splice(i, 1)[0]); } path.forEach((n, i) => { if (i) tie(path[i - 1], n); }); if (path.length > 2) tie(path[0], path[2]); }
    for (const [k, l] of links) if (!want.has(k)) l.gone = true;
  }

  function draw(t = performance.now()) {
    asked = 0; const dt = min(.05, max(0, t - last) / 1000); last = t; x.clearRect(0, 0, W, H); if (!W) return; if (!pieces.any) { nodes.length = 0; links.clear(); return; }
    for (const n of nodes) px(n.v, n.g, n); choose(); join(); const net = nodes.filter(n => !n.gone).length > 2 || calm.matches;
    const step = (o, up, down) => { o.k = calm.matches ? +!o.gone : min(1, max(0, o.k + (o.gone ? -dt / down : dt / up))); return o.k > 0 || !o.gone; }; for (let i = nodes.length; i--;) if (!step(nodes[i], .30, .22)) nodes.splice(i, 1); for (const [k, l] of links) if (!step(l, .42, .18)) links.delete(k);
    if (!nodes.length) return;
    const h = meet(at.x, at.y); if (h) spot.copy(h.point); else { cam.getWorldDirection(way); plane.setFromNormalAndCoplanarPoint(way, nodes[0].o.position); ray.ray.intersectPlane(plane, spot); }      // where the pointer is in space: on a surface, or beside the part at its depth
    const night = document.documentElement.classList.contains('night'), smooth = k => k * k * (3 - 2 * k); x.strokeStyle = x.fillStyle = '#fff'; x.shadowColor = night ? 'rgba(0,0,0,.55)' : 'rgba(12,18,24,.95)'; x.shadowBlur = night ? 3 : 4;
    x.lineWidth = 1; for (const l of links.values()) { const k = smooth(l.gone ? 1 : l.k), {from: p, to: q} = l; x.globalAlpha = .8 * min(p.a || 0, q.a || 0) * (l.gone ? l.k : 1) * min(1, p.k * 3); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k); x.stroke(); if (!night) x.stroke(); }
    x.font = '600 13px "IBM Plex Mono", Consolas, monospace'; x.lineWidth = 1.75; x.lineJoin = 'round';
    for (const n of nodes) {
      const s = 6 * smooth(n.k), X = round(n.x) + .5, Y = round(n.y) + .5, scale = n.g.getWorldScale(c).x, d = a.copy(n.v).applyMatrix4(n.g.matrixWorld).distanceTo(spot) / scale * MM, text = String(round(d)), w = x.measureText(text).width, left = X > at.x === false && X - w - 12 > 4;
      n.a = min(1, max(0, (n.a || 0) + (net ? dt * 5 : -dt * 5))); if (net && n.a < 1) fill = true; x.globalAlpha = n.k * n.a; x.beginPath(); x.moveTo(X - s, Y); x.lineTo(X + s, Y); x.moveTo(X, Y - s); x.lineTo(X, Y + s); x.stroke(); if (!night) x.stroke(); const tx = left ? X - w - 10 : X + 10; if (night) { x.strokeStyle = 'rgba(8,10,12,.62)'; x.lineWidth = 4; x.strokeText(text, tx, Y - 7); x.strokeStyle = '#fff'; x.lineWidth = 1.75; } for (let i = night ? 1 : 2; i--;) x.fillText(text, tx, Y - 7);      // by night a dark edge, unseen on the dark studio, keeps the number readable over the lit lamps
    }
    x.globalAlpha = 1; x.shadowBlur = 0; if (fill || nodes.some(n => n.gone || n.k < 1) || [...links.values()].some(l => l.gone || l.k < 1)) again();
  }
  const again = () => { if (!asked) { last = max(last, performance.now() - 17); asked = requestAnimationFrame(draw); } };
  const put = e => { at.on = document.documentElement.classList.contains('paged') && !e.target.closest?.('a,button,input,textarea,summary,iframe,.demo,.s-driver,header'); at.x = e.clientX; at.y = e.clientY; again(); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') put(e); }, {passive: true}); addEventListener('click', e => { if (e.pointerType === 'touch') put(e); }); document.documentElement.addEventListener('pointerleave', () => { at.on = false; again(); });
  return {
    /** After every picture of the device: the pieces may have moved under a pointer that stands still. */
    follow(w, h) { if (w !== W || h !== H) { W = w; H = h; const r = min(2, devicePixelRatio || 1); cv.width = w * r; cv.height = h * r; x.setTransform(r, 0, 0, r, 0, 0); } if (pieces.any) prepare(); if (at.on || nodes.length) { if (asked) cancelAnimationFrame(asked); draw(); } },
  };
}
