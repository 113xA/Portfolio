// Sound engine: the ambiance of the studio, the interface sounds, the kicks of the speaker and the music player. Nothing sounds before the first click.
import { createAmbiance, createBlast, room, load as loadStudio, loaded } from './ambiance.js?v=48fcd99a34';

const URL_MUSIC = 'assets/power.mp3';
export const KICKS = 31; const URL_KICKS = 'assets/kicks.mp3?v=1', STEP = .64, LONG = 60 / 155 * 1.5;      // 31 kicks behind each other, one every .64 s, each 1.5 beats long at 155 bpm
const LEVEL_AMB = 1, LEVEL_KICK = .62;
const FADE = .005;
const clamp = (x, a, b) => Math.min(b, Math.max(a, +x || 0));
const vary = (x, a = .06) => x * (1 + (Math.random() * 2 - 1) * a);

let ctx, ui, uiOut, kickOut, ambOut, duck, amb, music, an, bytes, shape;
let live = false, probe = null, timer = 0, outside = false, told = 0;      // live: the visitor has clicked, so the studio may be heard; probe: tells what the page is doing; outside: another player on the page is making music
let mute = false, studio = null, tap = null, heard = null;
try { mute = localStorage.getItem('mute') === '1'; } catch { }

const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
const biquad = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };

function build() {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = .003; comp.release.value = .12;
  // the small speaker of a phone needs about three times as much, and a limiter for the loudest clicks
  let out = ctx.destination; if (matchMedia('(pointer: coarse)').matches) { const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .16; lim.connect(ctx.destination); out = gain(2.4, lim); }
  uiOut = gain(mute ? 0 : 1, out);
  comp.connect(gain(.62, uiOut)); // trim: the compressor adds its own make-up gain
  ui = gain(1, comp);
  // the ambiance: fades in on its own, steps back under a kick, silent while music plays
  ambOut = gain(mute ? 0 : 1, out); duck = gain(1, ambOut); amb = gain(0, duck);
  const hall = room(ctx); hall.connect(gain(.8, duck));      // one hall for everything, so the small sounds stand in the same place as the machines
  studio = createAmbiance(ctx, amb, hall);

  // the analyser is a side tap, so a muted kick still drives the animation
  an = ctx.createAnalyser();
  an.fftSize = 512; an.smoothingTimeConstant = .55; an.minDecibels = -70; an.maxDecibels = -10;
  bytes = new Uint8Array(an.frequencyBinCount);
  kickOut = gain(mute ? 0 : 1, ctx.destination);
  tap = ctx.createAnalyser(); tap.fftSize = 256; tap.smoothingTimeConstant = .6; tap.minDecibels = -95; tap.maxDecibels = -32; heard = new Uint8Array(tap.frequencyBinCount); for (const o of [uiOut, ambOut, kickOut]) o.connect(tap);      // for the bars on the sound key
  music = gain(1, ctx.destination); music.connect(an); music.connect(tap);

  shape = Float32Array.from({length: 1024}, (_, i) => Math.tanh((i / 511.5 - 1) * 4));
}

export function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      try { ctx = new AC({latencyHint: 'interactive', sampleRate: 48000}); } catch { ctx = new AC(); } build();      // some sound cards run at 192 kHz: four times the work for nothing
      first = performance.now();
    }
    if (ctx.state !== 'running') ctx.resume?.()?.catch(() => { });
  } catch { }
}

/** Seconds between playing a sound and hearing it: a phone needs up to a fifth of a second. */
export const lag = () => ctx?.state === 'running' ? Math.min(.25, (ctx.outputLatency || ctx.baseLatency || 0)) : 0;
export const muted = () => mute, playing = () => live && !mute;

export function setMuted(on) {
  mute = !!on;
  try { localStorage.setItem('mute', mute ? '1' : '0'); } catch { }
  if (!ctx) return;
  const t = ctx.currentTime;
  if (!mute) wake();
  for (const g of [uiOut.gain, kickOut.gain, ambOut.gain]) {
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(mute ? 0 : 1, t + .06);
  }
}

