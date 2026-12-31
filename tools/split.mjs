// Splits the shapes of the device into two files: what the closed device shows (assets/device.txt), so that it can appear at once, and everything inside it (assets/inside.txt), which follows.
// usage: node tools/split.mjs <the whole file, as src/live_export.py writes it>
import {readFileSync, writeFileSync} from 'node:fs'; import {gunzipSync, gzipSync} from 'node:zlib';
globalThis.self = globalThis.document = globalThis; await import('../site/unpack.js');
const OUTSIDE = ['front', 'dial', 'button', 'shell'], raw = gunzipSync(readFileSync(process.argv[2])), n = raw.readUInt32LE(0), H = JSON.parse(raw.subarray(4, 4 + n)), B = raw.subarray(4 + n), body = [[], []], at = [0, 0];
if (H.meshes.some(m => m.inside)) throw new Error('this file is split already');
// the names of the three modules are written where their plates are, before the plates themselves arrive
const plates = H.meshes.filter(m => m.mat === 'label'), {shapes} = await self.unpack(new Uint8Array(B).buffer, plates); plates.forEach((m, k) => { const p = shapes[k].position, side = f => [0, 1, 2].map(c => f(...p.filter((_, i) => i % 3 === c))); m.box = [...side(Math.min), ...side(Math.max)]; });
for (const m of H.meshes) { const k = OUTSIDE.includes(m.part) ? 0 : 1, take = (from, length) => { const to = at[k]; body[k].push(B.subarray(from, from + length)); at[k] += length; return to; }; m.v = take(m.v, m.n * m.cols * 3); m.i = take(m.i, m.t * 9); if (k) m.inside = 1; }
const head = Buffer.from(JSON.stringify(H)), size = Buffer.alloc(4); size.writeUInt32LE(head.length);
for (const [f, d] of [['device', [size, head, ...body[0]]], ['inside', body[1]]]) { const z = gzipSync(Buffer.concat(d), {level: 9}); writeFileSync(`site/assets/${f}.txt`, z); console.log(f, z.length); }
