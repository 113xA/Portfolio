// Unpacks the shapes of the device (assets/device.txt, then inside.txt). Runs beside the page as a worker; where that does not work, the page loads this file and calls unpack() itself. So there is no import and no export in it.
const column = (B, at, n, c) => { const o = new Int32Array(n), p = at + c * n * 3; let s = 0; for (let i = 0; i < n; i++) { const z = B[p + i] | B[p + n + i] << 8 | B[p + 2 * n + i] << 16; s += (z >>> 1) ^ -(z & 1); o[i] = s; } return o; };
/** The numbers of one mesh, as the graphics card takes them, and the ball around it. */
function numbers(B, m) {
  const {abs, hypot, min, max} = Math, n = m.n, C = Array.from({length: m.cols}, (_, c) => column(B, m.v, n, c)), position = new Float32Array(n * 3), normal = new Int16Array(n * 4), out = {position, normal};
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) position[i * 3 + c] = m.lo[c] + C[c][i] / 65535 * (m.hi[c] - m.lo[c]);
    let x = C[3][i] / 511, y = C[4][i] / 511, z = 1 - abs(x) - abs(y); if (z < 0) { const a = x; x = (1 - abs(y)) * (x < 0 ? -1 : 1); y = (1 - abs(a)) * (y < 0 ? -1 : 1); } const l = 32767 / hypot(x, y, z); normal[i * 4] = x * l; normal[i * 4 + 1] = y * l; normal[i * 4 + 2] = z * l;
  }
  if (m.kind === 'big') { const a = out.aBake = new Uint16Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = C[5][i]; a[i * 2 + 1] = C[6][i]; } }
  if (m.kind === 'small') for (const [name, o] of [['aSky', 5], ['aGlow', 8]]) { const a = out[name] = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) a[i * 4 + c] = C[o + c][i]; }
  const ix = column(B, m.i, m.t * 3, 0); out.index = n < 65536 ? new Uint16Array(ix) : new Uint32Array(ix);
  const lo = [1 / 0, 1 / 0, 1 / 0], hi = [-1 / 0, -1 / 0, -1 / 0]; let r = 0; for (let i = 0; i < n * 3; i++) { lo[i % 3] = min(lo[i % 3], position[i]); hi[i % 3] = max(hi[i % 3], position[i]); }
  const mid = lo.map((v, k) => (v + hi[k]) / 2); for (let i = 0; i < n * 3; i += 3) r = max(r, (position[i] - mid[0]) ** 2 + (position[i + 1] - mid[1]) ** 2 + (position[i + 2] - mid[2]) ** 2); out.ball = [...mid, r ** .5]; return out;
}
/** file: still packed (a Blob), or its bytes. list: the meshes in it. The first file has no list: it begins with the list of all meshes and says which of them are not in it (inside). */
self.unpack = async (file, list) => {
  const raw = file instanceof Blob ? await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : file; let head = null, from = 0;
  if (!list) { from = 4 + new DataView(raw).getUint32(0, true); head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, from - 4))); list = head.meshes.filter(m => !m.inside); }
  const B = new Uint8Array(raw, from); return {head, shapes: list.map(m => numbers(B, m))};
};
if (typeof document === 'undefined') onmessage = e => self.unpack(...e.data).then(r => postMessage(r, r.shapes.flatMap(s => Object.values(s).flatMap(a => a.buffer || []))), err => postMessage({failed: String(err)}));
