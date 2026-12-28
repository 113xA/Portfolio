// What is printed on the chips of the circuit board: a maker's sign, a number and a date, burnt in with a laser. Found from the shape itself: every flat top gets its own lines.
import * as THREE from './lib/three.module.min.js';

const NAMES = ['74HC595D', 'LM358', 'DRV8871', 'W25Q64JV', 'TPS5430', 'MAX3232', 'SN74LV1T', 'AMS1117', 'PCF8574', 'TL072C', 'CH340G', 'INA219', 'MCP2515', 'LM2596', 'TPA3116', 'ADS1115'];
/** g: the shape of all chips. size: how wide the board is. Answers a picture that lies over the whole board, white where something is printed. */
export function chipMarks(g, size, skip) {
  const P = g.attributes.position, I = g.index.array, up = Array.from({length: P.count}, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map(), one = i => { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(4)).join(); if (!at.has(k)) at.set(k, i); return at.get(k); };
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => top(one(I[i + k]))); up[b] = a; up[top(c)] = top(a); }
  const box = new Map(); for (let i = 0; i < P.count; i++) { const k = top(one(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i), b = box.get(k); if (!b) box.set(k, [x, y, x, y, z]); else { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); b[4] = Math.max(b[4], z); } }
  const N = 2048, c = Object.assign(document.createElement('canvas'), {width: N, height: N}), x = c.getContext('2d'), u = N / size; x.fillStyle = '#000'; x.fillRect(0, 0, N, N); let n = 0;
  const list = [...box.values()].filter(([a, b, d, e]) => d - a > .07 && e - b > .07 && d - a < .5 && e - b < .5 && !skip((a + d) / 2, (b + e) / 2)).sort((p, q) => q[1] - p[1] || p[0] - q[0]);
  for (const [a, b, d, e] of list) {
    const w = (d - a) * u, h = (e - b) * u, tall = h > w * 1.15, L = Math.max(w, h), S = Math.min(w, h); x.save(); x.translate(N / 2 + (a + d) / 2 * u, N / 2 - (b + e) / 2 * u); if (tall) x.rotate(-Math.PI / 2);
    const f = Math.min(S * .21, L * .125); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = `600 ${f}px "IBM Plex Mono", monospace`; const left = -L * .36; x.fillText(NAMES[n % NAMES.length], left, -f * .62); x.font = `500 ${f * .72}px "IBM Plex Mono", monospace`; x.fillText(`${26 - n % 3}${String(10 + n * 7 % 42).padStart(2, '0')}  113xA`, left, f * .55);
    x.beginPath(); x.arc(left + f * .1, S * .33, f * .17, 0, 7); x.lineWidth = f * .09; x.strokeStyle = '#fff'; x.stroke(); x.restore(); n++;
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.userData = {count: n}; return t;
}

/** The small lettering at the bottom of the front says "verral.net" in the Blender file and "113xA" on the other side. The address is 113xa.net now, and every letter of that is there already, so the shapes are only put in a new order. */
export function newAddress(g) {
  const P = g.attributes.position, I = Array.from(g.index.array), up = Array.from({length: P.count}, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map();
  for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(4)).join(); if (seen.has(k)) up[top(i)] = top(seen.get(k)); else seen.set(k, i); }
  for (let i = 0; i < I.length; i += 3) { up[top(I[i + 1])] = top(I[i]); up[top(I[i + 2])] = top(I[i]); }
  const letters = new Map(); for (let i = 0; i < I.length; i += 3) { const x = P.getX(I[i]), y = P.getY(I[i]); if (x > -.83 || x < -.96 || Math.abs(y) > .62 || Math.abs(y) < .2) continue; const k = top(I[i]), l = letters.get(k) || {tris: [], a: -9, b: 9}; for (let c = 0; c < 3; c++) { l.tris.push(I[i + c]); l.a = Math.max(l.a, P.getY(I[i + c])); l.b = Math.min(l.b, P.getY(I[i + c])); } letters.set(k, l); }
  const row = [...letters.values()].sort((p, q) => q.a - p.a), old = row.filter(l => l.a > 0), other = row.filter(l => l.a < 0); if (old.length !== 10 || other.length !== 5) return false;      // v e r r a l . n e t, and 1 1 3 x A. They are read from high to low y
  const keep = [...other.slice(0, 4).map(l => [l, other]), ...[4, 6, 7, 8, 9].map(i => [old[i], old])], gone = new Set(old.flatMap(l => l.tris)), index = I.filter(i => !gone.has(i)), extra = Object.fromEntries(Object.entries(g.attributes).map(([k]) => [k, []])); let y = old[0].a, n = P.count;
  keep.forEach(([l, from], k) => {
    const map = new Map(), shift = y - l.a; for (const i of l.tris) { if (!map.has(i)) { map.set(i, n++); for (const [name, at] of Object.entries(g.attributes)) for (let c = 0; c < at.itemSize; c++) extra[name].push(at.array[i * at.itemSize + c] + (name === 'position' && c === 1 ? shift : 0)); } index.push(map.get(i)); }
    const next = keep[k + 1], own = from[from.indexOf(l) + 1]; y = l.b + shift - (next && own === next[0] ? l.b - own.a : .0062);      // the gaps of the old lettering stay
  });
  for (const [name, at] of Object.entries(g.attributes)) { const a = new at.array.constructor(at.array.length + extra[name].length); a.set(at.array); a.set(extra[name], at.array.length); g.setAttribute(name, new THREE.BufferAttribute(a, at.itemSize, at.normalized)); }
  g.setIndex(index); return true;
}