// ---------------------------------------------------------------- the ambiance
/** The first click: from here on the studio is heard, unless the visitor has muted it. */
export function start(asked) {      // asked: with the sound key itself. Then an iPhone plays it like music, also with its silent switch on; otherwise the switch is respected, and the visitor's own music goes on
  if (mute) return;
  if (asked) try { navigator.audioSession.type = 'playback'; } catch { }
  if (!live || !ctx) {
    live = true; unlock(); const t = performance.now(); setTimeout(() => loadKicks().catch(() => { }), 900);
    loadStudio().then(() => { if (!quiet() && performance.now() - t < 4000) studio.shot('power', {v: .5, room: .35, out: ambOut}); }).catch(() => { });      // the studio is switched on: two contactors, then the drive runs up
  }
  wake();
}
export function follow(f) { probe = f; }
/** How loud lows, mids and highs are right now, each 0 to 1. */
export const levels = () => { if (!tap) return [0, 0, 0]; tap.getByteFrequencyData(heard); return [[0, 2], [2, 9], [9, 40]].map(([a, b]) => { let m = 0; for (let i = a; i < b; i++) m = Math.max(m, heard[i]); return m / 255; }); };
/** Fetches the recordings before they are needed, so that the first click is answered at once. */
export const prepare = () => { if (!mute && !navigator.connection?.saveData) loadStudio().catch(() => { }); };
export function other(on) { outside = !!on; }

const quiet = () => mute || document.hidden || on || outside;
function wake() {
  if (!live || !ctx || document.hidden) return;
  if (ctx.state !== 'running') ctx.resume?.()?.catch(() => { });
  tend();
}
const tend = () => { if (!timer) { told = performance.now(); rest = 0; timer = setInterval(beat, 50); } };
let up = 0, rest = 0;      // up: how loud the ambiance is, 0 to 1; rest: seconds without anything to hear
function beat() {
  const now = performance.now(), dt = Math.min(.25, (now - told) / 1000), hush = quiet(); told = now;
  up += ((hush ? 0 : 1) - up) * (1 - Math.exp(-dt * (hush ? 7 : now < first + 6000 ? .7 : 2.4))); if (hush && up < .002) up = 0;
  amb.gain.setTargetAtTime(up * LEVEL_AMB, ctx.currentTime, .06); studio.loops.setTargetAtTime(up * LEVEL_AMB, ctx.currentTime, .06);
  if (!hush && probe) try { studio.tell(probe(dt), dt); } catch { }
  rest = hush && !up && !on && ctx.currentTime > Math.max(kickEnd, tailEnd) ? rest + dt : 0;
  if (rest > 1.5 && (mute || document.hidden)) { clearInterval(timer); timer = 0; ctx.suspend?.()?.catch(() => { }); }      // muted or in the background: the whole engine sleeps
}
let first = 0;
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

