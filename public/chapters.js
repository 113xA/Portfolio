// The five opened chapters. Each is a long page in the studio of the device, with its own instrument, and each one also moves its part of the device.
// build() returns lede (what follows the introduction), page(lede, end): the acts of the page, top to bottom, and, where something moves, step(dt); end() stops what is still running.
// A slot is an empty place in the page: pieces.js puts a piece of the part there.
import { UI, CHAPTERS } from './content.js?v=48fcd99a34';
import { PAGES } from './pages.js?v=48fcd99a34';
import { demo } from './screens.js?v=48fcd99a34';
import { lab } from './lab.js?v=48fcd99a34';
import * as sound from './sound.js?v=48fcd99a34';

const NS = 'http://www.w3.org/2000/svg', clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), { exp } = Math;
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k !== undefined && k !== null && k !== '')); return e; };
const press = (text, act, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = act; return b; };
const pictures = (c, t) => el('div', 'photos', ...c.shots.map(([src, width, height, alt]) => { const m = el('img'); Object.assign(m, { width, height, loading: 'lazy', alt: t(alt), src }); m.style.setProperty('--r', width / height); return m; }));
const out = (text, href, cls) => { const a = el('a', cls, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };

const slot = (set, more) => { const s = el('div', 'slot s-' + set); s.setAttribute('aria-hidden', 'true'); Object.assign(s.dataset, { set, ...more }); return s; };
const act = (cls, ...kids) => el('div', 'act ' + cls, ...kids);
const ask = (text, about) => { const a = el('a', 'solid', text); a.href = '#contact'; a.dataset.about = about; return a; };      // to the contact form, with its subject already chosen
const table = (rows, t) => el('dl', 'facts', ...rows.flatMap(([a, b]) => [el('dt', '', t(a)), el('dd', '', t(b))]));

// ---------------------------------------------------------------- code: the crop plan to play with, the mask in 3D, the tools as they are. Using the crop plan sends a signal over the board.
function code(c, { t, lang, device }) {
  const page = r => { if (!r.page) return ''; const a = el('a', '', t(UI.details)); a.href = '#/' + r.page; a.setAttribute('aria-label', `${t(UI.details)}: ${t(r.h)}`); return a; };
  const of = k => c.rows.find(r => r.scr === k), say = r => el('div', 'say', el('h2', '', t(r.h)), r.m ? el('small', '', r.m) : '', el('p', '', t(r.p)), r.a ? out(t(UI.code), r.a) : '', page(r));
  const signal = () => { const d = device(); d?.hands.pulse(0, 0); d?.wake(); }, plan = of('field'), ghost = of('pac'), mask = of('mask');
  const shot = (k, left) => { const r = of(k), m = el('img'); Object.assign(m, { src: r.img, alt: t(r.alt), width: 1600, height: 1000, loading: 'lazy' }); const f = el('div', 'shot', m); return left ? act('item', f, say(r)) : act('item', say(r), f); };
  return { page: (lede, end) => [act('first', lede, slot('whole')), act('item', say(of('code')), slot('core')), act('lead', say(ghost), demo('pac', { lang, onAct: signal })), shot('bird', true), act('lead', say(plan), demo('field', { lang, onAct: signal })), shot('events'), act('item tall', slot('mask'), el('div', '', say(mask), table(mask.facts, t))), shot('tag'), act('item', slot('chips', { flip: 1 }), say(of('site'))), el('p', 'note', t(UI.shots)), el('details', 'credits', el('summary', '', t(UI.credits)), el('p', '', t(UI.photos))), act('last', end, slot('whole', { close: 1 }))] };
}

// ---------------------------------------------------------------- studies: three years on a measuring scale, tied to the wheel
function study(c, { t, lang, device }) {
  const machine = lab({ t }), quantum = act('item quantum', el('div', 'say', el('h2', '', t(c.quantum.h)), ...c.quantum.p.map(p => el('p', '', t(p)))), machine.bench);
  const a = new Date(2026, 8, 14), b = new Date(2029, 8, 14), now = clamp((Date.now() - a) / (b - a)), svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path'); let d = '', year = -1;
  for (let i = 0; i <= 108; i++) d += `M${i * 10} 46V${46 - (i % 36 === 0 ? 46 : i % 9 === 0 ? 26 : i % 3 === 0 ? 16 : 9)}`; path.setAttribute('d', d); svg.setAttribute('viewBox', '0 0 1080 46'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true'); svg.append(path);
  const mark = el('i', 'mark'), today = el('i', 'today', el('span', '', t(UI.today))); today.style.setProperty('--at', now);
  const steps = c.steps.map((s, i) => { const b = press('', () => set(i)), li = el('li', s.hot ? 'hot' : '', b, el('p', '', t(s.p))); b.append(el('time', '', s.when), el('b', '', t(s.h))); li.button = b; return li; }), then = c.steps.find(s => s.then).then, find = ask(t(UI.last), 'internship');
  const box = el('div', 'years', el('div', 'ruler', svg, mark, today), el('ol', '', ...steps));
  function show(i) { if (i === year) return; year = i; box.style.setProperty('--year', i); steps.forEach((li, k) => { li.classList.toggle('on', k === i); li.button.setAttribute('aria-pressed', k === i); }); }
  function set(i) { const d = device(); if (d) { d.hands.turnTo(i); d.wake(); } show(i); }
  show(device()?.hands.year() ?? 0);
  const drive = slot('drive'); drive.onpointerdown = () => { const d = device(); if (d) { d.hands.wheel.v += 9; d.wake(); } };
  return {
    page: (lede, end) => [act('first', lede, slot('whole')), act('over', drive, box), act('item long', el('div', 'say', el('h2', '', t(c.courses.h)), table(c.courses.list, t)), slot('winding', { flip: 1 })), quantum, act('works', el('h2', '', t(c.works.h)), el('div', 'grid', ...c.works.list.map(w => { const go = w.to ? el('a', '', t(w.h)) : t(w.h); if (w.to) go.href = w.to; return el('div', '', el('h3', '', go), el('small', '', w.m), el('p', '', t(w.p))); })), table(c.tools, t)), act('item', el('div', 'say', el('time', '', t(then[0])), el('h2', '', t(then[1])), el('p', '', t(then[2])), find), slot('between', { flip: 1 })), act('last', end, slot('whole', { close: 1 }))],
    step() { const d = device(); if (d) show(d.hands.year()); },
    end() { machine.end(); }, labs: [machine],
  };
}

// ---------------------------------------------------------------- Axiom: the tracks. Power, unreleased, plays here and its bass moves the speaker; the others play in Spotify's own player. It is loaded by the first press on one of them, not before: it sets cookies
const SPOTIFY = 'https://open.spotify.com';      // its player is a plain frame that answers messages; Spotify's own script is not loaded, it needs eval, which the security header forbids
const clock = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
function axiom(c, { t, device }) {
  const T = sound.track, pos = el('input'), time = el('span', 'time', '0:00'), box = el('div', 'spot'); let beat = 0, was = null, moved = false, player = null, uri = '', paused = true, timer = 0, ready = false, wants = false;      // wants: the visitor has pressed, so it plays as soon as it can
  const [power, ...released] = c.rows;
  const state = (b, name, playing) => { b.classList.toggle('playing', playing); b.setAttribute('aria-label', `${t(playing ? UI.pause : UI.play)} ${name}`); };
  const paint = () => { state(mine, power.h, T.playing); rows.forEach(r => { const on = wants && uri === r.uri; state(r.b, r.h, on && !paused); r.li.classList.toggle('on', on); }); mine.li.classList.toggle('on', T.playing); };
  const row = (r, by, b, ...more) => { const img = el('img'); img.src = r.img; img.alt = ''; img.width = img.height = 600; img.loading = 'lazy'; const line = el('span', 'by', by); if (r.a) { const a = out('Spotify ↗', r.a); a.setAttribute('aria-label', `${r.h}, ${t(UI.onSpotify)}`); line.append(a); } return el('li', '', img, el('div', 'what', el('h2', '', r.h), line), b, ...more); };

  const note = () => { box.classList.remove('slow'); box.replaceChildren(el('p', '', t(UI.spotifyNote))); };
  const drop = () => { sound.other(false); clearTimeout(timer); player?.remove(); player = null; ready = false; paused = true; };
  const tell = command => player?.contentWindow?.postMessage({ command }, SPOTIFY);
  const link = r => out(`${t(UI.open)} ${r.h} ${t(UI.onSpotify)}`, r.a);
  function heard(e) {
    if (!player || e.source !== player.contentWindow || e.origin !== SPOTIFY || !e.data) return;
    if (e.data.type === 'ready') { clearTimeout(timer); box.classList.remove('slow'); box.querySelector('p')?.remove(); tell('load_complete_ack'); if (!ready) { ready = true; if (wants && !T.playing) tell('play'); } }
    if (e.data.type === 'playback_update' && e.data.payload) { const p = !!e.data.payload.isPaused; if (p === paused) return; paused = p; sound.other(!p); if (!p) { wants = true; T.stop(); } paint(); }
  }
  addEventListener('message', heard);
  function listen(r) {
    T.stop(); wants = true;
    if (uri === r.uri && player) { if (ready) tell('toggle'); else wait(r); paint(); return; }
    bring(r); wait(r);
  }
  function bring(r) {
    drop(); uri = r.uri; paint();
    player = el('iframe'); player.title = `${r.h}, Spotify`; player.height = 152; player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; player.src = `${SPOTIFY}/embed/track/${uri.split(':').pop()}?utm_source=iframe-api`;
    box.classList.remove('slow'); box.replaceChildren(el('p', '', t(UI.loading)), player);
  }
  function wait(r) {
    clearTimeout(timer); timer = setTimeout(() => { box.querySelector('p')?.replaceChildren(t(UI.spotifyFail) + ' ', link(r)); box.classList.add('slow'); }, 7000);      // the frame stays: it may only be slow
  }

  const mine = press('', () => { sound.unlock(); if (T.playing) T.stop(); else { wants = false; if (ready) tell('pause'); T.play(); } paint(); }, 'pp');
  Object.assign(pos, { type: 'range', min: 0, max: 100, step: .1 }); pos.value = 0; pos.setAttribute('aria-label', t(UI.seek)); pos.oninput = () => { sound.unlock(); T.seek(pos.value / 100); pos.style.setProperty('--k', pos.value / 100); };
  mine.li = row(power, `${t(power.p)}. ${t(UI.extract)}`, mine, el('div', 'seek', pos, time));
  const rows = released.map(r => { const x = { ...r, uri: 'spotify:track:' + r.a.split('/').pop() }; x.b = press('', () => listen(x), 'pp'); x.li = row(r, t(r.p), x.b); return x; });
  const deck = el('div', 'deck', el('ol', 'tracks', mine.li, ...rows.map(r => r.li)), box); note(); paint();
  const photos = pictures(c, t);
  const book = ask(t(c.book), 'booking'), b_ = c.booking, terms = act('item book-it', el('div', 'say', el('h2', '', t(b_.h)), el('p', '', t(b_.p)), ask(t(b_.go), 'booking')), table(b_.facts, t));
  const driver = slot('driver'), label = kickLabel(t); driver.removeAttribute('aria-hidden'); driver.append(label.el); driver.onpointerenter = () => label.el.classList.add('hot'); driver.onpointerleave = () => label.el.classList.remove('hot'); const thump = () => { label.hit(speaker()); const d = device(); if (d) { d.hands.thump(sound.lag()); d.wake(); } }; label.el.onclick = thump;
  const onCone = e => { const r = driver.getBoundingClientRect(); return Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) < .41 * Math.min(r.width, r.height); }; let down = null;      // only the speaker itself, not the empty corners around it
  driver.onpointerdown = e => { if (e.button || !onCone(e)) return; if (e.pointerType !== 'touch') return thump(); down = { x: e.clientX, y: e.clientY, id: e.pointerId, push: setTimeout(() => { const d = device(); if (d) { d.hands.cone.to = -.085; d.wake(); } }, 130) }; };      // a finger may only be about to scroll: the kick comes when it lifts, and a finger that stays pushes the cone in
  for (const n of ['pointermove', 'pointerup', 'pointercancel']) driver.addEventListener(n, e => { if (!down || e.pointerId !== down.id) return; const away = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12; if (n === 'pointermove' && !away) return; clearTimeout(down.push); down = null; if (n === 'pointerup' && !away) return thump(); const d = device(); if (d) { d.hands.cone.to = 0; d.wake(); } });      // the click of the word comes from a keyboard: the pointer goes through it to the speaker
  return {
    lede: [el('p', 'links listen', book, ...c.more.map(([n, h], i) => out(t(n), h, i ? '' : 'solid')))],
    page: (lede, end) => [act('first', lede, slot('whole')), act('play-it', deck, driver), photos, terms, act('last', end, slot('whole', { close: 1 }))],
    step(dt) {
      const d = device(), b = T.playing && !matchMedia('(prefers-reduced-motion: reduce)').matches ? T.bass() : 0; beat = Math.max(b, beat * exp(-dt * 9)); if (beat > .004) { d?.hands.beat(beat); d?.wake(); moved = true; } else if (moved) { moved = false; d?.hands.beat(0); d?.wake(); }
      if (was !== T.playing) { was = T.playing; paint(); }
      const at = T.position || 0; if (document.activeElement !== pos || T.playing) pos.value = at * 100; pos.style.setProperty('--k', at); const now = clock(at * T.duration); if (time.textContent !== now) time.textContent = now;
    },
    end(again) { removeEventListener('message', heard); drop(); if (!again) T.stop(); const d = device(); d?.hands.beat(0); d?.wake(); },
  };
}

// ---------------------------------------------------------------- Unifestival: the lamps of the device, lit, and pressed by hand
function fest(c, { t, device }) {
  const say = (r, big) => el('div', 'say', el('h2', '', t(r.h)), el('p', big ? 'big' : '', t(r.p)), r.facts ? table(r.facts, t) : ''), [all, before, build_, light] = c.rows;
  const credit = el('p', 'note by-line', `${t(c.credit[0])} `); credit.append(out(c.credit[1], c.credit[2]), '.');
  return {
    page: (lede, end) => [act('first', lede, slot('whole')), act('item', say(all, true), slot('one', { flip: 1 })), pictures(c, t), credit, act('item', slot('back'), el('div', 'pair', say(before), say(build_))), act('item', say(light), slot('lamps', { flip: 1 })), act('last', end, slot('whole', { close: 1 }))],
    end() { const d = device(); if (d) { d.hands.lamps(null); d.hands.lamps_.fill(1); d.wake(); } },
  };
}

// ---------------------------------------------------------------- earlier experience: three modules. A name pulls its module out.
function past(c, { t, device }) {
  const pull = i => { const d = device(); if (d) { d.hands.module(i); d.wake(); } }, sets = ['first', 'second', 'third'];
  const rows = c.rows.map((r, i) => { const say = el('div', 'say', el('h2', '', t(r.h)), el('small', '', t(r.m)), el('p', '', t(r.p)), r.a ? out(r.a.replace(/^https:\/\/|\/$/g, ''), r.a) : ''), s = slot(sets[i], i % 2 ? { flip: 1 } : {}); return i % 2 ? act('item', say, s) : act('item', s, say); });
  return { page: (lede, end) => [act('first', lede, slot('whole')), ...rows, act('last', end, slot('whole', { close: 1 }))], end() { pull(-1); } };
}

// ---------------------------------------------------------------- a page of its own for one project, for questions and answers, and for privacy. It stands in the studio like a chapter, with pieces of the part it belongs to
function leaf(p, { t, lang, device }) {
  const signal = () => { const d = device(); d?.hands.pulse(0, 0); d?.wake(); }, links = [...(p.repo ? [[UI.code, p.repo]] : []), ...(p.links || [])];
  const show = p.img ? (() => { const m = el('img'); Object.assign(m, { src: p.img.src, alt: t(p.img.alt), width: p.img.width, height: p.img.height }); return el('div', 'shot', m); })() : slot(p.set || 'whole');
  const parts = (p.parts || []).map(([h, ps]) => el('div', '', el('h2', '', t(h)), ...ps.map(x => el('p', '', t(x))))), faq = (p.faq || []).map(([q, r]) => el('div', '', el('h2', '', t(q)), el('p', '', t(r))));
  let bare = false; const count = el('output', 'read'), net = p.mesh && press(t(UI.mesh), () => { bare = !bare; const n = device()?.mesh(bare); net.setAttribute('aria-pressed', bare); count.textContent = bare && n ? `${n.toLocaleString(lang === 'fr' ? 'fr-BE' : 'en-GB')} ${t(UI.triangles)}` : ''; }, 'hollow'); net?.setAttribute('aria-pressed', 'false');
  return {
    end() { if (bare) device()?.mesh(false); },
    lede: net ? [el('p', 'net', net, count, out(t(UI.code), p.repo))] : links.length ? [el('p', 'links listen', ...links.map(([n, h], i) => out(t(n), h, i ? '' : 'solid')))] : [],
    page: (lede, end) => [act('first', lede, show), p.img ? el('p', 'note', t(UI.screenshot)) : '', p.demo ? act('lead', demo(p.demo, { lang, onAct: signal })) : '', parts.length ? el('div', 'act parts', ...parts) : '', faq.length ? el('div', 'act parts', ...faq) : '',
      p.facts ? act('item', table(p.facts, t), slot(p.part || 'core', { flip: 1 })) : '', act('last', end, slot('whole', { close: 1 }))].filter(Boolean),
  };
}
/** The page of a project, and the chapter it stands under. */
export const pageOf = slug => PAGES.find(p => p.slug === slug), under = p => CHAPTERS.findIndex(c => c.slug === (p.up || 'studies')), after = p => { const all = PAGES.filter(x => p.up && x.up === p.up); return all[all.indexOf(p) + 1]; };

const KINDS = { code, study, axiom, fest, past };
export const build = (c, tools) => tools.leaf ? leaf(tools.leaf, tools) : KINDS[c.key](c, tools);
export function speaker() { sound.unlock(); return sound.kick(); }      // the speaker of the device was pressed. Answers which kick was heard
/** The ring and the word on the speaker of the Axiom section. hit(n): it was pressed, and kick n was heard (0: none). */
function kickLabel(t) {
  const word = () => t(matchMedia('(pointer: coarse)').matches ? UI.tap : UI.click), b = el('b', '', word()), e = el('button', 'kick', el('i'), el('i'), b); e.type = 'button'; e.setAttribute('aria-label', t(UI.kicker)); let timer = 0;
  return { el: e, hit(n) { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); clearTimeout(timer); if (n) b.textContent = `Kick ${n} / ${sound.KICKS}`; timer = setTimeout(() => { e.classList.remove('hit'); b.textContent = word(); }, 1300); } };
}
