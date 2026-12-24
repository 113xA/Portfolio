// Round amber dot display of the 3D device. No imports, no DOM: it only fills a brightness buffer.

export const COLS = 23, ROWS = 27;

const CW = .042, CH = .036, RAD = .47;
const inside = (c, r) => Math.hypot((c - 11) * CW, (r - 13) * CH) < RAD;
const MASK = Uint8Array.from({ length: COLS * ROWS }, (_, i) => +inside(i % COLS, (i / COLS) | 0));

// 5x7 font, one byte per column, bit 0 is the top row
const FONT = {
  0: '3E5149453E', 1: '00427F4000', 2: '4261514946', 3: '2141454B31', 4: '1814127F10',
  5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E',
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941',
  F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '00417F4100', J: '2040413F01',
  K: '7F08142241', L: '7F40404040', M: '7F020C027F', N: '7F0408107F', O: '3E4141413E',
  P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101',
  U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807',
  Z: '6151494543', x: '4428102844', '.': '6060', '!': '5F', ' ': '000000',
};
const bytes = (hex) => Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16));
const GLYPHS = {};
for (const k in FONT) GLYPHS[k] = bytes(FONT[k]);

function strip(text) {
  const cols = [];
  for (const ch of text) cols.push(...GLYPHS[ch], 0);
  return Uint8Array.from(cols);
}
const MESSAGE = strip('ALEXANDRE VERRECHIA');

// 3x5 digits for the running score, row by row
const SMALL = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001',
  '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];

