// Measuring with the pointer: a cross on the surface right under it, and three fine lines from there to the nearest corners of that part, each with its true length in millimetres (without the unit). The numbers change as the pointer moves.
// Drawn on its own flat canvas above the 3D picture. Every number comes from the 3D model; the device counts as 400 mm wide.
import * as THREE from './lib/three.module.min.js';
const MM = 200, COUNT = 3, KEEP = .72, {min, max, abs, hypot, round, floor, PI} = Math, calm = matchMedia('(prefers-reduced-motion: reduce)');      // MM: millimetres in one unit of the model; COUNT: lines at one time; KEEP: another corner has to be this much closer before a line leaves the one it has
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), ray = new THREE.Raycaster(), flat = new THREE.Vector2(), DEEP = 40, DIRS = [];      // DEEP: the farthest distance the small picture can tell
for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) DIRS.push(new THREE.Vector3(x, y, z).normalize());

export function createMeasure(gl, pieces, cam, R) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.id = 'measure'; cv.setAttribute('aria-hidden', 'true'); gl.after(cv);
  const at = {x: 0, y: 0, on: false}, spot = new THREE.Vector3(), lines = []; let W = 0, H = 0, asked = 0, last = 0, more = false, on = null, k_ = 0, lost = 0;      // spot: the place on the surface; on: the piece it lies on; lines: {v, g, k, gone}, one corner each

  /** The corners of one piece: its outermost vertices in many directions, then some more, spread over it as far apart as can be. */
  function facts(g) {
    if (g.userData.facts) return g.userData.facts; const top = DIRS.map(() => -1e9), out = DIRS.map(() => new THREE.Vector3()), some = []; let sum = 0; for (const m of g.children) sum += m.geometry.index?.count ?? m.geometry.attributes.position.count; const step = max(1, floor(sum / 60000)), rare = max(1, floor(sum / step / 1800)); let k = 0;
    for (const m of g.children) { const P = m.geometry.attributes.position, I = m.geometry.index?.array, n = I ? I.length : P.count; for (let i = 0; i < n; i += step) { a.fromBufferAttribute(P, I ? I[i] : i).add(m.position); for (let d = 0; d < DIRS.length; d++) { const s = a.dot(DIRS[d]); if (s > top[d]) { top[d] = s; out[d].copy(a); } } if (k++ % rare === 0) some.push(a.clone()); } }
    const pts = []; for (const p of out) if (!pts.some(q => q.distanceToSquared(p) < 4e-4)) pts.push(p); const left = some.map(p => pts.reduce((d, q) => min(d, q.distanceToSquared(p)), 99));
    for (let n = 0; n < 40 && some.length; n++) { let best = 0; for (let i = 1; i < some.length; i++) if (left[i] > left[best]) best = i; if (left[best] < 1e-3) break; const p = some[best]; pts.push(p); for (let i = 0; i < some.length; i++) left[i] = min(left[i], some[i].distanceToSquared(p)); }
    return g.userData.facts = {pts};
  }

  // What lies under the pointer is read from a small picture, a third as wide as the window, in which every piece is painted with its number and its distance. To search the triangles instead took up to half a second for one move.
  const paint = new THREE.ShaderMaterial({uniforms: {id: {value: 0}}, side: THREE.DoubleSide, blending: THREE.NoBlending, vertexShader: 'varying float d; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); d = -p.z; gl_Position = projectionMatrix*p; }',
    fragmentShader: 'varying float d; uniform float id; void main(){ float v = clamp(d/' + DEEP + '.,0.,.999999); vec3 e = fract(v*vec3(1.,255.,65025.)); e -= e.yzz*vec3(1./255.,1./255.,0.); gl_FragColor = vec4(e,id/255.); }'});
  const set = new THREE.Scene(), was = new THREE.Color(); set.overrideMaterial = paint; set.matrixWorldAutoUpdate = false; let small = null, map = null, names = [], stale = true, busy = false, at_ = 0, spare = null;
  function picture() {      // paints it. The answer is fetched apart, because waiting for the graphics card would hold the page
    const w = max(1, round(W / 3)), h = max(1, round(H / 3)); if (!small || small.width !== w || small.height !== h) { small?.dispose(); small = new THREE.WebGLRenderTarget(w, h, {magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false}); }
    const to = R.getRenderTarget(), alpha = R.getClearAlpha(), auto = R.autoClear, list = [null]; R.getClearColor(was); R.autoClear = false; R.setRenderTarget(small); R.setClearColor(0, 0); R.clear();
    for (const o of pieces.seen()) for (const n in o.userData.b) { const g = o.userData.b[n]; paint.uniforms.id.value = list.length; list.push(g); set.children = [g]; R.render(set, cam); } set.children = []; R.setRenderTarget(to); R.setClearColor(was, alpha); R.autoClear = auto; return {w, h, list};
  }
  function look() {
    const now = performance.now(); if (busy || !stale || now - at_ < 60) return; at_ = now; stale = false; busy = true; const p = picture(), n = p.w * p.h * 4, buf = spare?.length === n ? spare : new Uint8Array(n);
    R.readRenderTargetPixelsAsync(small, 0, 0, p.w, p.h, buf).then(() => { spare = map?.buf; map = {...p, buf}; }, () => { }).finally(() => { busy = false; again(); });
  }
  const read = (m, X, Y) => { if (X < 0 || Y < 0 || X >= m.w || Y >= m.h) return null; const i = ((m.h - 1 - Y) * m.w + X) * 4, B = m.buf, g = m.list[B[i + 3]]; return g ? {g, z: (B[i] / 255 + B[i + 1] / 65025 + B[i + 2] / 16581375) * DEEP} : null; };
  const under = (m, sx, sy) => read(m, floor(sx / W * m.w), floor(sy / H * m.h));
  const place = (sx, sy, z, to) => { ray.setFromCamera(flat.set(sx / W * 2 - 1, 1 - sy / H * 2), cam); cam.getWorldDirection(c); return ray.ray.at(z / ray.ray.direction.dot(c), to); };
  const px = (v, g, o) => { b.copy(v).applyMatrix4(g.matrixWorld); o.z = -a.copy(b).applyMatrix4(cam.matrixWorldInverse).z; b.project(cam); o.x = (b.x + 1) / 2 * W; o.y = (1 - b.y) / 2 * H; return o; };
  const open = (q, g) => { const X = floor(q.x / W * map.w), Y = floor(q.y / H * map.h); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const r = read(map, X + i, Y + j); if (r && r.g === g && abs(r.z - q.z) < .07) return true; } return false; };      // nothing stands between the eye and this corner

  /** The vertices of the pieces in sight are picked out while nothing else happens, one piece at a time, so that the first hover has them ready. */
  let idle = 0; const later = window.requestIdleCallback || (f => setTimeout(f, 60)); function prepare() { if (idle) return; for (const o of pieces.seen()) for (const n in o.userData.b) if (!o.userData.b[n].userData.facts) { idle = 1; later(() => { idle = 0; facts(o.userData.b[n]); prepare(); }); return; } }

  /** The three corners the lines go to: near, in sight, and not all in one direction. */
  function choose() {
    const now = performance.now(), live = lines.filter(l => !l.gone), list = [];
    for (const v of facts(on).pts) { const q = px(v, on, {}), d = hypot(q.x - at.x, q.y - at.y); if (d > 34 && q.y > 84 && q.y < H - 8 && q.x > 8 && q.x < W - 8) list.push({...q, v, d: d * (live.some(l => l.v === v) ? KEEP : 1) + (d < 95 ? 110 : 0), w: Math.atan2(q.y - at.y, q.x - at.x)}); }
    list.sort((m, n) => m.d - n.d); const got = [];
    for (const wide of [1.25, .7, .35]) for (const q of list) {
      if (got.length >= COUNT) break; if (got.includes(q) || got.some(n => { const d = abs(n.w - q.w); return min(d, 2 * PI - d) < wide; })) continue;
      if (open(q, on)) q.v.at = now; if (now - q.v.at < 160) got.push(q);      // seen a moment ago is good enough: a part that turns is a little ahead of its small picture
    }
    const free = lines.filter(l => l.g !== on || !got.some(q => q.v === l.v));      // a line whose corner is no longer the best one is not put out: its end slides over to the new corner, and its number counts there
    for (const q of got) { const l = lines.find(l => l.v === q.v && l.g === on); if (l) { l.gone = false; continue; } let o = null; for (const f of free) if (!o || hypot(f.X - q.x, f.Y - q.y) < hypot(o.X - q.x, o.Y - q.y)) o = f; if (o) { free.splice(free.indexOf(o), 1); Object.assign(o, {v: q.v, g: on, gone: false, fx: o.X, fy: o.Y, fn: o.n, s: 0}); } else lines.push({v: q.v, g: on, k: 0, a: 0, x: 0, y: 0, z: 0, X: q.x, Y: q.y, n: 0, s: 1, gone: false}); }
    for (const l of free) l.gone = true;
  }

  function draw(t = performance.now()) {
    asked = 0; const dt = min(.05, max(0, t - last) / 1000); last = t; x.clearRect(0, 0, W, H); if (!W) return; if (!pieces.any) { lines.length = 0; on = null; k_ = 0; return; }
    more = false; if (at.on) { look(); if (stale) more = true; } const h = at.on && at.y > 84 && map ? under(map, at.x, at.y) : null, g = h?.g;
    if (g) { on = g; place(at.x, at.y, h.z, spot); lost = 0; choose(); } else if (on) { lost += dt; more = true; if (lost > .09 || !at.on) for (const l of lines) l.gone = true; }      // a small gap in a part does not put the lines out
    const here = !!g || on && at.on && lost <= .09, step = (k, up, s) => calm.matches ? +up : min(1, max(0, k + (up ? dt : -dt) / s)); k_ = step(k_, here, .14); if (!k_ && !here) { on = null; lines.length = 0; return; }
    for (let i = lines.length; i--;) { const l = lines[i], real = a.copy(l.v).applyMatrix4(l.g.matrixWorld).distanceTo(spot) / l.g.getWorldScale(c).x * MM; px(l.v, l.g, l); l.s = step(l.s, true, .2); const e = l.s < 1 ? 1 - (1 - l.s) ** 3 : 1; l.X = e < 1 ? l.fx + (l.x - l.fx) * e : l.x; l.Y = e < 1 ? l.fy + (l.y - l.fy) * e : l.y; l.n = e < 1 ? l.fn + (real - l.fn) * e : real; if (l.gone) l.a = step(l.a, false, .12); else { l.a = step(l.a, true, .12); l.k = step(l.k, true, .22); } if (l.gone && !l.a) lines.splice(i, 1); }
    const night = document.documentElement.classList.contains('night'), smooth = k => 1 - (1 - k) ** 3, edge = () => { if (!night) { const w = x.lineWidth, k = x.globalAlpha; x.lineWidth = w + 2; x.globalAlpha = k * .5; x.strokeStyle = '#0c1218'; x.stroke(); x.lineWidth = w; x.globalAlpha = k; x.strokeStyle = '#fff'; } x.stroke(); }, cross = (X, Y, s) => { X = round(X) + .5; Y = round(Y) + .5; x.beginPath(); x.moveTo(X - s, Y); x.lineTo(X + s, Y); x.moveTo(X, Y - s); x.lineTo(X, Y + s); edge(); };
    x.strokeStyle = x.fillStyle = '#fff'; x.shadowColor = night ? 'rgba(0,0,0,.55)' : 'rgba(12,18,24,.95)'; x.shadowBlur = night ? 3 : 4;
    x.lineWidth = 1; for (const l of lines) { const k = smooth(l.k); x.globalAlpha = .85 * l.a * k_; x.beginPath(); x.moveTo(at.x, at.y); x.lineTo(at.x + (l.X - at.x) * k, at.y + (l.Y - at.y) * k); edge(); }
    x.lineWidth = 1.5; for (const l of lines) { x.globalAlpha = l.a * k_ * max(0, l.k * 2 - 1); cross(l.X, l.Y, 4); } x.lineWidth = 1.75; x.globalAlpha = k_; cross(at.x, at.y, 8);
    x.shadowBlur = 0; x.font = '600 12px "IBM Plex Mono", Consolas, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; const put_ = [[at.x, at.y]];
    for (const l of lines) {      // the length stands on the line, on a small dark plate, so that it can be read over light metal too. It is always there: on the way to another corner it counts
      if (l.gone) continue; const text = String(round(l.n)), w = x.measureText(text).width + 10, d = hypot(l.X - at.x, l.Y - at.y); let X, Y;
      for (const f of [.55, .72, 1 + 18 / max(d, 1)]) { X = round(at.x + (l.X - at.x) * f); Y = round(at.y + (l.Y - at.y) * f); if (!put_.some(o => abs(o[0] - X) < 34 && abs(o[1] - Y) < 20)) break; } put_.push([X, Y]);
      x.globalAlpha = k_ * max(0, l.k * 2 - 1); x.fillStyle = 'rgba(12,16,20,.82)'; x.beginPath(); x.roundRect(X - w / 2, Y - 9, w, 18, 3); x.fill(); x.fillStyle = '#fff'; x.fillText(text, X, Y + .5);
    }
    x.globalAlpha = 1; if (more || k_ < 1 || lines.some(l => l.gone || l.k < 1 || l.a < 1 || l.s < 1)) again();
  }
  const again = () => { if (!asked) { last = max(last, performance.now() - 17); asked = requestAnimationFrame(draw); } };
  let rest = 0;      // after a tap the lines stay for six seconds, then the part is free again
  const put = e => { clearTimeout(rest); if (e.pointerType === 'touch') rest = setTimeout(() => { at.on = false; again(); }, 6000); at.on = document.documentElement.classList.contains('paged') && !e.target.closest?.('a,button,input,textarea,summary,iframe,.demo,.s-driver,header'); at.x = e.clientX; at.y = e.clientY; again(); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') put(e); }, {passive: true}); addEventListener('click', e => { if (e.pointerType === 'touch') put(e); }); document.documentElement.addEventListener('pointerleave', () => { at.on = false; again(); });
  return {
    /** The piece under a place of the window, right now: for a press, which cannot wait. */
    under(sx, sy) { if (!W || !pieces.any) return null; let m = map; if (stale || !m) { for (const o of pieces.seen()) o.updateMatrixWorld(true); const p = picture(), X = floor(sx / W * p.w), Y = floor(sy / H * p.h), buf = new Uint8Array(4); if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) return null; R.readRenderTargetPixels(small, X, p.h - 1 - Y, 1, 1, buf); return p.list[buf[3]] || null; } return under(m, sx, sy)?.g || null; },
    /** After every picture of the device: the pieces may have moved under a pointer that stands still. */
    follow(w, h) { stale = true; if (at.on || on) for (const o of pieces.seen()) o.updateMatrixWorld(true); if (w !== W || h !== H) { W = w; H = h; const r = min(2, devicePixelRatio || 1); cv.width = w * r; cv.height = h * r; x.setTransform(r, 0, 0, r, 0, 0); } if (pieces.any) prepare(); if (at.on || on) { if (asked) cancelAnimationFrame(asked); draw(); } },
  };
}