// ---------------------------------------------------------------- interface sounds: real switches, lids, cassettes and clock teeth
const last = {}, pick = {}, any = (a, b) => a + (b - a) * Math.random();
function sfx(name, v, {gap = 0, n = 0, rate = 1, room = .3, low = 0, from = name, wander = .03} = {}) {      // n: how many versions there are, never the same one twice in a row; from: what was touched, it has its own pause and its own turn; wander: how far the pitch may stray
  if (!live || !ctx || mute || ctx.state !== 'running' || !loaded()) return;
  try {
    const now = performance.now(); if (gap && now - (last[from] ?? -1e9) < gap) return; last[from] = now;
    let id = name; if (n) { const k = pick[name] = ((pick[name] ?? 0) + 1 + (Math.random() * (n - 1) | 0)) % n; id += k; }
    studio.shot(id, {v: v * any(wander > .03 ? .72 : .86, 1), rate: rate * any(1 - wander, 1 + wander), room, low, out: ui});
  } catch { }
}
export const detent = (speed = 0) => sfx('tooth', .30 + .14 * clamp(speed, 0, 1), {gap: 28, n: 3, rate: 1.12 + .1 * clamp(speed, 0, 1), room: .15});
export const wheel = (speed = 0) => sfx('tooth', .34 + .14 * clamp(speed, 0, 1), {gap: 90, n: 3, rate: .82, room: .25});
export const relay = on => sfx(on ? 'on' : 'off', .62, {room: .45});
export const slide = (dir = 1) => sfx(dir < 0 ? 'out' : 'in', .42, {gap: 250, room: .3});
export const latch = () => sfx('shut', .50, {gap: 180, room: .5});      // the whole case has closed
export const unlatch = () => sfx('open', .42, {gap: 500, room: .5});
export const land = (i, speed = 1) => sfx('case', .20 + .20 * clamp(speed / 3, 0, 1), {gap: 30, n: 4, rate: 1.62 - .07 * i, room: .25, from: 'land'});      // one layer has met the next: small, and a little lower towards the back
export const tick = () => sfx('tick', .26, {gap: 1200, n: 3, room: .2});
/** Something on the device was touched: what it sounds like. */
/** One family of recordings for each material: [name, loudness, how it is played, how far the pitch may wander]. */
const FEEL = {
  // glass, plastic, paper
  glass: ['glass', .38, {gap: 40, n: 5, room: .25}, .07], led: ['plast', .58, {gap: 50, n: 4, room: .2}, .08], port: ['plast', .60, {gap: 50, n: 4, rate: .72, room: .2}, .06], scan: ['plast', .46, {gap: 200, n: 4, rate: 1.5, room: .15}, .04], sticker: ['paper', .62, {gap: 160, n: 3, room: .12}, .08],
  // steel: screws, rods, sockets, posts
  screw: ['thread', .50, {gap: 120, n: 3, room: .2}, .07], screwdrop: ['drop', .44, {gap: 40, n: 4, room: .7}, .10], rod: ['rod', .34, {gap: 90, n: 4, room: .8}, .05], xlr: ['latch', .62, {gap: 90, n: 3, room: .2}, .06], post: ['knurl', .52, {gap: 90, n: 3, room: .2}, .08], fuse: ['knurl', .50, {gap: 90, n: 3, rate: .8, room: .2}, .06], cool: ['rod', .20, {gap: 200, n: 4, rate: 1.5, room: .8}, .12],
  // the casing, lids, rubber, air, concrete
  knock: ['case', .46, {gap: 100, n: 4, room: .45}, .07], pop: ['lid', .50, {gap: 200, n: 4, room: .35}, .06], wire: ['cable', .40, {gap: 110, n: 3, room: .15}, .10], vent: ['air', .55, {gap: 350, n: 3, room: .25}, .08], fan: ['air', .60, {gap: 350, n: 3, rate: .78, room: .3}, .06], floor: ['stone', .40, {gap: 160, n: 3, room: .5}, .08],
  plugout: ['plugout', .60, {n: 2, room: .3}, .05], plugin: ['plugin', .60, {n: 2, room: .35}, .05],
  // the game on the display
  hit: ['game', .30, {gap: 20, n: 3, room: .15}, .03], point: ['game', .40, {gap: 20, n: 3, rate: 1.4, room: .2}, .02], wall: ['game', .20, {gap: 20, n: 3, rate: .75, room: .15}, .03], miss: ['plast', .56, {n: 4, rate: .5, room: .3}, .03]
};
export const touch = (kind, v) => { if (kind === 'mains') return sfx(v === false ? 'rockoff' : 'rockon', .66, {room: .4}); const f = FEEL[kind]; if (f) sfx(f[0], f[1], {...f[2], from: kind, wander: f[3]}); };
export const lamp = on => sfx(on === false ? 'lampoff' : 'lampon', .42, {gap: 25, room: .35});

