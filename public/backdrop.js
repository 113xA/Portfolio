// What the studio is made of, drawn once at the start: a tile of concrete, everything that lies or is marked on the floor, and the wall behind. What is built on that wall is made of real shapes, in fixtures.js.
// Each sheet keeps numbers, not colours. Red: darker. Green: lighter. Blue: tape (floor and wall) or grains of sand (concrete). One unit of the model is 20 cm.
import * as THREE from './lib/three.module.min.js';
import {PLAN, WALL_AT, COVE} from './fixtures.js?v=04cbe981c5';
const {PI, sin, cos, round} = Math, TAU = PI * 2;
// The sheet of floor and wall is one strip: its length counts from below the device to the wall, round the corner and up. UP is what has to be added to a height above the floor.
export const UP = WALL_AT - COVE + COVE * PI / 2 - COVE, FLOOR_AREA = [-8, -7, 28, 14], WALL_AREA = [-17, UP, 35, 12], TILE = 5;      // x, y, width, height in units

export async function createBackdrop(small, breath) {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, any = (a, b) => a + (b - a) * rnd(), Z = small ? 1024 : 2048;
  async function sheet(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; await draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 12; t.flipY = false; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
  const dark = a => `rgb(${255 * a | 0},0,0)`, light = a => `rgb(0,${255 * a | 0},0)`, tape = a => `rgb(0,0,${255 * a | 0})`;

  // ---- concrete: pores left by air, a few cracks, sand
  const tile = await sheet(1024, 1024, async (x, S) => {
    const around = f => { for (const i of [-S, 0, S]) for (const j of [-S, 0, S]) { x.save(); x.translate(i, j); f(); x.restore(); } };      // what goes over an edge comes back at the other side
    const im = x.createImageData(S, S); for (let i = 0; i < im.data.length; i += 4) { if (!(i & 0x7ffff)) await breath(); im.data[i + 2] = 60 + 90 * rnd() + (rnd() < .012 ? 100 : 0); im.data[i + 3] = 255; }      /* not read back from the black sheet: that would wait for the graphics card, which is busy with the shaders now */ x.putImageData(im, 0, 0); await breath();
    for (let n = 0; n < 1500; n++) { const px = any(0, S), py = any(0, S), r = .7 + 3.4 * rnd() ** 5, a = any(.35, 1), e = any(.7, 1), q = any(0, PI), dot = (dx, dy, s, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(px + dx, py + dy, r * s, r * e * s, q, 0, TAU); x.fill(); }; const all = () => { dot(0, 0, 1, dark(a)); if (r > 1.6) dot(.5, r * .75, .8, light(a * .5)); }; px < 8 || py < 8 || px > S - 8 || py > S - 8 ? around(all) : all(); }
    for (let n = 0; n < 5; n++) { const lines = []; const grow = (px, py, d, len, w) => { const l = [[px, py]]; for (let i = 0; i < len; i++) { d += any(-.42, .42); px += cos(d) * 7; py += sin(d) * 7; l.push([px, py]); if (w > .7 && rnd() < .035) grow(px, py, d + (rnd() < .5 ? -1 : 1) * any(.5, 1.1), len * .3 * rnd() + 6 | 0, w * .6); } lines.push([l, w]); }; grow(any(0, S), any(0, S), any(0, TAU), any(50, 95) | 0, any(.9, 1.5)); around(() => { for (const [l, w] of lines) for (const [dy, c] of [[0, dark(.85)], [1.3, light(.35)]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); l.forEach(([a, b], i) => i ? x.lineTo(a, b + dy) : x.moveTo(a, b + dy)); x.stroke(); } }); }
  }, true);

  // ---- the floor, seen from above
  await breath();
  const ground = await sheet(Z, Z / 2, (x, w) => {
    const u = w / FLOOR_AREA[2], X = v => (v - FLOOR_AREA[0]) * u, Y = v => (v - FLOOR_AREA[1]) * u, line = (pts, c, t) => { x.strokeStyle = c; x.lineWidth = t * u; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.stroke(); }, bow = (x0, y0, x1, y1, bend, n = 50) => Array.from({length: n + 1}, (_, i) => { const t = i / n, s = sin(t * PI) * bend, l = Math.hypot(x1 - x0, y1 - y0); return [x0 + (x1 - x0) * t - (y1 - y0) / l * s, y0 + (y1 - y0) * t + (x1 - x0) / l * s]; });
    for (const [a, b, c, d] of [[-8, 4.6, 20, 4.6], [-8, -4.9, 20, -4.9], [-3.6, -7, -3.6, 7], [5.4, -7, 5.4, 7], [14.4, -7, 14.4, 7]]) { line([[a, b], [c, d]], dark(.16), .16); line([[a, b], [c, d]], dark(.75), .028); line([[a + .02, b - .03], [c + .02, d - .03]], light(.35), .016); for (let i = 0; i < 26; i++) { const t = rnd(), s = any(.02, .05); x.fillStyle = dark(any(.2, .6)); x.beginPath(); x.arc(X(a + (c - a) * t), Y(b + (d - b) * t), s * u, 0, TAU); x.fill(); } }      // saw cuts between the slabs, a little chipped
    for (const [a, b, c, d, bend, k] of [[-8, 1.9, 13, 7, -1.7, 1], [-7, -7, 20, -1.4, 1.3, .8], [-2.6, 7, 4.6, -7, .9, .55]]) for (const off of [0, .62]) { const l = bow(a, b + off, c, d + off, bend); for (let j = 0; j < 3; j++) { x.setLineDash([any(.5, 3) * u, any(.05, .8) * u]); line(l.map(([p, q]) => [p, q + (j - 1) * .035]), dark(.10 * k * any(.6, 1.3)), .045); } x.setLineDash([]); }      // wheels of flight cases
    for (let i = 0; i < 70; i++) { const px = any(-7, 19), py = any(-6.5, 6.5), a = any(0, TAU), r = any(.12, .9), s = any(.3, 1.4), k = rnd() ** 2; x.strokeStyle = rnd() < .75 ? dark(.08 + .30 * k) : light(.10 + .25 * k); x.lineWidth = any(.008, .04) * u; x.beginPath(); x.arc(X(px), Y(py), r * u, a, a + s); x.stroke(); }      // shoes, cases and stands
    line([...bow(9.4, -6.8, 6.9, -2.9, .8), ...bow(6.9, -2.9, -.4, -3.6, -.7), ...bow(-.4, -3.6, -6, -2.2, .6)], light(.13), .10);      // where a cable lay for a long time, less dust
    for (let i = 0; i < 9; i++) { const px = any(-6, 18), py = any(-6, 6), r = any(.25, .8), g = x.createRadialGradient(X(px), Y(py), r * u * .55, X(px), Y(py), r * u); g.addColorStop(0, dark(.05)); g.addColorStop(.85, dark(any(.08, .17))); g.addColorStop(1, dark(0)); x.fillStyle = g; x.fillRect(X(px - r), Y(py - r), 2 * r * u, 2 * r * u); }      // dried drops
    const strip = (px, py, a, l, t = .17, k = .85) => { x.save(); x.translate(X(px), Y(py)); x.rotate(a); x.globalCompositeOperation = 'source-over'; x.fillStyle = tape(k); x.beginPath(); x.moveTo(0, -t / 2 * u); for (let i = 1; i < 9; i++) x.lineTo(l * u + any(-.035, .035) * u, (-t / 2 + t * i / 8) * u); x.lineTo(any(-.03, .03) * u, t / 2 * u); x.closePath(); x.fill(); for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(60,0,${255 * k * .6 | 0},.5)`; x.fillRect(any(0, l) * u, -t / 2 * u, any(.01, .03) * u, t * u); } x.restore(); };
    for (const [px, py, sx, sy] of [[-1.5, 2.55, 1, -1], [-1.5, -2.55, 1, 1], [3.2, 2.62, -1, -1]]) { strip(px, py, sx > 0 ? any(-.03, .03) : PI + any(-.03, .03), any(.6, .8)); strip(px + .08 * sx, py, sy > 0 ? PI / 2 : -PI / 2, any(.5, .7)); }      // corners in gaffer tape: where the machine goes
    strip(-.35, 5.35, .75, .85, .15, .7); strip(.24, 5.33, PI - .78, .85, .15, .75); strip(7.7, -4.1, .1, .7, .15, .6); line(bow(3.4, -2.6, 4.2, -2.62, 0), light(.10), .19);      // a cross for someone's feet, an odd strip, and glue where another one was
    const text = (s, px, py, size, c, a = 0) => { x.save(); x.translate(X(px), Y(py)); x.rotate(a); x.scale(1, -1); x.fillStyle = c; x.font = `500 ${size * u}px "IBM Plex Mono", Bahnschrift, monospace`; x.fillText(s, 0, 0); x.restore(); }, thin = (a, b, c, d, t = .014) => line([[a, b], [c, d]], dark(.62), t);
    thin(-4.6, 3.2, -3.0, 3.2); thin(-4.6, 3.2, -4.6, 4.3); thin(-3.0, 3.2, -3.16, 3.26); thin(-3.0, 3.2, -3.16, 3.14); thin(-4.6, 4.3, -4.54, 4.14); thin(-4.6, 4.3, -4.66, 4.14); text('X', -2.9, 3.12, .24, dark(.62)); text('Y', -4.68, 4.42, .24, dark(.62)); text('0', -4.86, 2.94, .2, dark(.62));      // the axes of the drawing
    for (let i = 0; i <= 40; i++) thin(16.2, -4 + i * .2, 16.2 + (i % 5 ? .12 : .26), -4 + i * .2); for (let i = 0; i <= 8; i++) text(String(i * 20), 16.56, -4.06 + i, .2, dark(.6)); thin(-3, -2.1 - .55, 15.2, -2.1 - .55, .010); for (let i = 0; i <= 18; i += 2) { thin(-3 + i, -2.75, -3 + i, -2.55); }
  });

  // ---- the wall: cast in panels, and the soft shadows of what is built on it (fixtures.js). y counts from the floor here
  await breath();
  const W = small ? 2048 : 4096, wall = await sheet(W, round(W * WALL_AREA[3] / WALL_AREA[2]), (x, w, h) => {
    const u = w / WALL_AREA[2], X = v => (v - WALL_AREA[0]) * u, Y = v => (v + UP - WALL_AREA[1]) * u, line = (a, b, c, d, col, t) => { x.strokeStyle = col; x.lineWidth = t * u; x.beginPath(); x.moveTo(X(a), Y(b)); x.lineTo(X(c), Y(d)); x.stroke(); };
    // joints between the panels of the mould: a dark gap, its lower lip catches the light
    const across = [1.62, 6.12, 10.6]; for (const v of across) { line(-17, v, 18, v, dark(.60), .030); line(-17, v - .034, 18, v - .034, light(.30), .018); line(-17, v + .06, 18, v + .06, dark(.10), .10); }
    for (let v = -14.6; v < 18; v += 5.45) { line(v, 0, v, 12, dark(.60), .030); line(v + .034, 0, v + .034, 12, light(.26), .018); }
    // cone holes of the ties: sharp, in a regular grid, as the mould leaves them
    for (let v = -14.6; v < 18; v += 5.45) for (const p of [1.18, 4.27]) for (const q of [.72, 2.72, 5.02, 7.2, 9.5]) { const px = X(v + p), py = Y(q), r = .092 * u, g = x.createRadialGradient(px, py + r * .5, r * .1, px, py, r); g.addColorStop(0, dark(.55)); g.addColorStop(.82, dark(.92)); g.addColorStop(1, dark(.70)); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); x.strokeStyle = light(.75); x.lineWidth = .016 * u; x.beginPath(); x.arc(px, py, r * 1.06, PI * 1.12, PI * 1.88); x.stroke(); if (rnd() < .34) { const l = any(.4, 1.5), f = x.createLinearGradient(0, py, 0, Y(q - l)); f.addColorStop(0, dark(any(.10, .20))); f.addColorStop(1, dark(0)); x.fillStyle = f; x.fillRect(px - .035 * u, Y(q - l), any(.04, .08) * u, l * u); } }
    for (let i = 0; i < 40; i++) { const px = any(-17, 18), l = any(1, 5), t = any(.10, .7), y0 = any(3, 12), g = x.createLinearGradient(0, Y(y0), 0, Y(y0 - l)); const c = rnd() < .6 ? dark : light, k = any(.03, .09); g.addColorStop(0, c(0)); g.addColorStop(.25, c(k)); g.addColorStop(1, c(0)); x.fillStyle = g; x.fillRect(X(px), Y(y0 - l), t * u, l * u); }      // old water
    // where something stands close to the wall, less light gets there
    const shade = (a, b, c, d, r, k) => { for (let i = 9; i >= 0; i--) { const e = r * i / 9; x.fillStyle = dark(k / 10); x.beginPath(); x.roundRect(X(a - e), Y(b - e), (c - a + 2 * e) * u, (d - b + 2 * e) * u, (e + .01) * u); x.fill(); } };
  });
  return {tile, ground, wall};
}
