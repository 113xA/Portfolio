// What a visitor's hand does to the device: sliding parts along the rails, looking around a part, and the small thing each part can do.
// This file only keeps numbers. device.js draws them.
const {PI, abs, min, max, round, exp, sqrt} = Math, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = u => { u = clamp(u); return u * u * u * (u * (6 * u - 15) + 10); };

export const PARTS = ['front', 'code', 'study', 'axiom', 'fest', 'past', 'shell'], INNER = PARTS.slice(1, 6);
const STAY = .5, THIRD = TAU / 3;      // STAY: a part pulled further than this stays out.
const MODULES = [[.32, .68], [-.18, .18], [-.68, -.32]];
// what each part does when its chapter is opened, in seconds. up(): 0 to 1 between a and b, back to 0 between c and d.
const LASTS = {code: 2.2, study: 2.1, axiom: 2, fest: 2.2, past: 2.2}, KICKS = [.15, .52, .89, 1.07, 1.25], up = (t, a, b, c, d) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

const seat = e => max(0, (e - .012) / .988);      // the last bit is not soft: a layer lands on the next one at a real moment, and that moment can be heard

export function createHands(H, calm) {
  const gap = PARTS.map((p, i) => i ? H.ZC[PARTS[i - 1]] - H.ZC[p] - .001 : 0), room = [0, 0, 0, 0, .80, .82], wide = gap.map(v => v), base = (p, t) => H.ZC[p] + (H.ZO[p] - H.ZC[p]) * seat(ease((t - H.LEAD[p]) / .66));
  const each = f => Object.fromEntries(INNER.map(p => [p, f(p)])), off = each(() => ({x: 0, v: 0, to: 0})), z = {};
  const pose = {side: 0, up: 0, far: 4.5, z: 0}, turn = {side: 0, up: 0}, lean = {side: 0, up: 0};
  const bulb = new Float32Array(19), bulbTo = new Float32Array(19), pulses = [0, 1, 2].map(() => ({x: 0, y: 0, r: 9, k: 0})), out = [0, 0, 0], outTo = [0, 0, 0], cone = {x: 0, v: 0, to: 0, lag: 0}, wheel = {a: 0, v: 0, to: 0, held: false}, order = H.bulbs.map(([x, y]) => Math.hypot(x, y) * .9);
  let shine = -1, desk = null;      // shine: seconds since the lamps started to come on; desk: brightness of each lamp from the light desk, while its chapter is open
  const drawer = [0, 0, 0], jolt = {x: 0, v: 0, to: 0}, orbit = {side: 0, up: 0}; let act = null, push = 0, float = 0, lose = 0, lift = null;      // act: the performance that is running
  const stir = {code: 0, study: 0, axiom: 0, fest: 0, past: 0}, poke = Object.fromEntries(INNER.map(p => [p, 0])); let over = null, near_ = null, breath = 0, on_ = true, pressed = -1, let_go = false, thump = 9, late = 0; const STROKE = .11, BLOW = .55;      // what a pointer does that only rests on something. on_: false while the device has no power
  const rest = new Float32Array(7), landed = new Uint8Array(7).fill(1); let shutBefore = true, home = null;      // rest: the room left between a layer and the one in front of it. landed: they touch
  let held = null, focus = null, f = 0, S = null, next = 0, cursor = 0, T = 0, fold = 1;      // fold: how much of its length the open device keeps while it is being turned

  // a weight on a spring; reduced motion goes straight to the end
  const spring = (s, k, c, dt) => { if (s.x === s.to && !s.v) return false; if (calm) { s.x = s.to; s.v = 0; return true; } for (let n = 4, h = dt / 4; n--;) { s.v += ((s.to - s.x) * k - s.v * c) * h; s.x += s.v * h; } if (abs(s.to - s.x) < 4e-4 && abs(s.v) < 4e-3) { s.x = s.to; s.v = 0; } return true; };
  const near = (a, b, r, dt, e = 1e-3) => calm || abs(b - a) < e ? b : a + (b - a) * (1 - exp(-r * dt));

  // one moment of a performance: everything follows from its time t, except the kicks, which are springs
  function perform(dt) {
    const t = act.t += dt, p = act.p, once = (i, at) => t >= at && !(act.done >> i & 1) && (act.done |= 1 << i, true), out_ = S.side < 0 ? -1 : 1; push = 0; orbit.side = orbit.up = 0;
    if (p === 'code') {        // the components rise off the board in layers, signals run underneath, and the layers land again one by one
      lift = k => up(t, .1 + k * .22, .62 + k * .22, 1.18 + (1 - k) * .3, 1.5 + (1 - k) * .3) * k; push = .35 * up(t, 0, .6, 1.5, 2.1); orbit.side = .42 * out_ * up(t, 0, .8, 1.4, 2.1); orbit.up = .16 * up(t, 0, .8, 1.4, 2.1);
      for (const [i, at] of [.3, .62, 1.72].entries()) if (once(i, at)) me.press({p, x: i === 1 ? .3 : 0, y: i === 1 ? -.3 : 0});
    }
    if (p === 'study') { wheel.a = act.from + 2 * TAU * ease(t / 1.95); wheel.v = 0; lose = .62 * up(t, .05, .6, 1.4, 1.85); push = .3 * up(t, .1, .8, 1.35, 2.05); orbit.side = .5 * out_ * up(t, 0, .7, 1.4, 2.05); orbit.up = .12 * up(t, 0, .7, 1.4, 2.05); }      // the wheel leaves its axle, makes two full turns in the air and locks back on
    if (p === 'axiom') { KICKS.forEach((at, i) => { if (once(i, at)) { cone.v += i === 4 ? -6.4 : 6; jolt.v -= i === 4 ? 4.4 : 2.6; } }); let beat = 0; for (const at of KICKS) if (t >= at) beat = max(beat, clamp((t - at) / .05) * exp(-(t - at) * 9)); float = (.42 + .4 * beat) * up(t, 0, .3, 1.12, 1.27); push = jolt.x + .3 * up(t, 0, .3, 1.5, 2); orbit.side = .42 * out_ * up(t, 0, .5, 1.5, 2); orbit.up = .1 * up(t, 0, .5, 1.5, 2); }      // the cone comes out of its basket; five kicks throw it forward and the part back, and the last one slams it home
    if (p === 'fest') {        // dark, a beam that runs round faster and faster, dark, then everything at once
      const a = 2.2 * t + 5.4 * t * t; H.bulbs.forEach(([x, y], i) => { let d = (Math.atan2(y, x) - a) % TAU; if (d < 0) d += TAU; d = min(d, TAU - d); const r = Math.hypot(x, y); bulb[i] = t < .22 ? min(bulb[i], 1 - t / .22) : t < 1.3 ? (r < .1 ? .5 : clamp(1.25 - d / .8)) * clamp((t - .22) / .12) : t < 1.48 ? 0 : 1 + .6 * exp(-(t - 1.48) * 5); bulbTo[i] = 1; }); shine = -1;
      push = .3 * up(t, 0, .7, 1.6, 2.2); orbit.side = .34 * out_ * Math.sin(t / 2.2 * TAU) * up(t, 0, .4, 1.8, 2.2);
    }
    if (p === 'past') { for (let i = 0; i < 3; i++) drawer[i] = up(t, .08 + i * .2, .58 + i * .2, 1.3 + i * .16, 1.66 + i * .16); orbit.side = .30 * out_ * up(t, 0, .8, 1.4, 2.1); orbit.up = .10 * up(t, 0, .8, 1.4, 2.1); }      // the three modules come out like drawers
    if (t >= LASTS[p]) stopAct();
  }
  function stopAct() { if (!act) return; if (act.p === 'study') { wheel.a = wheel.to = act.from; wheel.v = 0; } act = null; push = float = lose = 0; lift = null; drawer.fill(0); orbit.side = orbit.up = 0; }

  // Which layers have just met, and how fast. The page plays its clicks from this, so that sound and picture are one. A click that needs a moment to reach the loudspeaker is asked for that much earlier.
  function contacts(dt) {
    let news = 0, speed = 0, count = 0;
    for (let i = 1; i < 7; i++) {
      const r = max(0, (z[PARTS[i - 1]] - z[PARTS[i]]) / fold - wide[i] - .001), v = dt > 0 ? (rest[i] - r) / dt : 0; rest[i] = r;
      if (!dt) landed[i] = r < .004; else if (landed[i]) { if (r > .03) landed[i] = 0; } else if (r < .004 || v > .05 && r < v * min(.12, me.early())) { landed[i] = 1; news = i; speed = max(speed, v); }
      count += landed[i];
    }
    const shut = T < .5 && count === 6; if (shut !== shutBefore) { shutBefore = shut; if (dt) { if (shut) me.onLand?.(news, speed, true); else me.onOpen?.(); } } else if (news) me.onLand?.(news, speed, false);
  }

  const me = {
    early: () => 0, onLand: null, onOpen: null, onHome: null, drawer, get float() { return float; }, get lose() { return lose; }, get pop() { return lose + stir.study * .05; }, lift: k => (lift ? lift(k) : 0) + stir.code * k * .13,
    /** The pointer rests on the show piece of the part (a toy), or on a part of the open device. */
    rest(toy, part = null) { if (toy?.p === over?.p && toy?.i === over?.i && part === near_) return false; over = toy; near_ = part; return true; }, get resting() { return over; }, set power(v) { on_ = v; }, get glow() { return stir.axiom; }, perform() { if (!focus || calm) return 0; stopAct(); turn.side = turn.up = 0; act = {p: focus, t: 0, done: 0, from: round(wheel.to / THIRD) * THIRD}; return LASTS[focus]; },
    z, off, pose, turn, bulb, pulses, out, cone, wheel, get f() { return f; }, get focus() { return focus; }, get held() { return held; }, get fold() { return fold; }, set fold(v) { fold = v; }, back: t => base('shell', t),
    turnTo(i) { let d = (((-i - round(wheel.to / THIRD)) % 3) + 3) % 3; if (d === 2) d = -1; wheel.to = (round(wheel.to / THIRD) + d) * THIRD; wheel.v = 0; },
    module(i) { outTo.fill(0); if (i >= 0) outTo[cursor = i] = 1; }, get module_() { return outTo.indexOf(1); }, pulse(x, y) { me.press({p: 'code', x, y}); }, lamps(v) { desk = v; shine = -1; }, get lamps_() { return bulbTo; },
    beat(v) { cone.to = v * .075; },
    /** The stroke of a kick that is heard after so many seconds: in, out, and two smaller swings. It is seen after the finger has gone, together with the sound. */
    thump(after = 0) { pressed = -1; let_go = false; cone.to = 0; if (calm) return; late = clamp(after, 0, .25); thump = -late; },
    year: () => ((round(-wheel.to / THIRD) % 3) + 3) % 3,

    // ---- sliding a part along the rails
    grab(p) { held = p; off[p].v = 0; off[p].to = off[p].x; }, pull(d) { off[held].to = clamp(off[held].to + d / fold, -6, 6); },
    drop() { if (!held) return; const stays = abs(off[held].x) > STAY, e = ease(T);      // when it stays, the parts it pushed stay with it
      for (const p of INNER) { const o = off[p], x = (z[p] / fold - base(p, T)) / max(e, .1); if (abs(x - o.x) > .002 || p === held) { o.x = x; o.v = 0; o.to = stays ? x : 0; } } home = stays ? null : held; held = null; },
    slide(p, d) { off[p].to = clamp(off[p].to + d, -1.2, 1.2); if (abs(off[p].to) < .1) off[p].to = 0; },
    tidy() { held = null; for (const p of INNER) off[p].to = 0; },

    // ---- at a part. The way there comes from path.js; here the visitor arrives, and looks around.
    arrive(p) { if (p === focus) return; stopAct(); over = near_ = null; focus = p; cone.to = 0; pressed = -1; wheel.held = false; desk = null; if (p === 'fest') shine = 0; else { shine = -1; bulbTo.fill(0); } }, face() { turn.side = turn.up = 0; },
    look(dx, dy) { if (!focus) return; const a = S.side, e = S.up; const m = a < 0 ? -1.05 : .46; turn.side = clamp(turn.side - dx * .004, m - a, m + .59 - a); turn.up = clamp(turn.up + dy * .004, -.06 - e, .55 - e); },

    // ---- the small parts. x and y are places on the face of the part.
    toyAt(p, x, y) {
      const r = sqrt(x * x + y * y);
      if (p === 'code') return abs(x) < .92 && abs(y) < .92 ? {p, x, y} : null;
      if (p === 'study') return r < .83 ? {p, x, y} : null; if (p === 'axiom') return r < .77 ? {p} : null;
      if (p === 'fest') { let i = -1, d = .15; H.bulbs.forEach(([bx, by], k) => { const l = Math.hypot(bx - x, by - y); if (l < d) { d = l; i = k; } }); return i < 0 ? null : {p, i}; }
      const i = MODULES.findIndex(([a, b]) => y > a - .04 && y < b + .04 && abs(x) < .66); return i < 0 ? null : {p, i};
    },
    press(toy) {
      if (toy.p === 'code') { Object.assign(pulses[next], {x: toy.x, y: toy.y, r: 0, k: 1}); next = (next + 1) % 3; }
      if (toy.p === 'axiom') { cone.to = -.085; pressed = 0; let_go = false; }
      if (toy.p === 'fest') { shine = -1; bulbTo[toy.i] = bulbTo[toy.i] ? 0 : 1; toy.set = bulbTo[toy.i]; cursor = toy.i; }
      if (toy.p === 'study') { toy.a = Math.atan2(toy.y, toy.x); toy.moved = 0; wheel.held = true; wheel.v = 0; }
      if (toy.p === 'past') { const was = outTo[toy.i]; outTo.fill(0); outTo[toy.i] = was ? 0 : 1; cursor = toy.i; }
    },
    move(toy, x, y, dt) {
      if (toy.p === 'fest') { const n = me.toyAt('fest', x, y); if (n) bulbTo[n.i] = toy.set; }
      if (toy.p === 'study') { const a = Math.atan2(y, x); let d = a - toy.a; if (d > PI) d -= TAU; if (d < -PI) d += TAU; toy.a = a; toy.moved += abs(d); wheel.a += d; wheel.v = wheel.v * .6 + d / max(dt, .004) * .4; }
    },
    release(toy, idle, after = null) {      // after: a finger let go, and its kick is heard so many seconds later
      if (toy.p === 'axiom') { if (after === null) let_go = true; else me.thump(after); } else { cone.to = 0; pressed = -1; }      /* the cone comes back in tick(), once the stroke could be seen */
      if (toy.p === 'study') { wheel.held = false; if (toy.moved < .05) me.step(1); else { if (idle || calm) wheel.v = 0; wheel.v = clamp(wheel.v, -14, 14); wheel.to = round((wheel.a + wheel.v * .45) / THIRD) * THIRD; } }
    },
    // the same with keys: step to the next one, or press
    step(d) {
      if (focus === 'study') { wheel.to -= d * THIRD; wheel.v = 0; } else if (focus === 'fest') { cursor = (cursor + d + 19) % 19; bulbTo[cursor] = bulbTo[cursor] ? 0 : 1; }
      else if (focus === 'past') { cursor = outTo.includes(1) ? (cursor + d + 3) % 3 : cursor; outTo.fill(0); outTo[cursor] = 1; } else me.act();
    },
    act() {
      if (focus === 'code') me.press({p: 'code', x: 0, y: 0}); else if (focus === 'axiom') { cone.v = -5.4; if (calm) cone.v = 0; }
      else if (focus === 'fest') bulbTo.fill(bulbTo.some(v => !v) ? 1 : 0); else if (focus === 'past') { const was = outTo[cursor]; outTo.fill(0); outTo[cursor] = was ? 0 : 1; } else if (focus === 'study') me.step(1);
    },

    // ---- one moment further. Answers whether anything is still moving.
    tick(dt, t, s) {
      let on = false; T = t; S = s; for (const k in stir) { const v = near(stir[k], over?.p === k ? 1 : 0, 9, dt); if (v !== stir[k]) { stir[k] = v; on = true; } } for (const p of INNER) { const v = near(poke[p], near_ === p && !held ? 1 : 0, 9, dt); if (v !== poke[p]) { poke[p] = v; on = true; } }
      if (stir.axiom > .02 && !calm && cone.to > -.05 && !act && cone.x > -.04) { breath += dt; cone.to = .016 * stir.axiom * (1 - Math.cos(breath * 5.2)); on = true; } else if (!stir.axiom) breath = 0;      /* under the pointer the cone breathes */
      if (act) { perform(dt); on = true; } if (spring(jolt, 150, 13, dt)) on = true; f = s.f; pose.far = s.far; pose.z = s.z;
      pose.size = s.size; pose.flip = s.flip; for (const k of ['side', 'up']) { const v = near(lean[k], turn[k], 7, dt); if (v !== lean[k]) { lean[k] = v; on = true; } pose[k] = s[k] + v + orbit[k]; }
      for (const p of INNER) { if (held === p) { const v = near(off[p].x, off[p].to, 26, dt); if (v !== off[p].x) { off[p].x = v; on = true; } } else if (spring(off[p], 90, 17, dt)) on = true; }      // it goes home without swinging past it
      if (home && (held || abs(off[home].x) < .025)) { if (!held) me.onHome?.(home); home = null; }
      if (shine >= 0) { shine += dt; for (let i = 0; i < 19; i++) if (!bulbTo[i] && (calm || shine > .35 + order[i])) bulbTo[i] = 1; if (shine > 1.4) shine = -1; on = true; }      // arriving at the lamps switches them on, from the middle outwards
      if (desk) for (let i = 0; i < 19; i++) bulbTo[i] = desk[i];
      if (act?.p !== 'fest') for (let i = 0; i < 19; i++) { const to = on_ ? max(bulbTo[i], over?.p === 'fest' && over.i === i ? .26 : 0) : 0, v = near(bulb[i], to, to ? 14 : 6, dt, .004); if (v !== bulb[i]) { bulb[i] = v; on = true; } }
      for (let i = 0; i < 3; i++) { const v = near(out[i], max(outTo[i], over?.p === 'past' && over.i === i ? .22 : 0), outTo[i] ? 14 : 5.4, dt); if (v !== out[i]) { out[i] = v; on = true; } }
      for (const w of pulses) if (w.k) { w.r += dt * (calm ? 9 : 1.35); w.k = clamp(1.35 - w.r / 2.1); if (w.r > 2.8) w.k = 0; on = true; }
      if (pressed >= 0) { pressed += dt; on = true; if (let_go && pressed > STROKE) { pressed = -1; cone.to = 0; cone.v += 2.4; } }      // a quick tap of 30 thousandths of a second gives the same full stroke as a long one
      if (thump < BLOW) { thump += min(dt, .03); on = true; const k = max(0, thump - .06); cone.to = thump >= BLOW || thump < 0 ? 0 : -.115 * Math.cos(k * TAU * 5) * exp(-k * 7); }      // it stays in for a moment first, so that a slow phone shows it too
      if (spring(cone, 2300, 34, dt)) on = true; { const v = near(cone.lag, cone.x, calm ? 1e3 : 48, dt, 2e-4); if (v !== cone.lag) { cone.lag = v; on = true; } }      // a stiff cone: a hard stroke, one swing back, and it stands; its rim comes a moment later
      if (act?.p !== 'study' && !wheel.held && (wheel.a !== wheel.to || wheel.v)) { const s = {x: wheel.a, v: wheel.v, to: wheel.to}; spring(s, 26, 6.6, dt); wheel.a = s.x; wheel.v = s.v; on = true; }

      // places along the rails. Parts can't pass through each other: a pulled part pushes its neighbours.
      const e = ease(t); for (const p of PARTS) z[p] = base(p, t) + (off[p] ? off[p].x * e : 0);
      for (let i = 4; i < 6; i++) wide[i] = max(gap[i], gap[i] + (room[i] - gap[i]) * ease(t / .3));      // packed when closed; once it opens, the magnet stays out of the lamps and the fins out of the batteries
      const h = held ? PARTS.indexOf(held) : 0; if (h) { let lo = z.shell - 1.5, hi = z.front; for (let i = 5; i > h; i--) lo += wide[i]; for (let i = 1; i <= h; i++) hi -= wide[i]; const v = clamp(z[held], lo, hi); if (v !== z[held]) { off[held].x += (v - z[held]) / max(e, .1); off[held].to = off[held].x; z[held] = v; } for (let i = h - 1; i > 0; i--) z[PARTS[i]] = max(z[PARTS[i]], z[PARTS[i + 1]] + wide[i + 1]); }
      for (let i = 1; i < 6; i++) z[PARTS[i]] = min(z[PARTS[i]], z[PARTS[i - 1]] - wide[i]);
      z.past = max(z.past, z.shell - 1.5); for (let i = 4; i > 0; i--) z[PARTS[i]] = max(z[PARTS[i]], z[PARTS[i + 1]] + wide[i + 1]);
      for (let k = 1; k < 6; k++) { const r = S.room[k - 1] * e, more = r - (z[PARTS[k - 1]] - z[PARTS[k]]); if (r <= 0 || more <= 0) continue; for (let i = 0; i < k; i++) z[PARTS[i]] += more; }
      if (act) z[act.p] += push; for (const p of INNER) if (poke[p]) z[p] += poke[p] * .075 * e;
      if (fold < 1) { for (const p of PARTS) z[p] *= fold; for (let i = 1; i < 6; i++) z[PARTS[i]] = min(z[PARTS[i]], z[PARTS[i - 1]] - gap[i]); }
      contacts(dt); return on;
    },
  };
  return me;
}
