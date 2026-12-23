// Where the device and the camera are at every point of the journey. Only numbers; device.js draws them.
// u counts the places along the page: 0 closed, 1 open, 2 to 6 the five parts, 7 closed again. In between, it is on the way.
const {PI, min, max, floor, sin} = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = u => { u = clamp(u); return u * u * u * (u * (6 * u - 15) + 10); };
export const STOPS = ['code', 'study', 'axiom', 'fest', 'past'], OPEN = 1, FIRST = 2, END = 7;

// where the camera stands at a part: angle to the side, angle up, distance (from the middle of the part), the free space in front of it, and how large the part is.
// Every second part is seen from the other side: the part is on the left of the screen then, and its text on the right (flip -1).
const STAND = {code: [.62, .10, 6.4, 5, 1], study: [-.62, .08, 6.4, 5, 1], axiom: [.56, .015, 6.4, 5, 1.2], fest: [-.60, .06, 6.4, 5, 1], past: [.66, .09, 6.4, 5, 1]};
export const flipped = i => STAND[STOPS[i]]?.[0] < 0;

const OVER = .92;      // how high the camera goes to change sides: clear of the parts in front

export function place(u, ZO) {
  u = clamp(u, 0, END); const room = [0, 0, 0, 0, 0], at = i => { const p = STOPS[i], [side, up, far, free, size] = STAND[p]; return {side, up, far, free, size, flip: side < 0 ? -1 : 1, z: ZO[p]}; };
  if (u <= FIRST) { const f = ease(u - OPEN), a = at(0); room[0] = f * a.free; return {t: clamp(u), f, side: a.side, up: a.up, far: a.far, z: a.z, size: a.size, flip: a.flip, spin: 0, room}; }
  if (u <= FIRST + 4) {      // from part to part: over the top to the other side, while the space moves on from one part to the next
    const i = min(3, floor(u - FIRST)), k = ease(u - FIRST - i), a = at(i), b = at(i + 1), arc = sin(PI * k); room[i] = a.free * (1 - k); room[i + 1] = b.free * k;
    return {t: 1, f: 1, side: lerp(a.side, b.side, k), up: lerp(a.up, b.up, k) + OVER * arc, far: lerp(a.far, b.far, k) + 1.4 * arc, z: lerp(a.z, b.z, k), size: lerp(a.size, b.size, k), flip: lerp(a.flip, b.flip, k), spin: 0, room};
  }
  const k = u - FIRST - 4, a = at(4), f = 1 - ease(k / .6); room[4] = f * a.free;      // the ending: step back, close, and turn round once
  return {t: 1 - clamp((k - .28) / .72), f, side: a.side, up: a.up, far: a.far, z: a.z, size: a.size, flip: a.flip, spin: 2 * PI * ease((k - .22) / .78), room};
}
export function blend(a, b, k) { const s = {room: b.room.map((r, i) => lerp(a.room[i], r, k))}; for (const n in b) if (n !== 'room') s[n] = lerp(a[n], b[n], k); { const over = sin(PI * k) * min(1, Math.abs(a.side - b.side)) * min(a.f, b.f); s.up += .5 * over; s.far += 1.1 * over; } return s; }
