// The sound of the studio: a machine room, played live from short recordings of real machines (tape machine, geared motor, fan, contactors, sheet metal). No music.
// It only listens to numbers (see tell): how fast the page scrolls, how far the device is open and how fast it moves, which part stands in front, day or night.
import { CUTS, FAR } from './cuts.js?v=7719f6cc8e';
import { TAPS } from './taps.js?v=7719f6cc8e';
const {abs, min, max, random, exp} = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, any = (a, b) => a + (b - a) * random(), one = a => a[random() * a.length | 0];
const URL = 'assets/studio.mp3?v=2';

// what is heard at each part, on top of the motor hum of the room: ventilation, lamps on their transformer, tape hiss of an amplifier, a drive that idles
const PART = {
  front: {bed: 1, fan: .25, buzz: 0, hiss: 0, idle: 0}, code: {bed: .7, fan: 1, buzz: 0, hiss: 0, idle: 0}, study: {bed: .8, fan: .2, buzz: 0, hiss: 0, idle: 1},
  axiom: {bed: 1.15, fan: .1, buzz: 0, hiss: 1, idle: 0}, fest: {bed: .8, fan: .4, buzz: 1, hiss: 0, idle: 0}, past: {bed: .85, fan: .6, buzz: 0, hiss: .2, idle: 0}, shell: {bed: 1, fan: .7, buzz: 0, hiss: 0, idle: 0}
};
export const MIX = {bed: [.155, .20], fan: [.13, .08], buzz: .050, hiss: .045, idle: .085, motor: .24, rail: .22, reel: .17, far: .22};      // [by day, by night]; all loops are recorded at the same loudness

/** A concrete hall with metal in it, one second long. */
export function room(ctx) {
  const n = ctx.sampleRate * 1.25 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; low += (random() * 2 - 1 - low) * lerp(.60, .12, clamp(t / .6)); d[i] = t < .014 ? 0 : low * exp(-t * 5.6) * .8; } for (const [t, k] of [[.009, .55], [.0167, .45], [.0251, .36], [.0373, .30], [.0522, .22], [.0711, .15]]) d[(t * (1 + c * .07)) * ctx.sampleRate | 0] += k * (c ^ (t > .03) ? -1 : 1); }
  const v = ctx.createConvolver(); v.buffer = b; return v;
}

/** The charged kick goes off like a detonation in a large concrete hall. Everything is in one impulse, 2.5 s long: walls that answer left and right, highs that die first, a low rumble that stays in the middle and lasts, and a sound that opens to both sides while the ring of light runs over the floor. */
export function createBlast(ctx, to, small, seed = 215) {      // small: the speaker of a phone, which has no low rumble: there the tail stays a little higher. seed: always the same noise, chosen so that none of the 31 kicks clips; with another one the peak can be twice as high
  const rate = ctx.sampleRate, n = rate * 2.6 | 0, b = ctx.createBuffer(2, n, rate), noise = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1, L = b.getChannelData(0), R = b.getChannelData(1), pole = f => 1 - exp(-2 * Math.PI * f / rate);
  const WALLS = [[.071, .9, .35], [.113, .35, .8], [.187, .7, .2], [.268, .15, .6], [.405, .4, .12], [.560, .1, .32]];      // [after how long, how much on the left, on the right]
  const low = small ? 260 : 95, aLow = pole(low), lift = Math.sqrt(1 / aLow); let l = 0, r = 0, m1 = 0, m2 = 0, a = 0, wide = 0, close = 1, high = 0, deep = 0, gl = 0, gr = 0;
  for (let i = 0; i < n; i++) {
    if (!(i & 31)) {      // the slow curves: once every 32 samples is enough
      const t = i / rate, end = clamp((2.6 - t) / .3); a = pole(lerp(small ? 650 : 220, 6500, exp(-t * 3.4))); wide = 1 - exp(-t * 9); close = Math.sqrt(1 - wide * wide); high = t < .012 ? 0 : exp(-t * 3.7) * end / Math.sqrt(a); deep = clamp(t / .09) * exp(-t * 1.9) * end * lift; gl = gr = 1;
      for (const [at, kl, kr] of WALLS) if (t >= at) { const k = exp(-(t - at) / .022) * 5; gl += k * kl; gr += k * kr; }
    }
    const both = noise() * close; l += (both + noise() * wide - l) * a; r += (both + noise() * wide - r) * a; m1 += (noise() - m1) * aLow; m2 += (m1 - m2) * aLow;
    const mid = m2 * deep * .5; L[i] = l * high * gl * .9 + mid; R[i] = r * high * gr * .9 + mid;
  }
  const hall = ctx.createConvolver(), back = ctx.createGain(), g = back.gain; hall.buffer = b; g.value = 0; hall.connect(back); back.connect(to);
  /** from: the kick, t: when it hits, k: how far the device was charged, len: how long the kick itself is */
  return (from, t, k, len) => { const full = (small ? 1.43 : .975) * k * k; from.connect(hall); g.cancelScheduledValues(t); g.setTargetAtTime(full * .45, t, .004); g.setTargetAtTime(full, t + len * .55, len * .18); };      // the hall steps back while the kick itself sounds, and comes forward as it ends
}

