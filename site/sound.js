// Sound engine: synthesised interface sounds and the music player. Silent no-op until unlock().
const URL_MUSIC = 'assets/power.mp3';
const BEAT0 = .234, BAR = 1.5, HALF = BAR / 8, BARS = 19, FADE = .005;
const clamp = (x, a, b) => Math.min(b, Math.max(a, +x || 0));
const vary = (x, a = .06) => x * (1 + (Math.random() * 2 - 1) * a);

let ctx, ui, uiOut, kickOut, lp, hp, an, noise, bytes, shape;
let mute = false;
try { mute = localStorage.getItem('mute') === '1'; } catch { }

const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
const biquad = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };

function build() {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = .003; comp.release.value = .12;
  uiOut = gain(mute ? 0 : 1, ctx.destination);
  comp.connect(gain(.62, uiOut)); // trim: the compressor adds its own make-up gain
  ui = gain(1, comp);

  // the analyser is a side tap, so a muted kick still drives the animation
  an = ctx.createAnalyser();
  an.fftSize = 512; an.smoothingTimeConstant = .55; an.minDecibels = -70; an.maxDecibels = -10;
  bytes = new Uint8Array(an.frequencyBinCount);
  kickOut = gain(mute ? 0 : 1, ctx.destination);
  hp = biquad('highpass', 10, -3, ctx.destination); hp.connect(an);
  lp = biquad('lowpass', 20000, -3, hp);

  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  shape = Float32Array.from({length: 1024}, (_, i) => Math.tanh((i / 511.5 - 1) * 4));
}

export function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC(); build(); applyFilter();
    }
    if (ctx.state !== 'running') ctx.resume?.()?.catch(() => { });
  } catch { }
}

export const muted = () => mute;
export function setMuted(on) {
  mute = !!on;
  try { localStorage.setItem('mute', mute ? '1' : '0'); } catch { }
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const g of [uiOut.gain, kickOut.gain]) {
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(mute ? 0 : 1, t + .06);
  }
}

// ---------------------------------------------------------------- interface sounds
function env(t, peak, dur, to, attack = .001) {
  const g = gain(0, to);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  return g;
}
function hit(t, type, f, q, peak, dur, attack) {
  const s = ctx.createBufferSource(); s.buffer = noise;
  const b = biquad(type, f, q, env(t, peak, dur, out, attack));
  s.connect(b); s.start(t, Math.random() * .5, dur + .02);
  return b;
}
function ping(t, f, peak, dur, f2) {
  const o = ctx.createOscillator(); o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * .7);
  o.connect(env(t, peak, dur, out)); o.start(t); o.stop(t + dur + .02);
}
const LEVEL = {detent: 2, relay: 2.2, slide: 2.5, latch: 1.2, tick: 1.8, done: .55, wheel: 3, lamp: 2};
const last = {}, buses = {};
let out; // bus of the sound being scheduled
function sfx(name, gap, fn) {
  if (!ctx || mute) return;
  try {
    const now = performance.now();
    if (gap && now - (last[name] ?? -1e9) < gap) return;
    last[name] = now; out = buses[name] ||= gain(LEVEL[name], ui);
    fn(ctx.currentTime + .002);
  } catch { }
}

export const detent = (speed = 0) => sfx('detent', 25, t => {
  const s = clamp(speed, 0, 1);
  hit(t, 'bandpass', vary(3400 + 900 * s), 2.5, vary(.34 + .1 * s), .014);
  ping(t, vary(1850 + 300 * s, .03), vary(.05), .022);
  ping(t, vary(320), .06, .018);
});
export const relay = on => sfx('relay', 0, t => {
  const k = on ? 1 : .76;
  hit(t, 'highpass', vary(2800 * k), .7, .22, .008);
  hit(t + .006, 'lowpass', vary(900 * k), 1, .3, .05);
  ping(t + .006, vary(150 * k), .24, .11, 62 * k);
  ping(t + .008, vary(640 * k, .01), .035, .26);
  ping(t + .008, vary(1765 * k, .01), .014, .16);
});
export const slide = (dir = 1) => sfx('slide', 0, t => {
  const [a, b] = dir < 0 ? [2100, 1000] : [1000, 2100];
  const f = hit(t, 'bandpass', vary(a), 3, .16, .25, .07).frequency;
  f.setValueAtTime(vary(a), t); f.exponentialRampToValueAtTime(vary(b), t + .23);
  hit(t, 'lowpass', vary(260), .7, .14, .25, .08);
  hit(t + .225, 'bandpass', vary(2600), 3, .12, .018);
});
export const latch = () => sfx('latch', 0, t => {
  hit(t, 'bandpass', vary(2400), 2, .22, .012);
  hit(t + .028, 'bandpass', vary(3100), 1.5, .38, .022);
  ping(t + .028, vary(210), .2, .07, 120);
  ping(t + .03, vary(1450, .015), .03, .11);
});
const tap = (t, f, v) => { hit(t, 'highpass', vary(f), .8, vary(v), .009); ping(t, vary(f * .55), v * .12, .014); };
export const tick = () => sfx('tick', 25, t => tap(t, 4200, .2));
export const done = () => sfx('done', 0, t => { tap(t, 3200, .3); tap(t + .095, 4000, .34); });
export const wheel = (speed = 0) => sfx('wheel', 25, t => {
  const s = clamp(speed, 0, 1);
  hit(t, 'bandpass', vary(1300 + 500 * s), 4, vary(.4 + .1 * s), .024);
  ping(t, vary(230 + 40 * s), .14, .045, 160);
});
export const lamp = () => sfx('lamp', 25, t => {
  hit(t, 'highpass', vary(3500), .7, .18, .006);
  hit(t + .004, 'lowpass', vary(500), 1, .2, .035);
  ping(t + .005, vary(5200, .02), .018, .09);
  ping(t + .005, vary(2350, .02), .014, .12);
});

