// How much of the picture a computer gets. The time its graphics chip takes for one picture says what a whole one would take, and that says at once how much of it fits. Nothing is tried out step by step while a visitor waits.
const {min, max, sqrt, floor} = Math, LEVELS = [1, .96, .94, .93];      // what is left of the cost at each level (see LEVEL in device.js)
/** The share of a whole picture that this level and this sharpness cost. A fifth of the work does not depend on how many points are drawn. */
export const cost = (level, scale) => LEVELS[max(0, level)] * (.2 + .8 * scale * scale);
/** Milliseconds for one picture, on a screen that shows a new one every `beat` ms: as many of its steps as fit into a 60th of a second, less a fifth, which belongs to the rest of the page. */
export const roomFor = beat => .8 * beat * max(1, floor(16.9 / beat));
/** The level and the sharpness with which a picture that would take `full` ms as a whole fits into `room` ms: effects go first, points last. */
export function plan(full, room) {
  for (let level = 0; level < 3; level++) if (full * LEVELS[level] <= room) return [level, 1];
  return [3, min(1, max(.45, sqrt(max(0, room / (full * LEVELS[3]) - .2) / .8)))];
}
/** Listens to the screen from now on. The answer is a function that says how long one of its steps takes; a slow page only makes some steps longer. */
export function listen(n = 120) {
  const gaps = []; let last = 0; const step = t => { if (last) gaps.push(t - last); last = t; if (gaps.length < n) requestAnimationFrame(step); }; requestAnimationFrame(step);
  return () => min(16.7, [...gaps].sort((a, b) => a - b)[gaps.length / 5 | 0] || 16.7);
}