const SCROLL_SPEED = 18;                 // columns per second
const IDLE = 9;                          // seconds
const BALL_RAD = .43;                    // the ball centre stays inside this circle
const PAD_ROW = 23;
const PLANE = (PAD_ROW - 1 - 13) * CH;   // ball height at which it meets the paddle
const SPEED0 = 9 * .04, SPEED_MAX = 18 * .04;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function createScreen({ calm = false } = {}) {
  const data = new Uint8Array(COLS * ROWS);
  const bars = new Float32Array(21);
  const events = [];

  let mode = '';
  let fade = 0, dirty = false;
  let t = 0, age = 0, idle = 0, level = 0;
  let hasPointer = false, px = 11, py = 13;
  let eyeX = 0, eyeY = 0, blinkIn = 3, blink = 0, gape = 0;
  // pong: position and velocity in the same units as CW / CH, centre at 0,0
  let state = 'ready', stateT = 0, bx = 0, by = 0, vx = 0, vy = 0, speed = SPEED0, score = 0, bounces = 0, pad = 11, padTo = 11;

  function emit(name) { if (events.length < 16) events.push(name); }

  function put(c, r, v) {
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
    const i = r * COLS + c;
    if (MASK[i] && v > data[i]) data[i] = v;
  }

  function columns(src, x, y, v) {
    for (let i = 0; i < src.length; i++) {
      const c = x + i;
      if (c < 0 || c >= COLS) continue;
      for (let b = 0; b < 7; b++) if (src[i] & (1 << b)) put(c, y + b, v);
    }
  }

  function number(n, large, y, v) {
    let len = 1;
    for (let m = n; m >= 10; m = (m / 10) | 0) len++;
    const w = large ? 6 : 4;
    let x = 11 - ((len * w - 1) >> 1) + (len - 1) * w;
    for (let k = 0; k < len; k++, x -= w, n = (n / 10) | 0) {
      const d = n % 10;
      if (large) columns(GLYPHS[d], x, y, v);
      else for (let i = 0; i < 15; i++) if (SMALL[d].charCodeAt(i) === 49) put(x + (i % 3), y + ((i / 3) | 0), v);
    }
  }

  function start(next) {
    mode = next;
    age = 0; idle = 0; dirty = true;
    if (next === 'face') { eyeX = eyeY = 0; blink = 0; blinkIn = 1.5 + Math.random() * 2; gape = .6; }
    if (next === 'meter') bars.fill(0);
    if (next === 'game') { state = 'ready'; stateT = 0; score = 0; pad = padTo = 11; }
    if (calm) fade = next ? 1 : 0;
    if (!next && calm) data.fill(0);
  }

  function serve() {
    state = 'play'; stateT = 0; score = 0; bounces = 0; speed = SPEED0;
    bx = (pad - 11) * CW; by = PLANE;
    const a = (Math.random() < .5 ? -1 : 1) * (.25 + Math.random() * .35);
    vx = Math.sin(a) * speed; vy = -Math.cos(a) * speed;
  }

  function wall() {
    const d = Math.hypot(bx, by);
    if (d <= BALL_RAD) return;
    const nx = bx / d, ny = by / d;
    bx = nx * BALL_RAD; by = ny * BALL_RAD;
    if (vx * nx + vy * ny <= 0) return;
    let ux = vx / speed, uy = vy / speed;
    const dot = ux * nx + uy * ny;
    ux -= 2 * dot * nx; uy -= 2 * dot * ny;
    // never skim along the edge: leave it at 60 degrees from the inward normal at most
    if (-(ux * nx + uy * ny) < .5) {
      const side = ux * -ny + uy * nx < 0 ? -.866 : .866;
      ux = -.5 * nx - side * ny;
      uy = -.5 * ny + side * nx;
    }
    // no flat ping-pong, and the top half always sends the ball down
    if (by < 0 || Math.abs(uy) < .45) {
      uy = (by < 0 || uy > 0 ? 1 : -1) * Math.max(Math.abs(uy), .45);
      ux = (ux < 0 ? -1 : 1) * Math.sqrt(1 - uy * uy);
      if (ux * nx + uy * ny > 0) ux = -ux;
    }
    // a billiard in a circle can orbit above the paddle for ever: the second wall hit in a row aims down at it
    if (++bounces >= 2) {
      const ax = (Math.random() - .5) * .4 - bx, ay = PLANE - by, len = Math.hypot(ax, ay) || 1;
      ux = ax / len; uy = ay / len;
    }
    vx = ux * speed; vy = uy * speed;
    emit('wall');
  }

  function play(dt) {
    pad += (padTo - pad) * Math.min(1, dt * 20);
    stateT += dt;
    if (state === 'miss') {
      if (stateT >= 2) { state = 'ready'; stateT = 0; }
      return;
    }
    if (state !== 'play') return;
    const before = by;
    bx += vx * dt; by += vy * dt;
    if (vy > 0 && before <= PLANE && by >= PLANE) {
      const off = (bx / CW + 11 - pad) / 3;
      if (Math.abs(off) <= 1) {
        score++;
        bounces = 0;
        speed = Math.min(SPEED_MAX, speed * 1.05);
        const a = clamp(off * .85 + (Math.random() - .5) * .25, -1, 1);
        vx = Math.sin(a) * speed; vy = -Math.cos(a) * speed;
        by = PLANE;
        emit(score % 5 ? 'hit' : 'point');
      } else {
        state = 'miss'; stateT = 0;
        emit('miss');
        return;
      }
    }
    wall();
  }

  function drawName() {
    const s = Math.floor(age * SCROLL_SPEED);
    if (s < MESSAGE.length + COLS) columns(MESSAGE, COLS - s, 10, 255);
  }

  function drawEye(cx) {
    const x = cx + Math.round(eyeX), y = 9 + Math.round(eyeY);
    if (blink > 0) { for (let i = -1; i <= 2; i++) put(x + i, y, 220); return; }
    for (let j = -2; j <= 2; j++)
      for (let i = -1; i <= 2; i++)
        if (!((i === -1 || i === 2) && (j === -2 || j === 2))) put(x + i, y + j, 255);
  }

  function drawFace() {
    drawEye(6);
    drawEye(15);
    const open = Math.max(level, Math.min(1, gape * 2.5));
    for (let i = -5; i <= 5; i++) {
      const bend = 1 - (i * i) / 30;
      const top = 17 + Math.round(3 * bend - 1);
      const bottom = top + Math.round(open * 4 * bend);
      for (let r = top; r <= bottom; r++) put(11 + i, r, r === top || r === bottom ? 255 : 60);
    }
  }

  function drawMeter(dt) {
    for (let i = 0; i < 21; i++) {
      const goal = clamp(.2 + .12 * Math.sin(t * 2.1 + i * .7) + .08 * Math.sin(t * 3.7 - i * 1.3)
        + level * (.35 + .45 * Math.abs(Math.sin(i * 1.7 + t * 6))), 0, 1);
      bars[i] += (goal - bars[i]) * Math.min(1, dt * (goal > bars[i] ? 25 : 6));
      const dx = (i - 10) * CW;
      const room = Math.min(10, Math.floor(Math.sqrt(RAD * RAD - dx * dx) / CH - .01));
      const h = Math.round(bars[i] * room);
      for (let j = -h; j <= h; j++) put(i + 1, 13 + j, j === h || j === -h ? 255 : 120);
    }
  }

  function drawGame() {
    const paddle = Math.round(pad);
    for (let i = -2; i <= 2; i++) put(paddle + i, PAD_ROW, 220);
    if (state === 'miss') {
      number(score, true, 10, 255);
      if (!calm && stateT < .3) {
        const v = Math.round(200 * (1 - stateT / .3));
        for (let i = 0; i < data.length; i++) if (MASK[i] && v > data[i]) data[i] = v;
      }
      return;
    }
    number(score, false, 4, 70);
    let c = pad, r = PAD_ROW - 1;
    let v = calm || Math.sin(stateT * 6) > -.3 ? 255 : 90;   // waiting for a tap
    if (state === 'play') { c = bx / CW + 11; r = by / CH + 13; v = 255; }
    const c0 = Math.floor(c), r0 = Math.floor(r), fc = c - c0, fr = r - r0;
    // square root keeps the ball from looking dim between two cells
    put(c0, r0, Math.round(v * Math.sqrt((1 - fc) * (1 - fr))));
    put(c0 + 1, r0, Math.round(v * Math.sqrt(fc * (1 - fr))));
    put(c0, r0 + 1, Math.round(v * Math.sqrt((1 - fc) * fr)));
    put(c0 + 1, r0 + 1, Math.round(v * Math.sqrt(fc * fr)));
  }

  return {
    data,
    events,
    get on() { return fade * fade * (3 - 2 * fade); },
    get mode() { return mode; },

    tap(c, r) {
      idle = 0; dirty = true;
      if (mode === 'game') {
        if (state === 'ready') {
          if (Number.isFinite(c)) pad = padTo = clamp(c, 6, 16);
          serve();
        }
        return;
      }
      start(mode === '' ? 'name' : mode === 'name' ? 'face' : mode === 'face' ? 'meter' : 'game');
    },

    /** Straight to one programme. */
    show(name) { idle = 0; dirty = true; start(name); },

    point(c, r) {
      if (!Number.isFinite(c) || !Number.isFinite(r)) { hasPointer = false; return; }
      hasPointer = true;
      px = c; py = r;
      padTo = clamp(c, 6, 16);
      idle = 0;
    },

    beat(v) {
      if (v > level) level = Math.min(1, v);
    },

    off() {
      if (mode) start('');
    },

    tick(dt) {
      dt = dt > 0 ? Math.min(dt, .05) : 0;
      t += dt;
      level = Math.max(0, level - dt * 2.5);

      if (mode) {
        age += dt;
        idle = mode === 'game' && hasPointer ? 0 : idle + dt;
        const done = mode === 'name' && age >= (MESSAGE.length + COLS) / SCROLL_SPEED + .15;
        if (done || idle >= IDLE) start('');
      }

      if (!mode) {
        const changed = dirty || fade > 0;
        dirty = false;
        fade = calm ? 0 : Math.max(0, fade - dt / .25);
        if (fade === 0 && changed) data.fill(0);   // the last picture stays while it fades out
        return changed;
      }

      fade = calm ? 1 : Math.min(1, fade + dt / .25);
      dirty = false;

      if (mode === 'face') {
        const k = Math.min(1, dt * 12);
        eyeX += ((hasPointer ? clamp((px - 11) / 4, -2, 2) : 0) - eyeX) * k;
        eyeY += ((hasPointer ? clamp((py - 13) / 6, -1.4, 1.4) : 0) - eyeY) * k;
        gape = Math.max(0, gape - dt);
        blink = Math.max(0, blink - dt);
        blinkIn -= dt;
        if (blinkIn <= 0) { blink = .14; blinkIn = 2 + Math.random() * 3; }
      } else if (mode === 'game') play(dt);

      data.fill(0);
      if (mode === 'name') drawName();
      else if (mode === 'face') drawFace();
      else if (mode === 'meter') drawMeter(dt);
      else drawGame();
      return true;
    },
  };
}