let kickEnd = 0, tune = 0;
export function kick() {
  if (!ctx) return;
  try {
    const t = ctx.currentTime + .002, end = t + .35;
    const o = ctx.createOscillator(), drive = gain(0), ws = ctx.createWaveShaper(), amp = gain(0);
    o.frequency.setValueAtTime(vary(260, .03), t);
    o.frequency.exponentialRampToValueAtTime(58, t + .09);
    o.frequency.exponentialRampToValueAtTime(42, end);
    drive.gain.setValueAtTime(1.6, t); drive.gain.exponentialRampToValueAtTime(.25, end);
    ws.curve = shape; ws.oversample = '2x';
    amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(.55, t + FADE);
    amp.gain.setValueAtTime(.55, t + .12); amp.gain.exponentialRampToValueAtTime(.001, end);
    const tone = biquad('lowpass', 4200, 0);
    o.connect(drive).connect(ws).connect(amp).connect(tone);
    tone.connect(kickOut); tone.connect(an);
    o.start(t); o.stop(end + .02);
    o.onended = () => tone.disconnect();
    kickEnd = end + .1;
  } catch { }
}

// ---------------------------------------------------------------- music
let buf, loading, on = false, offset = 0, bar = null, div = 1;
let segs = []; // [current] or [current, scheduled next]

function load() {
  return loading ||= (async () => {
    const r = await fetch(URL_MUSIC);
    if (!r.ok) throw new Error(`${URL_MUSIC}: ${r.status}`);
    const off = new OfflineAudioContext(2, 1, 48000); // decodes without a gesture
    return buf = await off.decodeAudioData(await r.arrayBuffer());
  })().catch(e => { loading = null; throw e; });
}

// song time of a segment at context time T (every source loops: a bar, or the whole song)
function at(s, T) {
  const raw = s.from + Math.max(0, T - s.t0);
  return raw < s.end ? raw : s.start + (raw - s.start) % (s.end - s.start);
}
function current() {
  if (segs[1] && ctx.currentTime >= segs[1].t0) segs.shift();
  return segs[0];
}
// drop a scheduled switch and let the current source run on
function unschedule() {
  const s = current();
  if (!segs[1]) return s;
  const next = segs.pop();
  next.src.stop(); next.g.disconnect();
  s.g.gain.cancelScheduledValues(next.t0); // drops its fade-out only
  s.src.stop(ctx.currentTime + 1e6);
  return s;
}
// crossfade to a new source at context time T
function jump(T, from, start = 0, end = buf.duration) {
  const old = unschedule();
  const src = ctx.createBufferSource(), g = gain(0, lp);
  src.buffer = buf; src.loop = true; src.loopStart = start; src.loopEnd = end;
  src.connect(g);
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(1, T + FADE);
  src.start(T, from);
  src.onended = () => g.disconnect();
  if (old) {
    old.g.gain.setValueAtTime(1, T); old.g.gain.linearRampToValueAtTime(0, T + FADE);
    old.src.stop(T + FADE);
  }
  segs.push({src, g, t0: T, from, start, end});
}
const soon = () => ctx.currentTime + .01;
// next half beat of the running source, as a context time
function grid() {
  const T = soon(), s = current(), pos = at(s, T);
  let d = BEAT0 + Math.ceil((pos - BEAT0) / HALF) * HALF - pos;
  if (d < .001) d += HALF;
  return T + d;
}
const barStart = b => BEAT0 + b * BAR;
function begin() {
  if (!on || !buf || segs.length) return;
  if (bar === null) jump(soon(), offset);
  else jump(soon(), barStart(bar), barStart(bar), barStart(bar) + BAR * div);
}
function halt() {
  if (!segs.length) return;
  const s = unschedule(), now = ctx.currentTime;
  offset = at(s, now);
  s.g.gain.cancelScheduledValues(now); s.g.gain.setValueAtTime(s.g.gain.value, now);
  s.g.gain.linearRampToValueAtTime(0, now + FADE); s.src.stop(now + FADE);
  segs = [];
}
function applyFilter() {
  if (!ctx) return;
  const x = tune, t = ctx.currentTime;
  const q = -3 + 9 * Math.min(1, Math.abs(x) * 3);
  lp.frequency.setTargetAtTime(x < 0 ? 20000 * (120 / 20000) ** -x : 20000, t, .03);
  hp.frequency.setTargetAtTime(x > 0 ? 10 * (4000 / 10) ** x : 10, t, .03);
  lp.Q.setTargetAtTime(x < 0 ? q : -3, t, .03);
  hp.Q.setTargetAtTime(x > 0 ? q : -3, t, .03);
}
const active = () => !!ctx && (segs.length > 0 || ctx.currentTime < kickEnd);

