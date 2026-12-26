// Unpacks a gzip file where the browser cannot do it itself (Safari before 16.4, Chrome before 80). Only loaded there.
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

// a table with one entry for every 15 bits that can follow: symbol << 4 | length of its code
function table(len) {
  const count = new Uint16Array(16), next = new Uint16Array(16), T = new Uint16Array(32768); for (const l of len) count[l]++; count[0] = 0; for (let i = 1, c = 0; i < 16; i++) next[i] = c = c + count[i - 1] << 1;
  for (let s = 0; s < len.length; s++) { const l = len[s]; if (!l) continue; let c = next[l]++, r = 0; for (let i = 0; i < l; i++) { r = r << 1 | c & 1; c >>= 1; } for (; r < 32768; r += 1 << l) T[r] = s << 4 | l; }
  return T;
}

export function gunzip(buffer) {
  const s = new Uint8Array(buffer); if (s[0] !== 31 || s[1] !== 139) throw new Error('not a gzip file'); const flags = s[3]; let p = 10;
  if (flags & 4) p += 2 + (s[p] | s[p + 1] << 8); for (const f of [8, 16]) if (flags & f) while (s[p++]); if (flags & 2) p += 2;
  const z = s.length, out = new Uint8Array(new DataView(buffer).getUint32(z - 4, true)); let o = 0, hold = 0, n = 0, end = 0, fixed = null;
  const need = k => { while (n < k) { hold |= (s[p++] || 0) << n; n += 8; } }, bits = k => { need(k); const v = hold & (1 << k) - 1; hold >>>= k; n -= k; return v; }, code = T => { need(15); const e = T[hold & 32767], l = e & 15; if (!l) throw new Error('damaged file'); hold >>>= l; n -= l; return e >> 4; };
  while (!end) {
    if (p > z) throw new Error('damaged file'); end = bits(1); const kind = bits(2); let L, D;
    if (!kind) { hold >>>= n & 7; n -= n & 7; const l = bits(16); bits(16); while (n) { p--; n -= 8; } hold = 0; out.set(s.subarray(p, p + l), o); p += l; o += l; continue; }
    if (kind === 1) { fixed ??= [table(Uint8Array.from({length: 288}, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)), table(new Uint8Array(30).fill(5))]; [L, D] = fixed; }
    else { const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, c = new Uint8Array(19), a = new Uint8Array(nl + nd); for (let i = 0; i < nc; i++) c[ORDER[i]] = bits(3); const C = table(c);
      for (let i = 0; i < nl + nd;) { const v = code(C); if (v < 16) a[i++] = v; else { const w = v === 16 ? a[i - 1] : 0; let k = v === 16 ? 3 + bits(2) : v === 17 ? 3 + bits(3) : 11 + bits(7); while (k--) a[i++] = w; } } L = table(a.subarray(0, nl)); D = table(a.subarray(nl)); }
    for (;;) { let v = code(L); if (v < 256) { out[o++] = v; continue; } if (v === 256) break; v -= 257; let l = LB[v] + bits(LX[v]); const d = code(D), far = DB[d] + bits(DX[d]); for (; l--; o++) out[o] = out[o - far]; }
  }
  return out.buffer;
}