let raw = null, fetching = null, more = null;
/** Fetches and unpacks one file of recordings; a hard click at its front shows where it really begins, because browsers leave a different silence at the start of an MP3. */
async function unpack(url, cuts, into) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const b = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await r.arrayBuffer()), d = b.getChannelData(0), end = b.sampleRate * .16; let top = 0, at = 0; for (let i = 0; i < end; i++) if (abs(d[i]) > top) { top = abs(d[i]); at = i; }
  for (const n in cuts) { const [a, l] = cuts[n], from = Math.round(at + (a - .05) * b.sampleRate), len = Math.round(l * b.sampleRate), c = new AudioBuffer({numberOfChannels: b.numberOfChannels, length: len, sampleRate: b.sampleRate}); for (let k = 0; k < b.numberOfChannels; k++) c.copyToChannel(b.getChannelData(k).subarray(from, from + len), k); into[n] = c; }
  return into;
}
export function load() { return fetching ||= Promise.all([unpack(URL, CUTS, {}), unpack('assets/taps.mp3?v=1', TAPS, {}).catch(() => ({}))]).then(([o, t]) => raw = {...o, ...t}).catch(e => { fetching = null; throw e; }); }
/** The far-away noises come second: nobody waits for them. */
const loadFar = () => more ||= unpack('assets/far.mp3?v=1', FAR, raw).catch(() => { more = null; });
export const loaded = () => !!raw;

