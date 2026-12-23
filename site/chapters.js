// The five opened chapters. Each is a long page in the studio of the device, with its own instrument, and each one also moves its part of the device.
// build() returns lede (what follows the introduction), page(lede, end): the acts of the page, top to bottom, and, where something moves, step(dt); end() stops what is still running.
// A slot is an empty place in the page: pieces.js puts a piece of the part there.
import { UI } from './content.js?v=10';
import { demo } from './screens.js?v=6';
import * as sound from './sound.js?v=1';

const NS = 'http://www.w3.org/2000/svg', clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), { sin, cos, hypot, abs, exp, round } = Math;
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k !== undefined && k !== null && k !== '')); return e; };
const press = (text, act, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = act; return b; };
const group = (cls, label, ...kids) => { const g = el('div', cls, ...kids); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); return g; };
const out = (text, href, cls) => { const a = el('a', cls, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
function slider(name, min, max, value, on) { const i = el('input'), l = el('label', 'slider', el('span', '', name), i); Object.assign(i, { type: 'range', min, max, step: .01 }); i.value = value; const sync = () => i.style.setProperty('--k', (i.value - min) / (max - min)); i.oninput = () => { sync(); on(+i.value); }; sync(); l.set = v => { i.value = v; sync(); on(v); }; return l; }

const slot = (set, more) => { const s = el('div', 'slot s-' + set); s.setAttribute('aria-hidden', 'true'); Object.assign(s.dataset, { set, ...more }); return s; };
const act = (cls, ...kids) => el('div', 'act ' + cls, ...kids);
const table = (rows, t) => el('dl', 'facts', ...rows.flatMap(([a, b]) => [el('dt', '', t(a)), el('dd', '', t(b))]));

// ---------------------------------------------------------------- code: the crop plan to play with, the mask in 3D, the tools as they are. Using the crop plan sends a signal over the board.
function code(c, { t, lang, device }) {
  const of = k => c.rows.find(r => r.scr === k), say = r => el('div', 'say', el('h3', '', t(r.h)), r.m ? el('small', '', r.m) : '', el('p', '', t(r.p)), r.a ? out(t(UI.code), r.a) : '');
  const signal = () => { const d = device(); d?.hands.pulse(0, 0); d?.wake(); }, plan = of('field'), mask = of('mask');
  const shots = ['tag', 'bird', 'events'].map((k, i) => { const r = of(k), m = el('img'); Object.assign(m, { src: r.img, alt: t(r.alt), width: 1600, height: 1000, loading: 'lazy' }); const f = el('div', 'shot', m); return i % 2 ? act('item', say(r), f) : act('item', f, say(r)); });
  return { page: (lede, end) => [act('first', lede, slot('whole')), act('lead', say(plan), demo('field', { lang, onAct: signal }), table(plan.facts, t)), act('item tall', el('div', '', say(mask), table(mask.facts, t)), slot('mask', { flip: 1 })), ...shots, el('p', 'note', t(UI.shots)), el('details', 'credits', el('summary', '', t(UI.credits)), el('p', '', t(UI.photos))), act('item', say(of('code')), slot('core')), act('last', end, slot('whole', { close: 1 }))] };
}

// ---------------------------------------------------------------- studies: three years on a measuring scale, tied to the wheel
function study(c, { t, device }) {
  const a = new Date(2026, 8, 14), b = new Date(2029, 8, 14), now = clamp((Date.now() - a) / (b - a)), svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path'); let d = '', year = -1;
  for (let i = 0; i <= 108; i++) d += `M${i * 10} 46V${46 - (i % 36 === 0 ? 46 : i % 9 === 0 ? 26 : i % 3 === 0 ? 16 : 9)}`; path.setAttribute('d', d); svg.setAttribute('viewBox', '0 0 1080 46'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true'); svg.append(path);
  const mark = el('i', 'mark'), today = el('i', 'today', el('span', '', t(UI.today))); today.style.setProperty('--at', now);
  const steps = c.steps.map((s, i) => { const b = press('', () => set(i)), li = el('li', s.hot ? 'hot' : '', b, el('p', '', t(s.p))); b.append(el('time', '', s.when), el('b', '', t(s.h))); li.button = b; return li; }), then = c.steps.find(s => s.then).then, find = el('a', 'solid', t(UI.last)); find.href = '#contact';
  const box = el('div', 'years', el('div', 'ruler', svg, mark, today), el('ol', '', ...steps));
  function show(i) { if (i === year) return; year = i; box.style.setProperty('--year', i); steps.forEach((li, k) => { li.classList.toggle('on', k === i); li.button.setAttribute('aria-pressed', k === i); }); }
  function set(i) { const d = device(); if (d) { d.hands.turnTo(i); d.wake(); } show(i); }
  show(device()?.hands.year() ?? 0);
  const drive = slot('drive'); drive.onpointerdown = () => { const d = device(); if (d) { d.hands.wheel.v += 9; d.wake(); } };
  return {
    page: (lede, end) => [act('first', lede, slot('whole')), act('over', drive, box), act('item', el('div', 'say', el('time', '', t(then[0])), el('h3', '', t(then[1])), el('p', '', t(then[2])), find), slot('between', { flip: 1 })), act('last', end, slot('whole', { close: 1 }))],
    step() { const d = device(); if (d) show(d.hands.year()); },
  };
}

// ---------------------------------------------------------------- Axiom: thirty seconds of Power on a small deck; the bass moves the speaker
const BARS = [1, 3, 6, 9, 11, 13, 15, 16], LENGTHS = [[1, '1'], [.5, '1/2'], [.25, '1/4'], [.125, '1/8']];
function axiom(c, { t, device }) {
  const T = sound.track, cv = el('canvas'), pos = el('input'); let peaks = null, drawn = '', beat = 0, div = 1, was = null, gone = false, moved = false; cv.setAttribute('aria-hidden', 'true');
  Object.assign(pos, { type: 'range', min: 0, max: 100, step: .1 }); pos.value = 0; pos.setAttribute('aria-label', t(UI.seek)); pos.oninput = () => { sound.unlock(); T.seek(pos.value / 100); };
  const toggle = () => { sound.unlock(); T.playing ? T.stop() : T.play(); paint(); }, play = press('', toggle, 'play');
  const pads = BARS.map((bar, i) => { const b = press(String(i + 1), async () => { sound.unlock(); await T.load(); if (gone) return; const same = T.loopBar === bar && T.playing; if (!T.playing) await T.play(); T.loop(same ? null : bar); paint(); }, 'pad'); b.setAttribute('aria-label', `${t(UI.loop)} ${i + 1}`); return b; });
  const rolls = LENGTHS.map(([d, n]) => press(n, () => { div = d; T.roll(d); paint(); }));
  const filter = slider(t(UI.filter), -1, 1, 0, v => T.filter(abs(v) < .05 ? 0 : v)); filter.classList.add('mid'); filter.ondblclick = () => filter.set(0);
  const cover = i => { const k = c.covers[i], m = el('img'); m.src = k.img; m.alt = ''; m.width = m.height = 600; return m; };
  const deck = el('div', 'deck', el('div', 'song', cover(0), el('div', 'title', el('b', '', 'Power'), el('span', '', t(c.covers[0].p) + '. ' + t(UI.extract))), play), el('div', 'wave', cv, pos), group('pads', t(UI.loops), ...pads), el('div', 'low', filter, group('rolls', t(UI.length), ...rolls)));
  const paint = () => { play.textContent = t(T.playing ? UI.stop : UI.play); pads.forEach((b, i) => b.setAttribute('aria-pressed', T.playing && T.loopBar === BARS[i])); rolls.forEach((b, i) => { b.setAttribute('aria-pressed', div === LENGTHS[i][0]); b.disabled = T.loopBar == null; }); };
  T.peaks(150).then(p => { peaks = p; }).catch(() => { }); paint();
  const key = e => { if (e.ctrlKey || e.metaKey || e.altKey || !deck.isConnected) return; const n = +e.key; if (n >= 1 && n <= 8) pads[n - 1].click(); }; addEventListener('keydown', key);
  const song = (r, img) => { const a = out('Spotify', r.a); a.setAttribute('aria-label', `${t(r.h)}, Spotify`); return el('li', '', el('div', 'song-text', img, el('h3', '', t(r.h)), el('p', '', t(r.p)), a)); }, tracks = el('ul', 'songs', song(c.covers[1], cover(1)), ...c.rows.map(r => song(r)));
  ['front', 'voice', 'basket', 'heart', 'motor'].forEach((p, i) => tracks.children[i]?.prepend(slot(p, i % 2 ? { flip: 1 } : {})));      // one piece of the speaker for every track
  const driver = slot('driver'); driver.onpointerdown = () => { speaker(); const d = device(); if (d) { d.hands.cone.v = -2.6; d.wake(); } };
  return {
    lede: [el('p', 'links listen', ...c.more.map(([n, h], i) => out(t(n), h, i ? '' : 'solid')))],
    page: (lede, end) => [act('first', lede, slot('whole')), act('play-it', deck, driver), tracks, act('last', end, slot('whole', { close: 1 }))],
    step(dt) {
      const d = device(), b = T.playing && !matchMedia('(prefers-reduced-motion: reduce)').matches ? T.bass() : 0; beat = Math.max(b, beat * exp(-dt * 9)); if (beat > .004) { d?.hands.beat(beat); d?.wake(); moved = true; } else if (moved) { moved = false; d?.hands.beat(0); d?.wake(); }
      if (was !== T.playing) { was = T.playing; paint(); } if (!peaks) return;
      const at = T.position || 0, w = round(cv.clientWidth * 2), h = round(cv.clientHeight * 2), k = [at * 720 | 0, w, T.loopBar].join(); if (!w || k === drawn) return; drawn = k; cv.width = w; cv.height = h; const g = cv.getContext('2d'), s = w / peaks.length;
      peaks.forEach((v, i) => { const u = i / peaks.length, inLoop = T.loopBar != null && u >= (.234 + T.loopBar * 1.5) / 30 && u < (.234 + (T.loopBar + 1) * 1.5) / 30, z = Math.max(4, v * h); g.fillStyle = inLoop ? '#fff' : u <= at && at ? '#ff2a1c' : '#5d666b'; g.fillRect(i * s, (h - z) / 2, s * .56, z); }); if (document.activeElement !== pos) pos.value = at * 100;
    },
    end(again) { gone = true; removeEventListener('keydown', key); T.roll(1); T.filter(0); if (!again) { T.loop(null); T.stop(); } const d = device(); d?.hands.beat(0); d?.wake(); },
  };
}

// ---------------------------------------------------------------- Unifestival: a light desk. The nineteen lamps of the device and the lamps over the drawn stage follow it.
const SCENES = [([x, y], T) => .5 + .5 * sin((x * .7 + y) * 5.2 - T * 2.1), ([x, y], T, i) => { let d = (Math.atan2(y, x) - T * 1.5) % 6.2832; if (d < 0) d += 6.2832; d = Math.min(d, 6.2832 - d); return i ? clamp(1 - d / 1.5) ** 1.4 : .25; }, ([x, y], T) => (.5 + .5 * cos(hypot(x, y) * 9 - T * 2.4)) ** 2, () => 1];
function drawing() {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '100 6 1000 540'); s.setAttribute('aria-hidden', 'true');
  const part = (cls, d) => { const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path'); g.setAttribute('class', cls); if (d) { p.setAttribute('d', d); g.append(p); } s.append(g); return g; };
  const truss = (x1, y1, x2, y2, w, n) => { const L = hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L * w, ny = (x2 - x1) / L * w; let d = `M${x1} ${y1}L${x2} ${y2}M${x1 + nx} ${y1 + ny}L${x2 + nx} ${y2 + ny}M${x1} ${y1}`; for (let i = 0; i <= n; i++) { const k = i / n, o = i % 2; d += `L${x1 + (x2 - x1) * k + nx * o} ${y1 + (y2 - y1) * k + ny * o}`; } return d; };
  let d = truss(250, 470, 250, 92, 24, 22) + truss(926, 470, 926, 92, 24, 22) + truss(214, 68, 986, 68, 24, 44) + 'M180 470H1020V500H180ZM214 68L600 20L986 68M120 528H1080'; for (let x = 210; x <= 990; x += 60) d += `M${x} 500V528`; for (let i = 0; i < 6; i++) d += `M${1020 + i * 12} ${475 + i * 9}h12v9`;
  let l = ''; const heads = []; for (const x of [168, 1000]) for (let i = 0; i < 8; i++) { const o = i * i * .55 * (x < 600 ? 1 : -1); l += `M${x + o} ${120 + i * 25}h32l${x < 600 ? -3 : 3} 22h-32Z`; } for (const x of [130, 1022]) for (let i = 0; i < 3; i++) l += `M${x} 466h48v34h-48Zm24 7a10 10 0 1 0 .1 0`; for (let i = 0; i < 9; i++) { const x = 312 + i * 72; l += `M${x - 8} 94h16v10h-16ZM${x - 7} 104l-4 20h22l-4-20`; heads.push(x); }
  const defs = document.createElementNS(NS, 'defs'); defs.innerHTML = '<linearGradient id="ray" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="475"><stop offset="0" stop-color="#fff0d8" stop-opacity=".95"/><stop offset=".25" stop-color="#ffc27a" stop-opacity=".5"/><stop offset="1" stop-color="#ff9a40" stop-opacity=".10"/></linearGradient>'; s.append(defs);
  const g = part('beams'), rays = heads.map(() => { const p = document.createElementNS(NS, 'path'), f = document.createElementNS(NS, 'ellipse'); f.setAttribute('cy', 470); f.setAttribute('ry', 7); f.setAttribute('rx', 48); g.append(p, f); return [p, f]; }), aim = heads.map(x => x + (x - 600) * .36); part('k-0', d); part('k-1', l);
  s.light = (v, at, dt) => heads.forEach((x, i) => { aim[i] += ((at === null ? x + (x - 600) * .36 : at + (x - at) * .10) - aim[i]) * (1 - exp(-dt * 5)); const e = aim[i], [p, f] = rays[i]; p.setAttribute('d', `M${x - 7} 124L${e - 46} 470H${e + 46}L${x + 7} 124Z`); f.setAttribute('cx', e); p.style.opacity = f.style.opacity = v[i]; });
  return s;
}
function fest(c, { t, device, calm }) {
  const at = (device()?.bulbs || Array.from({ length: 19 }, (_, i) => [sin(i * 2.4) * .55 * (i / 18) ** .5, cos(i * 2.4) * .55 * (i / 18) ** .5])).map(([x, y]) => [-y, x]), nine = [...at.keys()].sort((a, b) => at[a][0] - at[b][0]).filter((_, i) => i % 2 === 0).slice(0, 9);
  const now = new Float32Array(19).fill(1), sent = new Float32Array(19); let mode = calm ? 3 : 0, level = .9, T = 0, aim = null, hand = false; const plan = drawing(), box = el('div', 'stage', plan);
  const scenes = [0, 1, 2, 3].map(i => press(t(UI.sceneNames[i]), () => { mode = i; hand = false; paint(); })), paint = () => scenes.forEach((b, i) => b.setAttribute('aria-pressed', !hand && i === mode)); paint();
  plan.onpointermove = e => { const r = plan.getBoundingClientRect(); aim = clamp(100 + (e.clientX - r.left) / r.width * 1000, 210, 990); }; plan.onpointerleave = () => { aim = null; };
  const say = (r, big) => el('div', 'say', el('h3', '', t(r.h)), el('p', big ? 'big' : '', t(r.p))), [all, build_, light] = c.rows, lamps = slot('lamps');
  return {
    page: (lede, end) => [act('first', lede, slot('whole')), act('item', say(all, true), slot('one', { flip: 1 })), act('play-it', el('div', '', box, el('div', 'desk', group('scenes', t(UI.scenes), ...scenes), slider(t(UI.level), 0, 1, level, v => { level = v; })), el('p', 'note', t(UI.sketch))), el('div', '', lamps, say(light))), act('item', slot('back'), say(build_)), act('last', end, slot('whole', { close: 1 }))],
    step(dt) {
      if (!calm) T += dt; const d = device(); if (hand && d) now.set(d.hands.bulb); else { at.forEach((p, i) => { const g = SCENES[mode](p, T, i) * level; now[i] += (g - now[i]) * (1 - exp(-dt * (g > now[i] ? 13 : 5))); }); if (d) { now.forEach((v, i) => { sent[i] = v ** 3; }); d.hands.lamps(sent); if (!calm && mode < 3 || d.hands.bulb.some((v, i) => abs(v - sent[i]) > .01)) d.wake(); } }
      plan.light(nine.map(i => .08 + .92 * now[i]), aim, dt);
    },
    toy() { if (hand) return; hand = true; device()?.hands.lamps(null); paint(); },      // a lamp pressed on the device: the hand takes over from the desk
    end() { const d = device(); if (d) { d.hands.lamps(null); d.hands.lamps_.fill(1); d.wake(); } },
  };
}

// ---------------------------------------------------------------- earlier experience: three modules. A name pulls its module out.
function past(c, { t, device }) {
  const pull = i => { const d = device(); if (d) { d.hands.module(i); d.wake(); } }, sets = ['first', 'second', 'third'];
  const rows = c.rows.map((r, i) => { const say = el('div', 'say', el('h3', '', t(r.h)), el('p', '', t(r.p)), r.a ? out(r.a.replace(/^https:\/\/|\/$/g, ''), r.a) : ''), s = slot(sets[i], i % 2 ? { flip: 1 } : {}); return i % 2 ? act('item', say, s) : act('item', s, say); });
  return { page: (lede, end) => [act('first', lede, slot('whole')), ...rows, act('last', end, slot('whole', { close: 1 }))], end() { pull(-1); } };
}

const KINDS = { code, study, axiom, fest, past };
export const build = (c, tools) => KINDS[c.key](c, tools);
export function speaker() { sound.unlock(); sound.kick(); }      // the speaker of the device was pressed