let kickEnd = 0, sprite = null, fetching = null, zero = 0, nth = -1, bag = [], voice = null;
function loadKicks() {
  return fetching ||= (async () => {
    const r = await fetch(URL_KICKS); if (!r.ok) throw new Error(`${URL_KICKS}: ${r.status}`);
    const b = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await r.arrayBuffer()), d = b.getChannelData(0);
    let i = 0; while (i < d.length && Math.abs(d[i]) < .02) i++;      // browsers leave a different silence at the start of an MP3: the first kick says where it really begins
    zero = Math.max(0, i / b.sampleRate - .001); return sprite = b;
  })().catch(e => { fetching = null; throw e; });
}
/** The visitor is near the speaker: its kicks are fetched, so the first press is already one of them. */
export const ready = () => { loadKicks().catch(() => { }); };
/** The next kick: any of the 31, in no order, and none again before all have been heard. */
const draw = () => { if (!bag.length) { bag = Array.from({length: KICKS}, (_, i) => i); for (let i = KICKS; --i;) { const j = Math.random() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag.at(-1) === nth) bag.reverse(); } return nth = bag.pop(); };
/** The speaker was pressed: a random kick, and which one it is (1 to 31). A new one cuts the one before. */
export function kick(v = 1, k = 0) {      // v: how loud; k: how far the device was charged. Above 0 it goes off like a detonation
  if (!ctx) return 0; tend();
  if (!sprite) { loadKicks().catch(() => { }); plain(k); return 0; } draw();
  try {
    const t = ctx.currentTime + .002, src = ctx.createBufferSource(), g = gain(0); src.buffer = sprite; src.connect(g); g.connect(kickOut); g.connect(an);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(LEVEL_KICK * v, t + .001);
    if (voice) { voice.gain.cancelScheduledValues(t); voice.gain.setValueAtTime(LEVEL_KICK, t); voice.gain.linearRampToValueAtTime(0, t + .006); }
    voice = g; src.onended = () => { g.disconnect(); if (voice === g) voice = null; };
    src.start(t, zero + nth * STEP, LONG + .01); kickEnd = t + LONG + .1; under(t, k ? 1.8 : LONG); if (k) boom(g, t, k, LONG);
  } catch { }
  return mute ? 0 : nth + 1;
}
let blast = null, tailEnd = 0;
/** The hall of the detonation. It is made while the device charges, so that the kick itself has nothing to wait for. */
const PICK = {1: 0, 3: 1.3}[/[?&]kick=([123])\b/.exec(location.search)?.[1]] ?? 1;      // to compare: ?kick=1 without the hall, 2 as it is, 3 with more of it
const hall = () => blast ||= createBlast(ctx, kickOut, matchMedia('(pointer: coarse)').matches);
function boom(from, t, k, len) { if (!PICK) return; hall()(from, t, k * Math.sqrt(PICK), len); tailEnd = t + len + 2.7; }
/** The device is held and charges, 0 to 1; 0: let go. */
export const charge = k => { if (live && ctx && loaded()) try { if (k) hall(); studio.charge(mute ? 0 : clamp(k, 0, 1)); } catch { } };
/** The output cable of the device is pulled: everything it plays is far away. */
export function unplug(on) { if (!ctx) return; for (const g of [ambOut.gain, kickOut.gain]) g.setTargetAtTime(mute ? 0 : on ? .10 : 1, ctx.currentTime, .03); }
const under = (t, len) => { const d = duck.gain; d.cancelScheduledValues(t); d.setTargetAtTime(.12, t, .008); d.setTargetAtTime(1, t + len * .7, .22); };      // the room steps back for a moment
function plain(k = 0) {      // the kicks are not loaded yet: a simple one, made on the spot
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
    under(t, k ? 1.8 : .35); if (k) boom(tone, t, k, .35);
  } catch { }
}

// ---------------------------------------------------------------- music
let buf, loading, on = false, offset = 0, seg = null; // seg: the source now playing

function load() {
  return loading ||= (async () => {
    const r = await fetch(URL_MUSIC);
    if (!r.ok) throw new Error(`${URL_MUSIC}: ${r.status}`);
    const off = new OfflineAudioContext(2, 1, 48000); // decodes without a gesture
    return buf = await off.decodeAudioData(await r.arrayBuffer());
  })().catch(e => { loading = null; throw e; });
}

const at = s => Math.min(buf.duration, s.from + Math.max(0, ctx.currentTime - s.t0));
function begin() {
  if (!on || !buf || seg) return;
  const src = ctx.createBufferSource(), g = gain(0, music), t0 = ctx.currentTime + .01, s = seg = {src, g, t0, from: offset};
  src.buffer = buf; src.connect(g);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + FADE);
  src.onended = () => { g.disconnect(); if (seg === s) { seg = null; on = false; offset = 0; } }; // the end of the extract
  src.start(t0, offset);
}
function halt() {
  if (!seg) return;
  const s = seg, now = ctx.currentTime;
  offset = at(s); seg = null;
  s.g.gain.cancelScheduledValues(now); s.g.gain.setValueAtTime(s.g.gain.value, now);
  s.g.gain.linearRampToValueAtTime(0, now + FADE); s.src.stop(now + FADE);
}
const active = () => !!ctx && (!!seg || ctx.currentTime < kickEnd);

export const track = {
  play() {
    if (!ctx || on) return;
    unlock(); tend(); on = true;
    if (buf) begin(); else load().then(begin, () => { on = false; });
  },
  stop() {
    if (!ctx) return;
    halt(); on = false;
  },
  get playing() { return on; },
  get duration() { return buf ? buf.duration : 0; },
  get position() {
    if (!buf) return 0;
    return (seg ? at(seg) : offset) / buf.duration;
  },
  seek(x) {
    if (!ctx) return;
    const f = clamp(x, 0, .9999);
    load().then(() => { halt(); offset = f * buf.duration; begin(); }, () => { });
  },
  bass() {
    if (!active()) return 0;
    an.getByteFrequencyData(bytes);
    const top = Math.max(1, Math.floor(340 / (ctx.sampleRate / an.fftSize)));
    let s = 0;
    for (let i = 0; i <= top; i++) s += bytes[i];
    return (s / ((top + 1) * 255)) ** 3;
  },
};