export const track = {
  load,
  async peaks(n) {
    await load();
    const chans = Array.from({length: buf.numberOfChannels}, (_, c) => buf.getChannelData(c));
    const out = Array.from({length: n}, (_, i) => {
      const a = Math.floor(i * buf.length / n), b = Math.floor((i + 1) * buf.length / n);
      let m = 0;
      for (const d of chans) for (let j = a; j < b; j++) m = Math.max(m, Math.abs(d[j]));
      return m;
    });
    const top = out.reduce((a, b) => Math.max(a, b), 0) || 1;
    return out.map(v => v / top);
  },
  play() {
    if (!ctx || on) return;
    unlock(); on = true;
    if (buf) begin(); else load().then(() => { if (on && !segs.length) begin(); }, () => { on = false; });
  },
  stop() {
    if (!ctx) return;
    halt(); on = false; bar = null; div = 1;
  },
  get playing() { return on; },
  get position() {
    if (!buf) return 0;
    return (segs.length ? at(current(), ctx.currentTime) : offset) / buf.duration;
  },
  // leaves any loop
  seek(x) {
    if (!ctx) return;
    const f = clamp(x, 0, .9999);
    bar = null; div = 1;
    if (!buf) { load().then(() => { offset = f * buf.duration; if (segs.length) jump(soon(), offset); }, () => { }); return; }
    offset = f * buf.duration;
    if (segs.length) jump(soon(), offset);
  },
  loop(b) {
    if (!ctx) return;
    if (b === null || b === undefined) {
      if (bar === null) return;
      bar = null; div = 1;
      if (segs.length) { unschedule(); const T = soon(); jump(T, at(current(), T)); }
      return;
    }
    bar = Math.round(clamp(b, 0, BARS - 1));
    if (!segs.length) { if (on) return; this.play(); return; }
    unschedule();
    const a = barStart(bar);
    jump(grid(), a, a, a + BAR * div);
  },
  get loopBar() { return bar; },
  roll(d) {
    if (!ctx || bar === null || ![1, .5, .25, .125].includes(d) || d === div) return;
    div = d;
    if (!segs.length) return;
    const a = barStart(bar), len = BAR * d, running = current();
    // a launch still waiting for its beat keeps its time and takes the new length
    if (segs[1] && running.start !== a) return jump(segs[1].t0, a, a, a + len);
    unschedule();
    const T = grid(), phase = Math.max(0, at(current(), T) - a) % len;
    jump(T, a + (phase > len - .001 ? 0 : phase), a, a + len);
  },
  filter(x) {
    if (!ctx) return;
    tune = clamp(x, -1, 1); applyFilter();
  },
  bass() {
    if (!active()) return 0;
    an.getByteFrequencyData(bytes);
    const top = Math.max(1, Math.floor(340 / (ctx.sampleRate / an.fftSize)));
    let s = 0;
    for (let i = 0; i <= top; i++) s += bytes[i];
    return (s / ((top + 1) * 255)) ** 3;
  },
  spectrum(out) {
    if (!active()) return out.fill(0);
    an.getByteFrequencyData(bytes);
    const hz = ctx.sampleRate / an.fftSize, f = i => 50 * 320 ** (i / out.length) / hz;
    for (let i = 0; i < out.length; i++) {
      const a = f(i), b = Math.min(f(i + 1), bytes.length - 1), k = Math.floor((a + b) / 2);
      let v = 0;
      if (b - a < 1) v = bytes[k] + (bytes[k + 1] - bytes[k]) * ((a + b) / 2 - k);
      else for (let j = Math.floor(a); j <= b; j++) v = Math.max(v, bytes[j]);
      out[i] = v / 255;
    }
    return out;
  },
};
