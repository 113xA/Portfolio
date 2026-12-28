// Where the name of each part stands, and the line to it: from the edge of the part level outwards, then at an angle to the name.
// Every name gets a list of possible places. The best set is the one where no name covers a part, a line or another name, and the lines stay short.
const { abs, min, max, hypot } = Math;

/** The outline around a set of points. */
export function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const h = []; for (const q of list) { while (h.length > 1 && turn(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
}
const inside = (p, shape) => shape.every((a, i) => { const b = shape[(i + 1) % shape.length]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0; });
// do two outlines come closer than gap? A line is an outline with two corners.
function meet(A, B, gap = 0) {
  let l = 1e9, r = -1e9, t = 1e9, u = -1e9, L = 1e9, R = -1e9, T = 1e9, U = -1e9;      // most of them are far apart: seen from the frames around them, without any slanted side
  for (let i = 0; i < A.length; i++) { const x = A[i][0], y = A[i][1]; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > u) u = y; } for (let i = 0; i < B.length; i++) { const x = B[i][0], y = B[i][1]; if (x < L) L = x; if (x > R) R = x; if (y < T) T = y; if (y > U) U = y; }
  if (l > R + gap || L > r + gap || t > U + gap || T > u + gap) return false;
  for (const S of [A, B]) for (let i = 0; i < S.length; i++) {
    const a = S[i], b = S[(i + 1) % S.length], n = hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[1] - a[1]) / n, y = (a[0] - b[0]) / n; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of A) { const d = p[0] * x + p[1] * y; a0 = min(a0, d); a1 = max(a1, d); } for (const p of B) { const d = p[0] * x + p[1] * y; b0 = min(b0, d); b1 = max(b1, d); }
    if (a0 > b1 + gap || b0 > a1 + gap) return false;
  }
  return true;
}
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

const LEVEL = [16, 30, 48, 72], DEEP = [30, 46, 66, 90, 118, 150, 190], SLOPE = [.55, 1], STEEP = [.35, .55, 1];      // pixels that the line runs level; how far it then goes up or down; how far sideways for that

// one possible place, from its numbers: c = [corner, level, deep, slope, up or down, under or beside]. Where the names stand in rows, deep is the number of the row
function place(part, [corner, level, depth, slope, way, under]) {
  const { p: [x, y], out } = part.from[corner], deep = part.rows ? part.rows[depth] - y : depth, [w, h] = part.size, bend = [x + out * level, y], end = [bend[0] + out * deep * slope, y + way * deep];
  const left = under ? out > 0 ? end[0] - 16 : end[0] - w + 16 : out > 0 ? end[0] : end[0] - w, top = under ? way > 0 ? end[1] : end[1] - h : end[1] - h / 2;
  return { x: left, y: top, line: [[x, y], bend, end], box: box(left, top, w, h) };
}
// what is wrong with a place by itself
function alone(i, q, parts, solids, room) {
  const [w, h] = parts[i].size; let bad = parts[i].rows && q.line[2][1] - q.line[0][1] < 18 ? 4000 : 0; if (q.x < room.l || q.x + w > room.r || q.y < room.t || q.y + h > room.b) return bad + 9000;
  solids.forEach((s, n) => { if (meet(q.box, s, 5)) bad += 4000; if (n !== parts[i].solid && (meet([q.line[0], q.line[1]], s) || meet([q.line[1], q.line[2]], s))) bad += 700; });
  return bad;
}
// and next to another one
function together(a, b) {
  let bad = meet(a.box, b.box, 8) ? 4000 : 0; const la = [[a.line[0], a.line[1]], [a.line[1], a.line[2]]], lb = [[b.line[0], b.line[1]], [b.line[1], b.line[2]]];
  for (const s of la) { if (meet(s, b.box, 5)) bad += 1500; for (const t of lb) if (meet(s, t, 5)) bad += 900; } for (const t of lb) if (meet(t, a.box, 5)) bad += 1500;
  return bad;
}

/** parts: [{from: [{p, out, bad}], solid, size}], solids: the outlines of all parts, room: {l, r, t, b}, below: names only under the parts, parts[].rows: the two heights at which they then stand, last: the choice of the previous frame.
 *  Returns the places, the choice, and bad: 0 when nothing is in the way. */
export function arrange({ parts, solids, room, below, last, keep }) {
  if (last) { const at = last.map((c, i) => place(parts[i], c)); let bad = 0; at.forEach((q, i) => { bad += alone(i, q, parts, solids, room) + (parts[i].from[last[i][0]].bad ? 500 : 0); for (let k = 0; k < i; k++) bad += together(at[k], q); }); if (!bad || keep) return { at, choice: last, bad }; }
  const lists = parts.map((part, i) => {
    const list = []; part.from.forEach((f, corner) => { for (const level of LEVEL) for (const deep of part.rows ? [0, 1] : DEEP) for (const slope of part.rows ? STEEP : SLOPE) for (const way of below ? [1] : [1, -1]) for (const under of part.rows ? [1] : [0, 1]) {
      if (!under && deep < part.size[1] / 2 + 10) continue; const c = [corner, level, deep, slope, way, under], q = place(part, c), bad = alone(i, q, parts, solids, room) + (f.bad ? 500 : 0);
      list.push({ c, q, cost: bad + level + (part.rows ? (q.line[2][1] - q.line[0][1]) * .3 : deep * 1.1) + (under ? 14 : 0) + (slope === 1 ? 4 : 0) + (f.cost || 0) });
    } }); return list.sort((a, b) => a.cost - b.cost).slice(0, 90);
  });
  let best = [{ cost: 0, picks: [] }]; for (const list of lists) {
    const next = [], known = new Map(), top = []; for (const s of best) for (const o of list) { let cost = s.cost + o.cost; if (top.length === 36 && cost >= top[35]) break;      /* the list gets dearer from here on, and 36 cheaper ones are found */
      for (const p of s.picks) { let row = known.get(o); if (!row) known.set(o, row = new Map()); let v = row.get(p); if (v === undefined) row.set(p, v = together(p.q, o.q)); cost += v; }
      if (parts[0].rows && s.picks.at(-1)?.c[2] === o.c[2]) cost += 260;      // neighbours stand at different heights
      if (top.length === 36 && cost >= top[35]) continue; next.push({ cost, s, o }); let k = top.length; while (k && top[k - 1] > cost) k--; top.splice(k, 0, cost); if (top.length > 36) top.pop(); }
    best = next.sort((a, b) => a.cost - b.cost).slice(0, 36).map(({ cost, s, o }) => ({ cost, picks: [...s.picks, o] }));
  }
  return { at: best[0].picks.map(p => p.q), choice: best[0].picks.map(p => p.c), bad: best[0].cost > 1600 ? best[0].cost : 0 };
}
export const covered = (p, shape) => inside(p, shape);
export const middle = shape => shape.reduce((s, p) => [s[0] + p[0] / shape.length, s[1] + p[1] / shape.length], [0, 0]);
export const path = line => 'M' + line.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