export function createAmbiance(ctx, to, wet) {
  const gain = (v, ...outs) => { const g = ctx.createGain(); g.gain.value = v; outs.forEach(o => g.connect(o)); return g; };
  const biquad = (type, f, q, o) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(o); return b; };
  const main = gain(1, to), far = gain(1, wet), loops = gain(1, far), L = {};      // main: straight to the ear; far: by way of the room; loops: the part of the running machines in it; L: the loops that run
  const strip = (name, send, low) => { const g = gain(0, main, gain(send, loops)), f = biquad('lowpass', low, .5, g), s = ctx.createBufferSource(); s.buffer = raw[name]; s.loop = true; s.connect(f); s.start(0, random() * raw[name].duration); return L[name] = {g: g.gain, f: f.frequency, r: s.playbackRate}; };
  function begin() { strip('bed', .15, 1400); strip('fan', .2, 2600); strip('buzz', .5, 4200); strip('hiss', .1, 9000); strip('motor', .35, 2400); strip('rail', .6, 5200); strip('reel', .25, 3600); }

  /** One sound, once. v: loudness, rate: speed, x: left to right, dry and room: how much comes straight and by way of the room */
  function shot(name, {v = 1, rate = 1, x = 0, dry = 1, room = .3, out = main, low = 0} = {}) {
    if (!raw?.[name]) return; const s = ctx.createBufferSource(), g = gain(v), t = ctx.currentTime + .002; let o = g; s.buffer = raw[name]; s.playbackRate.value = rate; if (low) { o = biquad('lowpass', low, .5, g); } s.connect(o);
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : gain(1); if (p.pan) p.pan.value = x; g.connect(p); const a = gain(dry, out), b = gain(room, far); p.connect(a); p.connect(b); s.start(t); s.onended = () => { p.disconnect(); a.disconnect(); b.disconnect(); };
  }

  // Somewhere else in the building something happens: never at a fixed moment, never one of the last nine noises again, near or far, left or right
  function distant(k) {
    const all = Object.keys(raw[Object.keys(FAR)[0]] ? FAR : {far0: 0, far1: 0, far2: 0, far3: 0, far4: 0}).filter(n => !heard.includes(n)), n = one(all), near = random() ** 1.6; heard.push(n); if (heard.length > Math.min(9, all.length - 1)) heard.shift();
    shot(n, {v: MIX.far * lerp(.42, 1.25, near) * k, rate: any(.84, 1.10), x: any(-.95, .95), dry: 1, room: .35, low: lerp(750, 3600, near)});
    return any(5, 20);      // seconds until the next one
  }

  // Held, the device charges: its motor runs up, the fan follows, and the hum of the transformer comes through. All three stop just before the kick, so that it falls into silence
  let run_ = null; function charge(k) {
    if (!raw || !k && !run_) return; const t = ctx.currentTime;
    if (!run_) { const all = gain(matchMedia('(pointer: coarse)').matches ? .5 : 1, main, gain(.35, loops));      /* a phone plays louder and has a limiter: without this the kick would hardly rise above the hum */ run_ = {all}; for (const [n, low] of [['motor', 500], ['fan', 1200], ['buzz', 1800]]) { const g = gain(0, all), f = biquad('lowpass', low, .7, g), s = ctx.createBufferSource(); s.buffer = raw[n]; s.loop = true; s.connect(f); s.start(t, random() * raw[n].duration); run_[n] = {s, g, f}; } }
    const R = run_;
    if (k > 0) { const s = (n, g, r, f) => { R[n].g.gain.setTargetAtTime(g, t, .05); R[n].s.playbackRate.setTargetAtTime(r, t, .05); R[n].f.frequency.setTargetAtTime(f, t, .05); }; s('motor', .10 + .30 * k, .5 + 1.35 * k * k, 500 + 3300 * k * k); s('fan', .04 + .12 * k, .8 + .7 * k, 1200 + 3400 * k); s('buzz', .12 * k * k, .7 + .8 * k, 1800 + 4200 * k); return; }
    run_ = null; R.all.gain.setTargetAtTime(0, t, .012); for (const n of ['motor', 'fan', 'buzz']) R[n].s.stop(t + .12); setTimeout(() => R.all.disconnect(), 200);
  }

  const v = {scroll: 0, move: 0, rail: 0, wheel: 0}; let nextStill = 6, clock = 0, heard = [], stir = 1;      // stir: how much is going on. Left alone, the room grows quiet
  const to_ = (p, x, tau, t) => p.setTargetAtTime(x, t, tau);
  return {
    shot, charge, loops: loops.gain,
    /** s: {scroll: screens per second, move: how fast it opens (1: all of it in a second), rail: how fast a part is pulled, wheel: turns per second, open: 0 to 1, part, page: a chapter covers the device, day: 0 to 1}; dt: seconds since the last time */
    tell(s, dt, t = ctx.currentTime) {
      if (!raw) return; if (!L.bed) { begin(); setTimeout(loadFar, 1500); }
      clock += dt; for (const k in v) { const x = abs(s[k] || 0); v[k] += (x - v[k]) * (1 - exp(-dt * (x > v[k] ? 9 : 3.2))); if (v[k] < 1e-4) v[k] = 0; }      // heavy things start with a delay and run out slowly
      const p = PART[s.part] || PART.front, day = s.day, m = k => lerp(MIX[k][1], MIX[k][0], day), away = s.page ? .5 : 1, open = clamp(s.open); stir += (clamp(max(v.scroll / .6, v.move / .2, v.rail, v.wheel * 2)) - stir) * (1 - exp(-dt * (max(v.scroll, v.move, v.rail, v.wheel) > .1 ? 3 : .16))); const calm = lerp(.38, 1, stir), run = clamp(v.move / .55), tape = clamp(max(v.scroll / 2.4, v.wheel / 1.5)), slide = clamp(v.move / .8 + v.rail / 2.2), on = (x, k) => x > .012 ? x ** k : 0;
      to_(L.bed.g, calm * m('bed') * p.bed * lerp(.8, 1, open) * lerp(.7, 1, away), .35, t); to_(L.bed.f, lerp(700, 1700, open) * lerp(.8, 1.15, day) * lerp(.6, 1, away), .4, t);
      to_(L.fan.g, calm * m('fan') * p.fan * away, .5, t); to_(L.fan.r, 1 + .05 * open, .8, t); to_(L.buzz.g, calm * MIX.buzz * p.buzz * away, .12, t); to_(L.hiss.g, calm * MIX.hiss * p.hiss * away, .4, t);
      to_(L.motor.g, (MIX.motor * on(run, .6) + calm * MIX.idle * p.idle * (1 - run)) * away, .08, t); to_(L.motor.r, .62 + .70 * run + .12 * p.idle, .14, t); to_(L.motor.f, lerp(900, 3000, run), .15, t);
      to_(L.rail.g, MIX.rail * on(slide, 1.2) * away, .05, t); to_(L.rail.r, .8 + .35 * slide, .1, t);
      to_(L.reel.g, MIX.reel * on(tape, .9) * lerp(.8, 1, away), .07, t); to_(L.reel.r, .45 + .95 * tape, .16, t); to_(L.reel.f, lerp(900, 4600, tape), .14, t);      // the page runs on like tape
      if (clock > nextStill) nextStill = clock + distant(away * lerp(1, .55, max(tape, slide)));
    }
  };
}
