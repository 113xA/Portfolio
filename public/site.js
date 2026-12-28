// The page: texts, places along the scroll, menu, chapters. The device itself is in device.js.
import './old.js?v=88cc7b0e04';
import { UI, CHAPTERS, LINKS, CV } from './content.js?v=88cc7b0e04';
import { STOPS, FIRST, END, flipped } from './path.js?v=88cc7b0e04';
import { arrange, covered, hull, middle, path } from './leaders.js?v=88cc7b0e04';

import { build, speaker, pageOf, under, after } from './chapters.js?v=88cc7b0e04';
import * as sound from './sound.js?v=88cc7b0e04';

const $ = id => document.getElementById(id), root = document.documentElement;
const spd = $('spd'); spd.hidden = !/[?&]fps\b/.test(location.search);      // the speed readout stands at the end of the page, away from the main controls, and only for who asks for it with ?fps in the address
const tall = matchMedia('(max-aspect-ratio: 4/5)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

let device = null, failed = false, waiting = true, day = root.classList.contains('night') ? 0 : 1;
const asked = new URLSearchParams(location.search).get('lang'); if (asked === 'fr' || asked === 'en') { store('lang', asked); try { history.replaceState(history.state, '', location.pathname + location.hash); } catch {} }      // old addresses lead here with their language
const start_ = !('paths' in root.dataset) || location.pathname === '/';      // only the start page chooses the language itself: every other address says its own
let lang = root.lang === 'fr' && 'fr' || asked || start_ && (store('lang') || (navigator.language || 'en').slice(0, 2)); if (lang !== 'fr') lang = 'en';
const t = v => typeof v === 'string' ? v : v[lang];
const button = (text, act, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = act; return b; };
const outside = (text, href) => { const a = el('a', text); a.href = href; if (!href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; } return a; };

// ---------------------------------------------------------------- the contact form, at the very end. Built once: what is typed stays when the language changes.
const local = /^(localhost|127\.0\.0\.1|\[::1\])$|\.localhost$/.test(location.hostname);      // never a real message from a test
const SEND = local || /^(www\.)?113xa\.net$/.test(location.hostname) ? '/api/contact.php' : 'https://113xa.net/api/contact.php';
let contact;
function contactForm() {
  if (contact) { contact.relabel(); return contact.form; }
  const form = el('form', '', 'contact'), button_ = el('button', '', 'solid'), note = el('p', '', 'small'), rights = el('details', '', 'small rights'), status = el('p', '', 'status'); let said = null, sending = false, begun = 0;
  form.noValidate = true; button_.type = 'submit'; status.setAttribute('role', 'status'); status.tabIndex = -1;
  // what it is about: the choice decides which other questions appear, and the title of the email
  const about = el('fieldset', '', 'about'), legend = el('legend'), missing = el('p', '', 'err'), choices = ['internship', 'booking', 'festival', 'other'].map(key => { const input = el('input'), words = el('span'), label = el('label'); Object.assign(input, { type: 'radio', name: 'subject', value: key }); label.append(input, words); return { key, input, words, label }; }), row = el('div', '', 'choices');
  missing.id = 'f-subject-err'; missing.hidden = true; about.setAttribute('aria-describedby', missing.id); row.append(...choices.map(c => c.label)); about.append(legend, row, missing); const chosen = () => choices.find(c => c.input.checked)?.key || '';
  const any = () => true, fields = [['name', 'input', 200, 'name', v => v], ['email', 'input', 320, 'email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)], ['company', 'input', 200, 'organization', any, 'internship'], ['dates', 'input', 200, 'off', any, 'internship'], ['date', 'input', 10, 'off', any, 'booking'], ['place', 'input', 200, 'off', any, 'booking'], ['budget', 'input', 200, 'off', any, 'booking'], ['message', 'textarea', 20000, 'off', v => v]].map(([key, tag, max, auto, ok, only]) => {
    const input = el(tag), label = el('label'), error = el('p', '', 'err'), box = el('div', '', 'field');
    Object.assign(input, { id: 'f-' + key, name: key, maxLength: max, required: !only }); if (key === 'date') input.type = 'date'; if (only) box.classList.add('more'); input.setAttribute('autocomplete', auto); if (key === 'email') { input.type = 'email'; input.spellcheck = false; } if (tag === 'textarea') input.rows = 4;
    label.htmlFor = input.id; error.id = input.id + '-err'; error.hidden = true; input.setAttribute('aria-describedby', error.id); box.append(label, input, error);
    const f = { key, input, label, error, box, only, check() { const good = !!ok(input.value.trim()); input.setAttribute('aria-invalid', !good); error.hidden = good; return good; } };
    input.oninput = () => { if (!error.hidden) f.check(); };
    return f;
  });
  const some = f => !f.only || f.only === chosen(), sort = () => { for (const f of fields) f.box.hidden = !some(f); if (chosen()) missing.hidden = true; }; about.onchange = sort;
  form.addEventListener('input', () => { begun ||= performance.now(); });
  const trap = el('input'), hidden = el('div', '', 'trap'); Object.assign(trap, { name: 'website', tabIndex: -1 }); trap.setAttribute('autocomplete', 'off'); trap.setAttribute('aria-label', 'website'); hidden.setAttribute('aria-hidden', 'true'); hidden.append(trap);
  const say = key => { said = key; status.className = 'status' + (key && key !== 'sent' ? ' bad' : ''); status.replaceChildren(); if (!key) return; status.append(t(UI.form[key])); if (key === 'failed' || key === 'limited') status.append(' ', outside(LINKS[0][0], LINKS[0][1])); };
  const relabel = () => { form.setAttribute('aria-label', t(UI.contact)); legend.textContent = t(UI.form.subject); missing.textContent = t(UI.form.subjectError); for (const c of choices) c.words.textContent = t(UI.form.subjects[c.key]); for (const f of fields) { f.label.textContent = t(UI.form[f.key]); if (f.only) f.label.append(' ', el('small', t(UI.form.optional))); else f.error.textContent = t(UI.form[f.key + 'Error']); } button_.textContent = t(UI.form[sending ? 'sending' : 'send']); note.textContent = t(UI.form.note); { const all = el('a', t(pageOf('privacy').name)); all.href = '#/privacy'; rights.replaceChildren(el('summary', t(UI.form.privacy)), ...UI.form.rights.map(x => el('p', t(x))), all); real(rights); } say(said); };
  form.onsubmit = async e => {
    e.preventDefault(); if (sending) return;
    const bad = fields.filter(f => some(f) && !f.check()); say(null); missing.hidden = !!chosen(); if (!chosen()) return choices[0].input.focus(); if (bad.length) return bad[0].input.focus();
    const data = Object.fromEntries([['subject', chosen()], ...fields.filter(some).map(f => [f.key, f.input.value.trim()]), ['website', trap.value], ['took', Math.round((performance.now() - begun) / 100) / 10]]);      // took: seconds since the first letter, programs fill it in at once
    sending = true; button_.disabled = true; relabel(); let result = 'failed';
    try { const r = await fetch(SEND, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(20000) }); if (r.status === 429) result = 'limited'; else { const a = await r.json(); if (r.ok && a.ok === true) result = 'sent'; else if (a.error === 'domain') result = 'domain'; } } catch { }
    sending = false; button_.disabled = false; if (result === 'sent') { form.reset(); begun = 0; sort(); } relabel(); say(result); (result === 'sent' ? status : result === 'domain' ? fields[1].input : button_).focus({ preventScroll: true });
  };
  form.addEventListener('wheel', e => { const a = e.target.closest('textarea'); if (a && (e.deltaY < 0 ? a.scrollTop > 0 : a.scrollTop + a.clientHeight < a.scrollHeight - 1)) e.stopPropagation(); });      // a long message scrolls in its box, not the page
  sort(); form.append(about, ...fields.map(f => f.box), hidden, button_, note, rights, status); contact = { form, relabel, pick(key) { const c = choices.find(c => c.key === key); if (c) { c.input.checked = true; sort(); } } }; relabel();
  return form;
}

// The keyboard of a phone lies over the lower half of the page, and the form is the last thing on it: there is nothing left to scroll. So the page grows by the height of the keyboard, and the field stands in the middle of what is still seen
let typing = null;
{ const v = window.visualViewport; let bye = 0;
  const lift = () => {
    if (!typing || !v || v.scale > 1.01) return; const keys = Math.round(root.clientHeight - v.height); if (keys < 120) return;
    root.style.setProperty('--keys', keys + 'px'); measure(); const r = typing.closest('.field').getBoundingClientRect(), roof = Math.max(v.offsetTop, document.querySelector('header').getBoundingClientRect().bottom) + 12, base = v.offsetTop + v.height - 12;
    if (r.top >= roof && r.bottom <= base) return; const by = r.height > base - roof ? r.top - roof : (r.top + r.bottom - roof - base) / 2; halt(); jump(scrollY + by); moved();
  };
  v?.addEventListener('resize', lift);
  addEventListener('focusin', e => { clearTimeout(bye); typing = matchMedia('(pointer: coarse)').matches && e.target.closest?.('.contact .field') && e.target.matches('input,textarea') ? e.target : null; if (typing) { lift(); setTimeout(lift, 350); } });
  addEventListener('focusout', () => { bye = setTimeout(() => { typing = null; if (root.style.getPropertyValue('--keys')) { root.style.removeProperty('--keys'); measure(); moved(); } }, 250); });
}

// ---------------------------------------------------------------- the places: closed, open, five parts, closed again
const cv = cls => { const a = outside(t(CV[0]), t(CV[1])); a.href = '/' + t(CV[1]); if (cls) a.className = cls; return a; };
const headline = first => { const h = el(first ? 'h1' : 'div', UI.h1, 'name'); return h; }, retitle = first => { const h = places[0].inner.querySelector('.name'); if (h.tagName !== (first ? 'H1' : 'DIV')) h.replaceWith(headline(first)); };      // a page has one main heading: the name, or the title of the open chapter
const places = [];      // {box, inner}, in the order of path.js
function drawPlaces() {
  const main = $('path'), y = scrollY, make = (id, ...kids) => { const box = el('section', '', 'place'), inner = el('div', '', 'inner'); box.id = 'p-' + id; inner.append(...kids); box.append(inner); return { box, inner }; };
  const text = (cls, ...kids) => { const d = el('div', '', 'text ' + cls); d.append(...kids); return d; };
  const foot = el('div', '', 'foot'); foot.append(button(t(UI.again), () => visit(''), 'again'), spd);
  const labels = el('div'); labels.id = 'labels';
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); labels.append(svg);
  for (const c of CHAPTERS) { const a = el('a', t(c.name)), g = document.createElementNS(NS, 'g'), dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 3); g.append(dot, document.createElementNS(NS, 'path')); svg.append(g); a.href = '#/' + c.slug; labels.append(a); }
  const seeks = el('p', t(UI.seekLine), 'seeks'), now = el('p', '', 'now'), proof = el('a', t(UI.proof)), write_ = el('a', t(UI.write), 'solid'); proof.href = '#/pacman'; seeks.append(' ', proof); write_.href = '#contact'; now.append(write_, cv('hollow'));
  const links = el('p', '', 'links'); links.append(...LINKS.map(([n, h]) => outside(n, h))); links.children[0].after(outside(t(CV[0]), t(CV[1]))); { const me = el('a', t(UI.about)); me.href = '#/about'; links.children[1].after(me); }
  begin.onclick = () => go(1, false); beginText();
  places.splice(0, places.length,
    make('home', text('hero', headline(shown < 0), el('p', t(UI.lead)), seeks, now), el('p', t(byHand ? UI.hintTall : UI.hint), 'hint'), begin),
    make('inside', labels, el('p', t(UI.inside), 'hint')),
    ...CHAPTERS.map((c, i) => { const go = el('a', t(UI.openIt), 'go'); go.href = '#/' + c.slug; go.setAttribute('aria-label', `${t(UI.openIt)}: ${t(c.name)}`); const m = make(c.slug, text('stop c-' + c.key + (flipped(i) ? ' flip' : ''), el('h2', t(c.name)), el('p', t(c.intro)), go, c.key === 'axiom' ? '' : el('p', t(UI.toys[c.key]), 'toy'))); return m; }),
    make('contact', text('hero', el('h2', t(UI.last)), links, contactForm(), foot)));
  main.replaceChildren(...places.map(p => p.box)); if (sheet) attach();
  places.forEach(({ inner }, i) => inner.addEventListener('focusin', () => { if (Math.abs(where(scrollY) - i) > .3) go(i, false); }));
  measure(); window.scrollTo({ top: y, behavior: 'instant' }); show(where(scrollY));
}

// scroll position to place and back. Every place is one screen of scroll, and its middle point is an anchor.
let marks = [], width = innerWidth, laid = root.clientWidth;
function measure() { const h = places[0].inner.offsetHeight; marks = places.map(({ box }) => [box.offsetTop, box.offsetTop + Math.max(0, box.offsetHeight - h)]); if (sheet) { top = sheet.box.offsetTop; for (const s of sheet.slots) s.at = placeOf(s.el); } }
function where(y) {      // y can lie above the first place: Safari on iPhones gives a scroll position below zero, already while the page loads
  if (shown >= 0 && y >= marks[shown + FIRST][0]) return shown + FIRST;      // an open chapter: the device stays where it is
  for (let i = 0; i < marks.length; i++) { const [a, b] = marks[i]; if (y < a) { if (!i) return 0; const c = marks[i - 1][1]; return i - 1 + clamp((y - c) / (a - c)); } if (y <= b) return i; }
  return END;
}
function yOf(u) { const i = Math.min(END, Math.floor(u)), k = u - i; return k ? marks[i][1] + (marks[i + 1][0] - marks[i][1]) * k : marks[i][0]; }
let put = 0; const jump = y => { window.scrollTo({ top: y, behavior: 'instant' }); put = scrollY; };

// ---------------------------------------------------------------- how the page moves. Free: the wheel pushes it, it rolls out slowly, and stays where it stops. Only when it comes to rest close to an anchor, the anchor draws it in, gently.
// Trip: the page scrolls to another place in one smooth movement. A turn of the wheel the other way takes over at any moment.
// The device is heavy: the first push hardly moves it, the next ones do, and then it rolls for long. The page of a chapter is light, like any page.
const HEAVY = { drag: 1.3, grip: 4.6, gain: 1.5 }, LIGHT = { drag: 1.75, grip: 7.5, gain: 1.25 }, HEAVE = 180, PULL = 2, CATCH = .3, LEAN = .2;      // friction per second; how fast a push gets hold of the page; pixels moved per pixel pushed; how many pixels of push it takes to get the device going; strength of the magnet; speed in screens per second below which it takes hold; how far on the way to the next anchor the reader must be to be drawn there and not back
const ride = { on: false, y: 0, v: 0, push: 0, t: 0, last: 0, to: null, pull: 0, heave: 0, dir: 0, lean: 0, back: 0, backAt: 0, trip: null }, finger = matchMedia('(pointer: coarse)').matches;
const FASTEST = [.7, .3];      // seconds that one screen takes at least, however hard the wheel is turned: past the parts of the device, and in the text of a chapter
let via = null, want = '', idle = 0, touching = false;      // via: the places whose text may show during a trip; want: the part that performs as soon as it is in view
const feel = () => shown >= 0 && here_() >= top - 1 ? LIGHT : HEAVY, here_ = () => ride.on ? ride.y : scrollY, limit = () => root.scrollHeight - innerHeight, screens = d => Math.abs(d) / innerHeight;
function start() {
  clearTimeout(idle); if (!ride.on) { put = scrollY; Object.assign(ride, { on: true, y: scrollY, v: 0, push: 0, t: performance.now(), to: null, pull: 0 }); if (device) device.wake(); else requestAnimationFrame(ticks); } root.classList.add('riding');
}
function trip(to, time, done, near = 0) {      // near: this many pixels before the end the next movement takes over, without a stop
  to = clamp(to, 0, limit()); if (reduce.matches) { halt(); jump(to); moved(); arrived(); return done?.(); }
  start(); const d = to - ride.y; let T = time || clamp(.75 + .28 * screens(d), .8, 2.3); if (ride.v * d > 0) T = Math.min(T, Math.max(.35, 2.6 * d / ride.v));
  const v = ride.v * T; Object.assign(ride, { push: 0, to: null, pull: 0, trip: { from: ride.y, to, T, t: 0, near, done, c: [v, 10 * d - 6 * v, 8 * v - 15 * d, 6 * d - 3 * v] } });
}
function ticks(now) { step(now); if (!device && ride.on) requestAnimationFrame(ticks); }
function step(now) {      // called at the start of every picture of the device, so that page and device move together
  if (want && device?.part === want && device.perform()) want = ''; if (landing && now >= landAt && (!device || device.way > .9 || now > landAt + 1600)) { const f = landing; landing = null; f(); }
  if (out.on) leaving(now); if (!ride.on) return;
  if (Math.abs(scrollY - put) > 4 && !(finger && ride.trip)) { halt(); moved(); later(170); return; }      // the scrollbar was pulled: it wins. A phone has none: there it is Safari, which reports an old place while the page moves
  const dt = clamp((now - ride.t) / 1000, 0, .05), q = ride.trip; ride.t = now; let end = false; const { drag, grip } = feel(), most = innerHeight / FASTEST[feel() === LIGHT ? 1 : 0];
  if (q) {
    q.t += dt; const k = Math.min(1, q.t / q.T), [c1, c3, c4, c5] = q.c; end = k === 1; ride.y = end ? q.to : q.from + k * (c1 + k * k * (c3 + k * (c4 + k * c5))); ride.v = end ? 0 : (c1 + k * k * (3 * c3 + k * (4 * c4 + k * 5 * c5))) / q.T;
    if (!end && q.near && Math.abs(q.to - ride.y) < q.near) { jump(ride.y); moved(); const f = q.done; q.near = 0; q.done = null; return f(); }
  } else {
    if (ride.to === null && now - ride.last > 140 && Math.abs(ride.v + ride.push) < CATCH * innerHeight) { const to = closest(ride.y + (ride.v + ride.push) / drag, ride.dir, ride.lean || LEAN); if (to !== null) { ride.to = to; ride.pull = 0; const short = (to - ride.y) * ride.dir < 0; ride.back = short ? ride.dir : 0; ride.backAt = now; } else if (Math.abs(ride.v) + Math.abs(ride.push) < 5) end = true; }
    for (let n = Math.ceil(dt / .004), h = dt / n; n-- > 0;) {
      ride.push = clamp(ride.push, -most - ride.v, most - ride.v); const f = ride.push * (1 - Math.exp(-grip * h)); ride.push -= f; ride.v = clamp(ride.v + f, -most, most);
      if (ride.to === null) ride.v *= Math.exp(-drag * h); else { ride.pull = Math.min(1, ride.pull + h / .7); const w = PULL * ride.pull; ride.v += (w * w * (ride.to - ride.y) - Math.max(drag, 2 * w) * ride.v) * h; }
      ride.y += ride.v * h;
    }
    const max = limit(); if (ride.y < 0 || ride.y > max) { ride.y = clamp(ride.y, 0, max); const v = ride.v + .5 * ride.push; ride.v = ride.push = 0; if (ride.y === max) { out.since = now; roll(v); } } if (ride.to !== null && Math.abs(ride.y - ride.to) < .6 && Math.abs(ride.v) < 12) { ride.y = ride.to; end = true; }
  }
  if (end) { ride.trip = null; via = null; } jump(ride.y); moved(); if (end) { ride.on = false; ride.v = 0; q?.done?.(); if (!ride.on) arrived(); }      // done may set off again
}
function halt() { opening(false); if (out.on) stay(); endTour(); landing = null; ride.on = false; ride.v = ride.push = 0; ride.trip = null; via = null; want = ''; root.classList.remove('riding'); }
function arrived() { root.classList.remove('riding'); if (shown >= 0 && here_() <= marks[shown + FIRST][0] + 1) unmount(true); follow(); keep(); }

const anchors = () => shown >= 0 ? [...marks.slice(0, shown + FIRST + 1).map(m => m[0]), top] : marks.map(m => m[0]);
const closest = (y, dir, lean = LEAN) => {      // null: the page stays where the reader leaves it: while the device is not fully open, inside a chapter, and after the last anchor
  if (shown >= 0 ? y >= top - 1 : y < marks[finger ? 0 : 1][0] || y >= marks[END][0]) return null;      // on a phone it never rests half open
  const all = shown >= 0 ? [marks[shown + FIRST][0], top] : marks.slice(finger ? 0 : 1).map(m => m[0]); let i = 0; while (i < all.length - 2 && y >= all[i + 1]) i++;
  const k = (y - all[i]) / (all[i + 1] - all[i]); return all[k > (dir > 0 ? lean : dir < 0 ? 1 - lean : .5) ? i + 1 : i];
};
function settle() {      // the page was moved by something else than the wheel and is still now
  if (ride.on || out.dir || tour || opens || typing) return; if (device?.busy || touching) { idle = setTimeout(settle, 120); return; }
  const to = reduce.matches ? null : closest(scrollY, ride.dir); if (to === null || Math.abs(to - scrollY) < 1) return arrived(); start(); ride.last = 0;
}
const later = ms => { clearTimeout(idle); idle = setTimeout(settle, ms); };
addEventListener('wheel', e => {
  if (e.ctrlKey || e.shiftKey || root.classList.contains('menu')) return; if (reduce.matches) { const n = performance.now(), run = n - calm < 250; if (run) calm = n; if (run || e.deltaY > 0 && atEnd()) e.preventDefault(); if (!run && e.deltaY > 0 && atEnd()) tug(e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1)); return; } e.preventDefault();
  const d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1); if (!d || Math.abs(d) < 4 && (ride.trip || ride.to !== null)) return;      // the last breath of a touchpad does not disturb the magnet
  if (out.dir || tour) { if (d < 0) { if (d < -3) turnBack(); } else { if (out.dir) out.dir = 1; if (landing) landAt = 0; } return; }      // on the way to the next chapter: scrolling on changes nothing, scrolling back turns the journey round
  if (landing) { if (d > 0) { landAt = 0; return; } landing = null; want = ''; device?.rest(); }      // on the way to a chapter: scrolling on changes nothing, scrolling back stops at the part
  if (ride.trip && d * (ride.trip.to - ride.y) > 0) return;      // the same way as the trip: it goes on
  if (d > 0 && atEnd()) return tug(d); const f = feel(), t_ = performance.now(), slow = Math.abs(ride.v) + Math.abs(ride.push) < .2 * innerHeight;
  if (d < 0) out.held = -1e4; if (d * ride.v < 0) ride.heave = 0; else if (slow) ride.heave *= Math.exp(-2 * Math.max(0, t_ - ride.last - 150) / 1000); const was = ride.heave; ride.heave = Math.min(1, was + Math.abs(d) / HEAVE); const g = (was + ride.heave) / 2, hold = f === LIGHT ? 1 : .3 + .7 * g * g * (3 - 2 * g); ride.dir = Math.sign(d); ride.lean = ride.back === ride.dir && t_ - ride.backAt < 8000 ? .03 : LEAN;      // drawn back once: the next push the same way goes on, however slowly the wheel is turned
  start(); if (ride.trip) { ride.trip = null; via = null; want = ''; ride.v = clamp(ride.v, -1.5 * innerHeight, 1.5 * innerHeight); } if (d * ride.v < 0) ride.v *= .5; if (d * ride.push < 0) ride.push = 0;
  ride.to = null; ride.push += d * f.gain * hold * f.drag; if (Math.abs(d) >= 4) ride.last = performance.now();
}, { passive: false });
function hop(n) { const all = anchors(), y = ride.trip ? ride.trip.to : here_(); let i = 0; all.forEach((a, k) => { if (Math.abs(a - y) < Math.abs(all[i] - y)) i = k; }); const to = all[clamp(i + n, 0, all.length - 1)]; trip(to, Math.max(.9, 1.3 * FASTEST[0] * screens(to - here_()))); }
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || root.classList.contains('menu') || e.target.closest?.('input,textarea,select')) return; const n = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!n || e.key === ' ' && e.target.closest?.('a,button')) return;
  if (tour || out.dir) { e.preventDefault(); if (n < 0) turnBack(); return; }
  if (n > 0 && atEnd()) { e.preventDefault(); if (!e.repeat) tug(NEED * .6, true); return; }
  const y = ride.trip ? ride.trip.to : here_(); if (shown >= 0 && (y > top + 1 || n > 0 && y > top - 1)) return;      // inside a chapter the keys scroll as they always do
  e.preventDefault(); if (e.target.getAttribute?.('role') === 'application' && e.target.id !== 'gl') return; hop(n);
});
// ---------------------------------------------------------------- the way out of a chapter. The page stops at its end; scrolling on pulls against it and the last piece begins to move. Past the point it flies back into the device, the camera goes on to the next part, and that chapter opens.
// The end is soft: the page rolls a little past it, and comes back up together with the bar. Pulled until the bar is full, it snaps further down, and only then the piece flies home.
const NEED = 680, SWIPE = 260, GIVE = .14, HOMEWARD = .92, SLACK = 600, SOFT = .20, SNAP = .3, DROP = .3;      // pixels of wheel, pixels of finger to pass the point; how much of the flight the pull already shows; its seconds; ms without a push before it goes back; how far the page goes past its end, in screens; seconds and screens of the snap
const stiff = () => 1.15 - .55 * out.e;      // the further it is pulled, the less a push moves it
const out = { on: false, e: 0, v: 0, s: 0, h: 0, snap: 0, b: 0, dir: 0, since: 0, last: 0, held: 0, prev: 0, roll: false, live: false, sent: false, t: 0 };      // e: how far it is pulled, v: the speed of its way back, s: the same, smoothed; h: the flight, 0 to 1; snap: seconds of the snap; b: seconds of the way back; held: the last push that counted; roll: it only rolled past the end; since: when the page came to its end; live: this push began after that: after a short pause, or by insisting for a second; sent: the address is already the next one
const past_ = () => { if (!device || reduce.matches || !out.on) return 0; const k = clamp(out.snap / SNAP); return innerHeight * (SOFT * out.s + DROP * (1 - (1 - k) ** 3)); };      // how far the page is past its end, in pixels
function roll(v) {      // the page came to its end at this speed: it does not stop dead
  if (!device || reduce.matches || shown < 0 || leaf || out.dir || tour || out.e || v < 60) return; const now = performance.now(); const far = 4.6 * SOFT * innerHeight; Object.assign(out, { on: true, roll: true, held: -1e4, v: far * Math.tanh(1.2 * v / far) / (SOFT * innerHeight), t: now }); device.wake();
}
const atEnd = () => shown >= 0 && !leaf && !ride.trip && here_() >= limit() - 2, onward = () => CHAPTERS[shown + 1] ? '#/' + CHAPTERS[shown + 1].slug : '#contact';
function tug(d, key) {
  const now = performance.now(), fresh = now - Math.max(out.last, ride.last) > 200, firm = now > out.since + 1000 && d >= 8 && d >= out.prev * .98; out.last = now; out.prev = d;
  if (!key) { if (now < out.since + 250) { out.live = false; return; } if (fresh || firm) out.live = true; if (!out.live) return; }      // what is left of the scroll that brought the reader here does not count
  if (!out.on) out.t = now; out.on = true; out.roll = false; out.held = now; out.e = clamp(out.e + Math.min(key ? .42 : .2, d / NEED) * stiff()); paint(); if (device && !reduce.matches) device.wake(); else if (out.e >= 1) return cross(); else { clearTimeout(idle); idle = setTimeout(still_, 700); }
}
function paint() { if (!sheet) return; sheet.box.style.setProperty('--pull', (reduce.matches || !device ? out.e : Math.max(out.s, out.dir > 0 ? 1 : 0)).toFixed(3)); { const o = past_(); sheet.box.style.transform = o > .05 ? `translateY(${-o.toFixed(2)}px)` : ''; } const more = sheet.box.querySelector('.pull'); if (!more) return; more.classList.toggle('idle', !out.e && !out.dir); more.firstChild.textContent = t(touching && out.e >= 1 ? UI.release : UI.keepOn); }
let tour = null;      // the journey from one chapter to the next, after the part is home: i, j; back: turned round
const endTour = () => { tour = null; root.classList.remove('flying'); };
function turnBack() {      // at any moment, back to the end of the chapter it came from, the way it came
  if (out.dir) { out.dir = -1; return; } if (!tour || tour.back) return; const { i, j } = tour; tour.back = true; landing = null; want = ''; device.rest();
  const inside = () => { mount(i); sheet.box.classList.add('gone'); jump(limit()); endTour(); root.classList.add('flying'); Object.assign(out, { on: true, e: 1, s: 1, h: .999, snap: SNAP, dir: -1, sent: true, t: performance.now() }); moved(); };
  const over = () => { trip(yOf(i + FIRST), .9, inside); via = [-1]; }; if (shown >= 0) { trip(yOf(j + FIRST), .6, over, .015 * innerHeight); via = [-1]; } else over();
}
function still_() { if (!tour) root.classList.remove('flying'); Object.assign(out, { on: false, e: 0, v: 0, s: 0, h: 0, snap: 0, b: 0, roll: false, dir: 0, live: false, prev: 0, sent: false }); if (sheet) { sheet.box.classList.remove('gone'); paint(); } }
function stay() { if (out.sent) write('replaceState', history.state, '#/' + CHAPTERS[shown].slug); still_(); if (sheet) { moved(); if (document.activeElement === document.body) focusIn(); } }
function abandon() { if (tour) halt(); if (out.on) { still_(); if (sheet) moved(); } }      // the reader chose another way: the address is theirs
let calm = -1e4;      // when a chapter was last changed without movement: the rest of that same push must not scroll the new page
function cross(sent = false) {
  if (!device || reduce.matches) { const to = onward(); still_(); calm = performance.now(); return sent ? route(false) : visit(to); }
  const next = CHAPTERS[shown + 1]; sound.latch(); turn++; ride.on = false; ride.v = ride.push = 0; keep(); if (next) device.ready(next.key); device.rest(); Object.assign(out, { on: true, e: 1, v: 0, b: 0, dir: 1, sent, ...(out.on ? {} : { t: performance.now() }) }); root.classList.add('flying'); device.wake();
}
function leaving(now) {
  const dt = clamp((now - out.t) / 1000, 0, .05); out.t = now;
  if (!out.dir) {
    if (!touching && now - out.held > SLACK && out.e < 1) { const [k, c] = out.roll ? [16, 8] : [58, 19]; for (let n = 5, h = dt / 5; n--;) { out.v += (-k * out.e - c * out.v) * h; out.e += out.v * h; } if (out.e < 0 || out.e < .003 && Math.abs(out.v) < .05) out.e = out.v = 0; } else out.v = 0;      // let go, it comes back up without a knock, and the bar with it
    out.s += (out.e - out.s) * (1 - Math.exp(-(out.roll ? 45 : 10) * dt)); if (!touching && out.e >= 1 && out.s > .965) return cross(); out.h = GIVE * out.s; if (!out.e && !out.v && out.s < .003) still_(); else paint(); return moved();
  }
  if (out.dir > 0 && out.snap < SNAP) { out.snap += dt; out.s += (1 - out.s) * (1 - Math.exp(-16 * dt)); if (out.snap > SNAP * .4) sheet.box.classList.add('gone'); paint(); return moved(); }
  if (out.dir < 0 && out.h < .45) { sheet.box.classList.remove('gone'); out.b += dt; const r = 9 * clamp(out.b / .22) * dt; out.snap *= Math.exp(-r); out.s *= Math.exp(-r); }      // the page comes back softly from where it was
  out.h = Math.max(0, out.h + out.dir * dt / HOMEWARD); paint(); if (out.dir < 0 && out.h <= 0) return past_() < .6 ? stay() : moved(); if (out.h < 1) return moved();
  const i = shown, { sent } = out, to = onward(); out.sent = false; unmount(); if (!sent) write('pushState', { from: here() }, to); else if (here() !== to) write('replaceState', history.state, to); tour = { i, j: i + 1 }; root.classList.add('flying'); ride.dir = 1; via = [-1]; jump(yOf(i + FIRST)); moved();
  if (CHAPTERS[i + 1]) trip(yOf(i + 1 + FIRST), 1.2, () => into(i + 1, 170, 1.35), .03 * innerHeight); else { trip(yOf(END), 1.9, () => { endTour(); const h = places[END].inner.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }); via = [END]; }
}
let opens = false; function opening(on) { if (opens !== on) { opens = on; root.classList.toggle('opening', on); } }      // a chapter is on its way: a second tap or a small swipe does not stop it
let finger_ = 0, from_ = 0, extra = false;      // extra: the finger came down when the page was already at its end
// On a phone the page between the parts is turned like a sheet: it follows the finger, and then goes to the next place and no further. Swipes that follow without a pause belong to the same turn, so the hastiest burst goes one step. An open chapter and the contact form scroll like any page
const PAUSE = 450; let swipe = null, lastTouch = -1e4, stamp = -1e4, pid = null;      // PAUSE: milliseconds without a finger that end a burst, by the clock of the finger (stamp) and by ours: a phone that stutters hears of a touch late
const sheets = e => finger && shown < 0 && !typing && !reduce.matches && !out.dir && !tour && !opens && e.touches.length === 1 && !root.classList.contains('menu') && !(window.visualViewport?.scale > 1.01) && !e.target.closest?.('input, textarea, dialog, .dev-panel'), placeAt = y => { let i = END; while (i && y < marks[i][0] - 2) i--; return i; };
addEventListener('pointerdown', e => { pid = e.pointerId; }, { capture: true, passive: true });
addEventListener('touchstart', e => {
  touching = true; finger_ = from_ = e.touches[0].clientY; extra = atEnd(); const now = performance.now(), going = !!ride.trip; swipe = null;
  if (sheets(e) && (going || scrollY <= marks[END][0] + 2)) {
    const far = going ? Math.abs(ride.trip.to - ride.y) : 0, base = going ? placeAt(ride.trip.to) : placeAt(scrollY), locked = Math.min(now - lastTouch, e.timeStamp - stamp) < PAUSE || far > .12 * innerHeight; lastTouch = now;
    if (!going || !locked) halt(); swipe = { x: e.touches[0].clientX, y: from_, from: scrollY, base, locked, own: false, v: 0, at: now, born: e.timeStamp }; return;
  }
  lastTouch = now; if (!out.dir && !tour && !opens) halt();
}, { passive: true });
addEventListener('touchmove', e => {
  stamp = e.timeStamp; const s = swipe; if (!s) return; lastTouch = performance.now(); const { clientX: x, clientY: y } = e.touches[0], d = s.y - y;
  if (e.touches.length > 1 && !s.own) { swipe = null; return; }
  if (!s.own) { if (Math.hypot(d, x - s.x) < 10) { if (e.cancelable && (s.locked || (d > 0 ? s.base < END : d < 0 ? s.base : s.base && s.base < END))) e.preventDefault(); return; }      /* Safari asks only once, at the first movement */ const back = d < 0; if (Math.abs(x - s.x) > Math.abs(d) || !e.cancelable || !s.locked && (back ? !s.base : s.base === END)) { swipe = null; return; } s.own = true; s.last = s.y; $('gl').dispatchEvent(new PointerEvent('pointercancel', { pointerId: pid ?? 1, pointerType: 'touch', bubbles: true })); }      // sideways the finger belongs to the device
  e.preventDefault(); if (s.locked) return; const t_ = Math.max(1, lastTouch - s.at); s.v += ((s.last - y) / t_ - s.v) * .5; s.last = y; s.at = lastTouch; root.classList.add('riding'); jump(clamp(s.from + d, marks[Math.max(0, s.base - 1)][0], marks[Math.min(END, s.base + 1)][0])); moved();
}, { passive: false });
function turnSheet(e) {      // the finger lets go. Answers whether the swipe was one of ours. A busy phone may send only its first and its last point, or scroll by itself before it asks: what counts is where the finger went down and where it left
  const s = swipe, p = e.changedTouches[0]; swipe = null; stamp = e.timeStamp; lastTouch = performance.now(); if (!s || !p) return false;
  const all = s.y - p.clientY, dir = Math.sign(all), far = Math.abs(all); if (!s.own && (far < 12 || Math.abs(p.clientX - s.x) > far || !s.locked && (dir < 0 ? !s.base : s.base === END))) return false;
  if (s.locked) { if (!ride.on) later(160); return true; }
  const v = Math.max((lastTouch - s.at < 90 ? s.v : 0) * dir, far / Math.max(30, e.timeStamp - s.born)), back = s.own && lastTouch - s.at < 90 && s.v * dir < -.1, on = e.type === 'touchend' && dir && !back && (v > .25 || far > .12 * innerHeight), i = clamp(s.base + (on ? dir : 0), 0, END);
  ride.dir = dir; trip(marks[i][0], on ? .75 : .45); if (on) via = null; return true;
}
addEventListener('touchmove', e => {      // at the end of a chapter the finger pulls the next one in; it goes when the finger lets go
  const y = e.touches[0].clientY, d = finger_ - y; finger_ = y; if (out.dir || tour) { if (y - from_ > 40) turnBack(); return; } if (!extra || root.classList.contains('menu') || e.touches.length > 1 || !out.e && !atEnd() || !d || d < 0 && !out.e) return; if (!out.on) out.t = performance.now(); out.on = true; out.roll = false; out.last = out.held = performance.now(); out.e = clamp(out.e + d / SWIPE * stiff()); paint(); device?.wake();
}, { passive: true });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (!e.touches.length) { touching = false; if (e.type === 'touchend' && out.e >= 1 && !out.dir) return cross(); if (turnSheet(e)) return; if (!tour && !out.dir && !opens) { out.last = out.held = performance.now() - SLACK; later(160); } } }, { passive: true });

// the page moved, by the glide or by hand
let lastY = 0, lastT = 0, lastEnd = 0, ended = false;      // ended: the page stood at its end, to keep it there when the window changes
function moved() {
  if (finger && root.clientWidth !== laid) return;      // a phone was turned: the browser scrolls before it says so, and that is not the visitor's doing
  const y = here_(), now = performance.now(), dt = now - lastT; ended = shown >= 0 && y >= limit() - 2; if (dt > 4) { if (!ride.on && !touching && dt < 120 && shown >= 0 && y >= limit() - 2 && lastY < limit() - 2 && y - lastY < .6 * innerHeight) { out.since = now; roll((y - lastY) / dt * 1000); } if (!ride.on && Math.abs(y - lastY) > .5) ride.dir = Math.sign(y - lastY); if (dt < 120) device?.load((y - lastY) / innerHeight * 1000 / dt); lastY = y; lastT = now; lastEnd = limit(); } if (shown >= 0) { const m = marks[shown + FIRST][0], to = ride.trip ? ride.trip.to : ride.to; if (y < m - 1 && !(ride.trip && to > m - 1) || ride.on && to === m && y < m + .02 * innerHeight) unmount(true); }      // scrolled back past the part: the chapter is closed
  const u = where(y); if (u > .08) knows(); if (device) device.at = u; else show(u); if (failed || waiting) still(); if (shown < 0) return;
  const k = clamp((y - marks[shown + FIRST][0]) / (top - marks[shown + FIRST][0])); places[shown + FIRST].inner.classList.toggle('away', k > .04); root.classList.toggle('paged', k > .97); root.classList.toggle('deeper', y > top + 40); studio(y, k);
}
let sheet = null, top = 0;
const placeOf = el => { if (!el.offsetWidth) return null; let x = 0, y = 0; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };

// an open chapter stands in the studio itself: the device goes up with the page and its part turns away; the places in the page (slots) are filled with the pieces of that part
function studio(y, k) {
  if (!device) return; const H = innerHeight, s = (y - marks[shown + FIRST][0]) / H, g = clamp((k - .04) / .5), key = CHAPTERS[shown].key, late = 1 - clamp((k - .42) / .5), wait = late * late * (3 - 2 * late);      // the first pieces come in from below while the device leaves above
  const h = out.h * out.h * (3 - 2 * out.h), over = past_(), rise = Math.max(0, s - .04), end = sheet.slots.length - 1;      // h: how far the last piece has flown back into the device
  device.page({ key, home: h, gone: g * g * (3 - 2 * g) * (1 - h), rise: h ? Math.min(rise, 1.15 * (1 - h)) : rise, heat: k * (1 - h), items: k < .42 ? [] : sheet.slots.map(({ id, set, close, flip, at }, n) => at && { id, key, set, close, flip, home: n === end ? h : 0, x: at.x, y: at.y - y + (n ? 0 : wait * H * .7) - over - (n === end ? 0 : Math.max(0, h - GIVE * GIVE * (3 - 2 * GIVE)) * H * .8), w: at.w, h: at.h, p: (y + H - at.y) / (H + at.h) }).filter(Boolean) });
}

// The needle of the dial: between two chapters it stands between their marks, before the first one it is not there.
let dial = null, tuned = '';
function tune(u) {
  const box = $('menu'), across = innerWidth > 1180; if (!dial || dial.w !== innerWidth || dial.n !== lang) { const m = [...box.querySelectorAll('a')].map(a => across ? a.offsetLeft + a.offsetWidth / 2 : a.offsetTop + a.offsetHeight / 2); if (!m.length || !m.at(-1)) return; dial = { w: innerWidth, n: lang, m: [across ? m[0] * .12 : 0, ...m] }; }
  const k = clamp(u - FIRST + 1, 0, dial.m.length - 1), i = Math.min(Math.floor(k), dial.m.length - 2), x = (dial.m[i] + (dial.m[i + 1] - dial.m[i]) * (k - i)).toFixed(1) + 'px';
  if (x !== tuned) { box.style.setProperty('--x', tuned = x); box.style.setProperty('--on', clamp(k * 4).toFixed(2)); }
}

// how much of each place's text is there
let seen = [];
function show(u, arrived = 1) {
  places.forEach(({ inner }, i) => {
    const d = Math.abs(u - i), v = via && !via.includes(i) ? 0 : Math.round(clamp((i === 0 || i === END ? .34 - d : .42 - d) / .2) * arrived * 100) / 100;
    if (seen[i] === v) return; seen[i] = v; inner.style.opacity = v; inner.classList.toggle('on', v > .5);
  });
  const at = Math.round(u) - FIRST;
  for (const a of $('menu').querySelectorAll('a')) a.toggleAttribute('aria-current', a.dataset.key === (at === END - FIRST ? 'contact' : STOPS[at]) && Math.abs(u - at - FIRST) < .35);
  tune(u);
}
// The names of the parts, each with a line that leaves its part level, bends and ends at the name. Seen from the side the names stand under the device; seen from an end, where the parts stand behind each other, beside it.
const ROW = ['front', ...STOPS.slice(0, 5), 'shell'], CORNERS = [-1, 1].flatMap(x => [-1, 1].map(y => [x, y])); let sized = '', sizes = [], beside = null, chosen = null, solvedAt = 0;
function placeLabels(u) {
  const none = u < .8 || u > 1.3; $('labels').style.visibility = none ? 'hidden' : ''; if (none) return;      // before they have a place they would all lie in the corner
  const names = [...$('labels').querySelectorAll('a')], lines = [...$('labels').querySelectorAll('g')], key = innerWidth + 'x' + innerHeight + names[0].textContent; if (key !== sized) { sized = key; sizes = names.map(a => [a.offsetWidth, a.offsetHeight]); chosen = null; }
  const solids = ROW.map(p => hull(CORNERS.flatMap(([x, y]) => p === 'shell' ? [device.spot(p, x, y), device.spot(p, x, y, -1.9)] : [device.spot(p, x, y)]))), mids = solids.map(middle), size = i => { const y = solids[i].map(p => p[1]); return Math.max(...y) - Math.min(...y); };
  const every = solids.slice(0, 7).flat(), X = every.map(p => p[0]), Y = every.map(p => p[1]), flat = (Math.max(...X) - Math.min(...X)) / (Math.max(...Y) - Math.min(...Y)), span = Math.abs(mids[5][0] - mids[1][0]), need = sizes.reduce((n, v) => n + v[0], 0), was = beside;
  beside = span < need * (beside ? .52 : .44) && flat < (tall.matches ? 1.25 : 1.9) * (beside ? 1.08 : 1); if (beside !== was) chosen = null;
  const near = size(0) > size(6) ? -1 : 1;      // which neighbour stands in front of a part
  const parts = names.map((_, i) => { const n = i + 1, front = solids[n + near], m = mids[n]; return { size: sizes[i], solid: n, from: [...CORNERS.map(([x, y]) => [x * .91, y * .91]), [-1, 0], [1, 0], [-1, .5], [1, .5], [-1, -.5], [1, -.5]].map(([x, y]) => { const p = device.spot(STOPS[i], x, y); return { p, out: p[0] < m[0] ? -1 : 1, bad: covered(p, front), cost: !beside && p[1] < m[1] ? 60 : 0 }; }) }; });
  if (!beside) { const h = sizes[0][1], low = Math.min(Math.max(...parts.flatMap(q => q.from.map(f => f.p[1]))) + 56, innerHeight - 66 - h), rows = [low - h - 16, low]; for (const q of parts) q.rows = rows; }      // two heights
  const now = performance.now(), result = arrange({ parts, solids, room: { l: 8, r: root.clientWidth - 8, t: 78, b: innerHeight - (tall.matches ? 92 : 64) }, below: !beside, last: chosen, keep: now - solvedAt < 140 }), fresh = result.choice !== chosen; if (fresh) solvedAt = now;
  result.at.forEach(({ x, y, line }, i) => {
    const [dot, way] = lines[i].children; names[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; way.setAttribute('d', path(line)); dot.setAttribute('cx', line[0][0].toFixed(1)); dot.setAttribute('cy', line[0][1].toFixed(1));
    if (fresh && chosen && String(chosen[i]) !== String(result.choice[i]) && !reduce.matches) for (const e of [names[i], lines[i]]) e.animate({ opacity: [0, 1] }, 220);      // it found a better place while the device turned
  });
  chosen = result.choice;
}
let there = false;      // the page has come to the end of a chapter
addEventListener('scroll', () => { if (ride.on) return; const e = atEnd(); if (e && !there) out.since = performance.now(); there = e; moved(); later(170); }, { passive: true });

// go to a place: the camera flies straight there, past nothing in between; the page is already at its new position. Before the first picture, and with reduced motion, it is there at once.
const instant = () => !device && !failed || reduce.matches;
// The opening screen says to scroll. Without a scroll after 4 seconds it says so louder and the device opens a little by itself, three times at most.
const byHand = matchMedia('(pointer: coarse)').matches, begin = el('button', '', 'begin'); begin.type = 'button'; let told = 0, askAt = 0, peek = 0, quietTill = 0;      // peek: the device is open a little; quietTill: until then the kick is still ringing
function beginText() { begin.textContent = t(failed ? UI.down : !told || told > 8 ? UI.begin : byHand ? UI.beginTouch : UI.beginAgain); begin.classList.toggle('urge', told > 0 && told < 9); }
function ask() {
  clearTimeout(askAt); if (told < 3) askAt = setTimeout(() => {
    if (document.hidden || shown >= 0 || !$('load').classList.contains('done') || document.querySelector('.paged,.menu') || where(scrollY) > .04 || device?.charge > 0 || performance.now() < quietTill) return ask();      // held or just let go: opening it now would take the kick away
    told++; beginText(); if (device && !reduce.matches) { device.at = .17; peek = setTimeout(shut, 1100); } ask();
  }, told ? 8000 : 4000);
}
function shut() { if (!peek) return; clearTimeout(peek); peek = 0; if (device) device.at = where(scrollY); }
function knows() { if (told > 8) return; told = 9; clearTimeout(askAt); beginText(); }      // they have scrolled
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, ask, { passive: true });
addEventListener('pointerdown', shut, { passive: true });      // pressed while it is open a little: it closes at once and can charge
function go(i, cut) {
  menu(false); clearTimeout(idle); halt(); if (device) device.leap(i); jump(yOf(i)); moved(); if (!device) show(i);
}
let landing = null, landAt = 0;      // what follows a flight, or the first beats of a part: it takes over just before the camera stands still, and not before landAt

// ---------------------------------------------------------------- addresses: #axiom is the stop, #/axiom the open chapter
const bySlug = s => CHAPTERS.findIndex(c => c.slug === s), known = s => bySlug(s) >= 0 || !!pageOf(s);
let own = null;      // the address kept here, where a frame around the page refuses to change the real one
const PATHS = 'paths' in root.dataset, url = (h, l = lang) => !PATHS ? h || location.pathname + location.search : h.startsWith('#/') ? h.slice(1) + (l === 'fr' ? '-fr' : '') : (l === 'fr' ? '/fr' : '/') + h, pageSlug = () => location.pathname.slice(1).replace(/-fr$/, '');      // the public site has a page for every chapter (/axiom), so that a shared link shows its own title and picture
const real = box => { if (PATHS) for (const a of box.querySelectorAll('a[href^="#/"],a[href="#"]')) { a.dataset.to = a.getAttribute('href'); a.href = url(a.dataset.to === '#' ? '' : a.dataset.to); } };      // the address a search engine can follow, or a visitor can open in a new tab
const here = () => own ?? (location.hash || (PATHS && known(pageSlug()) ? '#/' + pageSlug() : ''));
const twins = () => { if (PATHS) for (const a of $('lang').children) a.href = url(here(), a.dataset.l); };      // EN and FR lead to this same place in the other language
const write = (how, state, hash) => { try { history[how](state, '', url(hash)); own = null; } catch { own = hash; } twins(); };
const parse = () => { const h = here().slice(1), open = h[0] === '/', page = open && pageOf(h.slice(1)) || null, i = page ? under(page) : bySlug(open ? h.slice(1) : h); return { i, open: open && i >= 0, page }; };      // page: one project below a chapter
try { history.scrollRestoration = 'manual'; } catch {}
const keep = () => { try { history.replaceState({ ...history.state, y: scrollY }, ''); } catch {} };
addEventListener('pagehide', keep);
const follow = () => { if (shown >= 0 || ride.trip || landing) return; const i = Math.round(where(here_())), h = i === END ? '#contact' : i >= FIRST ? '#' + CHAPTERS[i - FIRST].slug : ''; if (h !== here()) write('replaceState', history.state, h); };
let rest = 0; addEventListener('scroll', () => { clearTimeout(rest); rest = setTimeout(() => { if (!ride.on) { follow(); keep(); } }, 200); }, { passive: true });      // a browser may drop what is saved while it leaves the page
function visit(hash) {      // a link of our own
  menu(false); if (out.dir > 0 && hash === onward() || tour && !tour.back && hash === here()) return; abandon(); keep(); if (hash !== here()) write('pushState', { from: here() }, hash); route(false);
}
async function route(back) {
  if (back) abandon();
  const { i, open, page } = parse(), y = history.state?.y;
  if (!back && !leaf && device && !reduce.matches && shown >= 0 && here() === onward() && here_() > limit() - .6 * innerHeight) return cross(true);
  if (open) return enter(i, back ? 'jump' : 'play', back ? y : undefined, page);
  if (shown >= 0) { if (i === shown) return trip(yOf(i + FIRST)); if (!await clear()) return; }
  if (here() === '#contact') { if (Math.abs(where(scrollY) - END) > .02) go(END); }
  else if (i >= 0) { const u = back && y !== undefined ? where(y) : i + FIRST; if (Math.abs(where(scrollY) - i - FIRST) > .02) go(Math.round(u) === i + FIRST ? u : i + FIRST); }
  else if (back && y !== undefined) { const u = where(y); if (Math.abs(u - where(scrollY)) > .3) go(u); }
  else if (!back) go(0);
}
addEventListener('popstate', () => { twins(); route(true); });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"],a[data-to]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const h = a.dataset.to ?? a.getAttribute('href'); if (a.dataset.about) contact?.pick(a.dataset.about); visit(h === '#' ? '' : h); });

// ---------------------------------------------------------------- a full chapter: the page scrolls to its part, the part performs, and the page goes on into the chapter without a stop
let shown = -1, leaf = null, turn = 0;      // leaf: the page of one project, open in the place of its chapter; turn: a new order cancels the one before
async function clear() { const id = ++turn; halt(); sheet?.box.classList.add('gone'); await new Promise(r => setTimeout(r, reduce.matches ? 0 : 220)); if (id !== turn) return false; const at = shown + FIRST; unmount(); jump(yOf(at)); moved(); return true; }      // the page stands at the part again, so the way to the next place starts there

function into(i, wait, time, page) { via = [-1]; want = c_(i).key; landAt = performance.now() + wait; landing = () => { mount(i, page); sound.slide(1); trip(top, time, () => { opening(false); endTour(); focusIn(); }); via = [-1]; }; if (finger) opening(true); device?.wake(); if (!device) { const f = landing; landing = null; f(); } }      // the part performs, then the page goes down into its chapter
async function enter(i, how, y, page = null) {
  menu(false); if (shown === i && leaf !== page) return swap(i, page, y); if (shown === i) { if (here_() < top - 1) trip(top, 0, focusIn); return; }
  if (shown >= 0 && !await clear()) return; turn++; const at = i + FIRST;
  if (how === 'jump' || failed || instant()) { go(at, true); mount(i, page); follow(); jump(Math.max(top, y || 0)); moved(); return focusIn(); }
  device?.ready(c_(i).key); const go_ = () => into(i, 420, 1.9, page);
  if (Math.abs(yOf(at) - here_()) < .3 * innerHeight) { halt(); if (Math.abs(yOf(at) - here_()) < 2) return go_(); trip(yOf(at), .5, go_, .02 * innerHeight); via = [-1]; opening(finger); return; } go(at); via = [-1]; landing = go_; opening(finger);
}
/** From a chapter to a page below it, and back: the device stays where it is. */
async function swap(i, page, y) { const id = ++turn; halt(); still_(); sheet.box.classList.add('gone'); await new Promise(r => setTimeout(r, reduce.matches ? 0 : 200)); if (id !== turn) return; tool?.end?.(); sheet.box.remove(); mount(i, page); jump(Math.max(top, y || 0)); moved(); focusIn(); }
const c_ = i => CHAPTERS[i], focusIn = () => sheet?.box.focus({ preventScroll: true });

const titleOf = c => t(c.title) + (t(c.title).includes(UI.h1) ? '' : ' · ' + UI.h1);
function mount(i, page = null) {      // the chapter hangs below its place; the places after it wait until it is closed
  const c = CHAPTERS[i], next = CHAPTERS[i + 1], box = el('section'), lede = el('div', '', 'lede'), body = el('div', '', 'body'), up = page?.up; shown = i; leaf = page; retitle(false); $('back').textContent = t(up ? UI.projects : UI.home);
  tool = build(c, { t, lang, device: () => device, calm: reduce.matches, leaf: page }); const h = el('h1', t(page ? page.h1 : c.name)); h.id = 'ch'; lede.append(h, el('p', t(page ? page.lead : c.intro), 'intro'), ...(tool.lede || []));
  const end = el('div', '', 'end'), n = el('a', '', 'next'), on = page ? after(page) : next; n.href = on ? '#/' + on.slug : '#contact'; n.append(el('span', t(!on ? UI.contact : page ? UI.nextProject : UI.next)), el('b', t(on ? on.name : UI.last))); if (!page) { const more = el('span', '', 'pull idle'); more.setAttribute('aria-hidden', 'true'); more.append(el('span', t(UI.keepOn)), el('i')); n.append(more); } end.append(n, button(t(up ? UI.projects : UI.home), leave, 'again'));
  body.append(...tool.page(lede, end)); box.id = 'chapter'; box.tabIndex = -1; box.setAttribute('aria-labelledby', 'ch'); box.className = 'c-' + c.key + (page ? ' leaf' : ''); { const rule = el('div', '', 'rule'); rule.setAttribute('aria-hidden', 'true'); rule.append(...Array.from({ length: 40 }, (_, n) => el('span', String((n + 1) * 25)))); box.append(rule); } box.append(body, button(t(UI.down), () => trip(Math.min(limit(), top + .86 * innerHeight), 0, null), 'cue')); sheet = { box, slots: [...body.querySelectorAll('.slot')].map((el, n) => ({ el, id: (page?.slug || c.key) + n, ...el.dataset })) }; real(box); attach(); measure(); root.classList.add('reading'); document.title = titleOf(page || c);
  sheet.slots.forEach(handle); if (tool.step && !ticking) { ticking = true; last = performance.now(); requestAnimationFrame(tick); }
}
// the pieces in the page answer too: under the pointer they lean forward, dragged sideways they turn, a pressed layer lifts out and settles again
function handle({ el: s, id, set }) {
  let g = null; const own = set === 'driver' || set === 'drive', tell = how => device?.piece(id, how);
  s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tell({ hot: 1 }); }); s.addEventListener('pointerleave', () => { if (!g) tell({ hot: 0 }); });
  s.addEventListener('pointerdown', e => { if (e.button) return; g = { x: e.clientX, at: e.timeStamp, v: 0, moved: 0 }; s.setPointerCapture(e.pointerId); tell({ hot: 1 }); });
  s.addEventListener('pointermove', e => { if (!g) return; const d = e.clientX - g.x; g.moved += Math.abs(d); g.v = d / Math.max(1, e.timeStamp - g.at) * 1000 / s.offsetWidth * 3.2; g.x = e.clientX; g.at = e.timeStamp; if (g.moved > 6) tell({ turn: d / s.offsetWidth * 3.2 }); });
  for (const n of ['pointerup', 'pointercancel']) s.addEventListener(n, e => { if (!g) return; const tap = g.moved <= 6 && n === 'pointerup', v = e.timeStamp - g.at < 60 ? g.v : 0; g = null; tell({ let: tap ? 0 : v, hot: e.pointerType === 'mouse' && s.matches(':hover') ? 1 : 0 }); if (tap && !own && tell({ press: { clientX: e.clientX, clientY: e.clientY } })) { pressed(); sound.touch('pop'); } });
}
function attach() { places.forEach(({ box }, k) => { box.hidden = k > shown + FIRST; box.inert = true; }); places[shown + FIRST].box.after(sheet.box); }
function unmount(home) {      // home: the page is back at the part
  if (shown < 0) return; still_(); const i = shown, held = sheet.box.contains(document.activeElement); tool?.end?.(); tool = null; shown = -1; leaf = null; retitle(true); $('back').textContent = t(UI.home); document.title = t(UI.title); sheet.box.remove(); sheet = null; root.classList.remove('reading', 'paged', 'deeper'); places.forEach(({ box, inner }) => { box.hidden = false; box.inert = false; inner.classList.remove('away'); }); measure(); device?.page(null); device?.rest();
  if (home && !(ride.trip && ride.trip.to < marks[i + FIRST][0] - 1)) { if (parse().open) write('replaceState', {}, '#' + CHAPTERS[i].slug); if (held || document.activeElement === document.body) places[i + FIRST].inner.querySelector('.go').focus({ preventScroll: true }); }
}
function redraw() { const y = scrollY, i = shown; tool?.end?.(true); sheet.box.remove(); mount(i, leaf); jump(y); moved(); }
// what moves in an open chapter: the deck, the light desk, the wheel's year
let tool = null, ticking = false, last = 0;
function tick(now) { if (!tool?.step) { ticking = false; return; } tool.step(clamp((now - last) / 1000, 0, .05)); last = now; requestAnimationFrame(tick); }
function leave() { if (shown < 0) return; const from = own === null ? history.state?.from : undefined; if (leaf?.up) return from === '#/' + leaf.up ? history.back() : visit('#/' + leaf.up); if (leaf && from !== undefined) return history.back(); sound.slide(-1); abandon(); turn++; const stop = '#' + CHAPTERS[shown].slug; if (own === null && history.state?.from === stop) history.back(); else { write('replaceState', {}, stop); trip(yOf(shown + FIRST)); } }

// ---------------------------------------------------------------- menu, language, lights
function menu(on) { const was = root.classList.contains('menu'); root.classList.toggle('menu', on); $('more').setAttribute('aria-expanded', on); $('more').textContent = t(on ? UI.close : UI.menu); $('path').inert = on; if (on) { dial = null; tune(where(scrollY)); if (!was) $('menu').querySelector('a')?.focus({ preventScroll: true }); } }
$('more').onclick = () => menu(!root.classList.contains('menu'));
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (root.classList.contains('menu')) { menu(false); $('more').focus(); } else if (tour || out.dir) turnBack(); else if (shown >= 0) leave(); });
function drawTexts() {
  root.lang = lang; for (const b of $('lang').children) b.setAttribute('aria-current', b.dataset.l === lang);
  $('lang').setAttribute('aria-label', t(UI.language)); $('menu').setAttribute('aria-label', t(UI.chapters)); $('lights').setAttribute('aria-label', t(UI.lights)); $('sound').setAttribute('aria-label', t(UI.sound)); $('lights').title = t(UI.lights); $('sound').title = t(UI.sound); $('gl').setAttribute('aria-label', t(UI.canvas)); spd.textContent = t(UI.speed);
  $('menu').replaceChildren(...CHAPTERS.map(c => { const a = el('a', t(c.name)); a.href = '#/' + c.slug; a.dataset.key = c.key; return a; }), Object.assign(el('a', t(UI.contact)), { href: '#contact' })); $('menu').lastChild.dataset.key = 'contact'; $('menu').append(el('i')); dial = null; document.fonts?.ready.then(() => { dial = null; });
  seen = []; { const a = cv(); a.id = 'cv'; $('cv').replaceWith(a); } $('skip').textContent = t(UI.skip); $('me').textContent = t(UI.about); $('back').textContent = t(UI.home); $('load').setAttribute('aria-label', t(UI.loading)); drawPlaces(); $('name').setAttribute('href', '#'); menu(root.classList.contains('menu')); real(document); if (shown >= 0) redraw(); else document.title = t(UI.title); if (failed || waiting) still();
}
$('lang').onclick = $('lang').onauxclick = e => { const l = e.target.dataset.l; if (!l || e.button > 1) return; store('lang', l); if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (l === lang) return; const h = here(); lang = l; if (PATHS) write('replaceState', history.state, h); drawTexts(); };      // a new tab opens by itself, and the start page there reads the stored language
function setDay(on, byHand) {
  day = on ? 1 : 0; root.classList.toggle('night', !day); document.querySelector('meta[name=theme-color]').content = day ? '#b9bec1' : '#0a0c0e'; $('lights').setAttribute('aria-checked', !!day);
  if (byHand) { store('lights', day ? 'on' : 'off'); sound.relay(!!day); } if (device) device.day = day; if (failed || waiting) still();
}
$('back').onclick = leave;
$('lights').onclick = () => setDay(!day, true);
$('skip').addEventListener('click', () => { const h = document.querySelector('h1'); h.tabIndex = -1; h.focus(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (!store('lights')) setDay(!e.matches); });

// ---------------------------------------------------------------- keys on the device
$('gl').addEventListener('keydown', e => {
  if (!device) return; const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key], high = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (device.part && (e.key === 'Enter' || e.key === ' ')) { pressed(); device.act(); }
  else if (device.part && side && !e.shiftKey) device.step(side);
  else if (side) device.swing(side * 40, 0);
  else if (high && e.shiftKey) device.swing(0, high * 40);
  else return; e.preventDefault();
});

// ---------------------------------------------------------------- sound. It begins when the visitor presses the device, or the sound key; never by a link or by scrolling
function pressed() { sound.start(); hear(); }
const hear = () => $('sound').setAttribute('aria-checked', sound.playing());
$('sound').onclick = () => { if (sound.playing()) sound.setMuted(true); else { sound.setMuted(false); sound.start(true); } hear(); };
// A finger never holds quite still, and Safari gives no click after a movement the page has kept for itself. So a short press is answered here, as soon as the finger lifts, and the browser's own click does not follow
{ let tap = null; const off = () => { tap?.el.classList.remove('hit'); tap = null; };
  addEventListener('touchstart', e => { off(); const p = e.touches[0], el = e.touches.length === 1 && e.target.closest?.('a[href],button,summary'); if (!el || el.disabled) return; tap = { el, x: p.clientX, y: p.clientY, at: e.timeStamp }; el.classList.add('hit'); }, { passive: true, capture: true });
  addEventListener('touchmove', e => { const p = e.touches[0]; if (tap && (e.touches.length > 1 || Math.hypot(p.clientX - tap.x, p.clientY - tap.y) > 14)) off(); }, { passive: true, capture: true });
  addEventListener('touchcancel', off, { passive: true, capture: true });
  addEventListener('touchend', e => { const s = tap; if (!s) return; tap = null; setTimeout(() => s.el.classList.remove('hit'), 220); if (e.touches.length || !e.cancelable || e.timeStamp - s.at > 700 || !s.el.isConnected) return;
    e.preventDefault(); s.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: s.x, clientY: s.y })); }, { passive: false, capture: true }); }
document.addEventListener('click', e => { if (e.target.closest?.('a,button') && !e.target.closest('#sound,#lights,.pp')) sound.tick(); });
hear(); let ear = null;
{ const still_ = matchMedia('(prefers-reduced-motion: reduce)'), k = $('sound'); let was = ''; setInterval(() => { if (document.hidden || still_.matches || !sound.playing()) return; const l = sound.levels().map(x => (.22 + .95 * x).toFixed(2)), s = l + ''; if (s !== was) { was = s; l.forEach((x, i) => k.style.setProperty('--l' + (i + 1), x)); } }, 110); }
sound.follow(dt => {      // what the studio does right now, in numbers for the ambiance
  const h = device?.hands, now = { y: scrollY, open: device?.open ?? 0, at: device?.at ?? 0, wheel: h?.wheel.a ?? 0, rail: h ? h.off[h.held || h.focus]?.x ?? 0 : 0, held: h?.held }, a = ear || now, per = (x, y) => Math.abs(x - y) / Math.max(dt, .02); ear = now;
  const at = shown >= 0 ? CHAPTERS[shown].key : h?.focus || (now.at > FIRST + CHAPTERS.length - .5 ? 'shell' : 'front');
  return { scroll: per(now.y, a.y) / innerHeight, open: now.open, move: per(now.open, a.open) + .18 * Math.min(2, per(now.at, a.at)), rail: a.held === now.held ? per(now.rail, a.rail) : 0, wheel: h?.wheel.held || !h?.lose ? per(now.wheel, a.wheel) / 6.28 : 0, part: at, page: shown >= 0 && here_() > top - innerHeight * .4, day };
});
let tooth = 0;
function teeth() { const h = device.hands, n = Math.round(h.wheel.a / (Math.PI / 9)); if (n !== tooth) { if (h.focus === 'study' && !h.lose) sound.wheel(Math.min(1, Math.abs(h.wheel.v) / 9)); tooth = n; } }      // the wheel of the studies clicks as it turns
const TOY = { code: () => sound.tick(), fest: toy => sound.lamp(!!toy.set), past: toy => sound.slide(device.hands.module_ < 0 ? -1 : 1) };

// ---------------------------------------------------------------- resize: stay at the same place. Height-only changes (a phone toolbar) leave the scroll alone.
addEventListener('resize', () => {
  const wide = innerWidth !== width, y = wide && !ride.on ? lastY : here_(), u = where(y), keepEnd = ended, into = shown >= 0 && y > marks[shown + FIRST][0] ? y - top : null, long = lastEnd - top; width = innerWidth; laid = root.clientWidth; measure();      // lastY: where the visitor was before the browser moved the page
  if (tour && !tour.back && (wide || !finger)) { const { j } = tour; halt(); if (CHAPTERS[j]) enter(j, 'jump'); else go(END, true); return; }      // a new size of the window ends the journey at its goal
  if (wide || !finger) { if (wide) menu(false); halt(); jump(keepEnd && shown >= 0 ? limit() : into !== null ? top + (wide && into > 0 && long > 0 ? into / long * (limit() - top) : into) : yOf(u)); } moved(); if (failed || waiting) still();
});

// ---------------------------------------------------------------- speed readout (only while this is a test)
let timer = 0;
spd.onclick = () => {
  const on = $('speed').hidden; $('speed').hidden = !on; spd.setAttribute('aria-pressed', on); clearInterval(timer); menu(false);
  const read = () => { if (!device) return; const s = device.stats(); $('s-fps').textContent = s.still ? 'still' : Math.round(s.fps); $('s-ms').textContent = s.ms.toFixed(1) + ' ms'; $('s-scale').textContent = Math.round(s.scale * 100) + ' %'; };
  if (on) { read(); timer = setInterval(read, 500); }
};

// ---------------------------------------------------------------- loading, and a picture where 3D does not work
let soundAsked = false;      // the sounds are loaded at the first sign of life, not before
const loaded = v => { const k = clamp(v || 0); $('load').style.setProperty('--k', k); $('load').setAttribute('aria-valuenow', Math.round(k * 100)); };
// Until the 3D is there, and where it never comes, a picture of the same view stands in its place: one for each part of the way, for upright and wide screens, for day and night (made by tools/stills.mjs)
const VIEWS = ['home', 'open', ...STOPS, 'end'];
function still() { const u = where(scrollY), src = `/assets/still/${VIEWS[clamp(Math.round(u), 0, END)]}-${innerWidth / innerHeight < .8 ? 'tall' : 'wide'}-${day ? 'day' : 'night'}.webp`; if ($('still').getAttribute('src') !== src) $('still').src = src; $('still').hidden = false; $('still').style.opacity = ''; }
function fail(err) { console.error(err); const into = shown >= 0 ? Math.max(0, scrollY - top) : -1; failed = true; waiting = false; device = null; root.classList.remove('waiting'); root.classList.add('failed'); $('load').classList.add('done'); $('still').alt = t(UI.no3d); if (into >= 0) { measure(); jump(top + into); moved(); }      // the page grows a little without the 3D: an open chapter stays where it was
  still(); show(where(scrollY)); beginText(); ask(); }

root.classList.add('waiting'); delete root.dataset.view; drawTexts(); setDay(day);
const first = parse(); if (PATHS) write('replaceState', history.state, here()); if (first.i < 0 && here() !== '#contact' && history.state?.y) jump(history.state.y); else if (first.i >= 0 || here() === '#contact') route(true);
document.fonts?.ready.then(() => { const into = shown >= 0 ? scrollY - top : 0, u = where(scrollY); measure(); if (ride.on) return; jump(shown >= 0 && into >= 0 ? top + into : yOf(u)); moved(); });
// How much 3D this device gets: 0 all of it, 1 a light version, 2 a picture. An iPhone whose memory is full ends the page without a word and loads it again, and the same thing happens again.
// So a note is kept while the 3D is in use and taken away when the visitor leaves. A note that is still there at the next start means that it ended badly: then one step less, for two weeks.
const NOTE = 'three2', FORTNIGHT = 12096e5, ua = navigator.userAgent, version = (ua.match(/(?:iPhone|iPad|iPod).* OS (\d+)_/) || [])[1], robot = /Android 10; K\)/.test(ua) ? 0 : (ua.match(/Android (\d+)/) || [])[1];      // Chrome says "Android 10; K" on every phone, however new: that is no age
const aged = version && version < 17 || robot && robot < 11 || finger && (navigator.deviceMemory || 8) <= 3;      // these iPhones are from 2017 or older, or run a system from that time
/** Is there no graphics chip, so that the processor would have to draw all of it? Then every picture takes seconds and the page stands still. */
function byProcessor() {
  const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return true;
  const x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}
let note = {}, noted = 0; try { note = JSON.parse(store(NOTE)) || {}; } catch {} if (note.less && !(Date.now() - note.since < FORTNIGHT)) note.less = 0; if (note.noFull && !(Date.now() - note.noFull < FORTNIGHT)) note.noFull = 0;
const died = note.open && Date.now() - note.at < 6e5 && (finger || note.loading), less = Math.min(2, Math.max(aged && !note.force ? 1 : 0, (note.less || 0) + (died && !note.strong ? 1 : 0))); if (died && note.strong) { note.noFull = Date.now(); note.force = 0; } let strong = false;      // strong: a phone that gets the whole picture. If that ends badly, it gets the light one, like other phones
function mark_(open, step = note.less || 0, loading = false) { note = { less: step, since: step > (note.less || 0) ? Date.now() : note.since, open, loading, at: Date.now(), strong, noFull: note.noFull, force: note.force }; store(NOTE, JSON.stringify(note)); }
function picture(err) { if (strong && !document.hidden) { strong = false; note.noFull = Date.now(); note.force = 0; mark_(false); clearInterval(noted); console.warn(err); try { if (JSON.parse(store(NOTE)).noFull) return location.reload(); } catch {} } mark_(false, Math.min(2, less + 1)); clearInterval(noted); fail(err); }
if (died) mark_(false, less);
window.__on = 1; if (root.classList.contains('plain')) { root.classList.remove('failed', 'plain'); $('still').hidden = true; }      // everything up to here has worked: see plain() in index.html
(async () => { try {      // (a function, because browsers before 2021 know no await outside of one)
  if (less > 1) throw new Error('This device shows a picture instead of the 3D: it did not hold it earlier.');
  if (!note.force && byProcessor()) { mark_(false); return fail(new Error('This computer has no graphics chip for 3D, so a picture is shown.')); }
  mark_(!document.hidden, note.less, true); addEventListener('pagehide', () => mark_(false)); document.addEventListener('visibilitychange', () => { if (!failed) mark_(!document.hidden); }); noted = setInterval(() => { if (!document.hidden && !failed) mark_(true); }, 2e4);
  // The memory is gone. In the background that is normal, and the page starts again when the visitor is back. In front it was too much: the picture is shown, and one more try is made with less. Never twice in five minutes, or it would go round and round
  let away = false; const again = () => { const last = +sessionStorage.getItem('again') || 0; if (Date.now() - last < 3e5) return; sessionStorage.setItem('again', Date.now()); location.reload(); };
  const onLost = () => { away = document.hidden; if (away) { fail(new Error('the graphics memory was taken away in the background')); mark_(false); } else picture(new Error('the graphics memory was taken away')); }, onBack = () => { if (!document.hidden) again(); else document.addEventListener('visibilitychange', again, { once: true }); };
  const { createDevice } = await import('./device.js?v=88cc7b0e04'), d = await createDevice($('gl'), { day, start: () => where(scrollY), chapter: () => CHAPTERS[shown]?.key, less, noFull: !!note.noFull, force: !!note.force, onKind: v => { strong = v; mark_(!document.hidden, note.less, true); }, onLoad: loaded, onLost, onBack, onSlow: () => picture(new Error('too slow for 3D')) }); if (failed) throw new Error('lost while loading'); mark_(!document.hidden); if (less) root.dataset.less = less;
  d.onPower = () => { pressed(); setDay(!day, true); };
  d.onGo = p => visit('#/' + CHAPTERS[STOPS.indexOf(p)].slug);
  // the address follows the scroll (see follow), so a copied link or a reload comes back to the same part
  d.onPart = p => { if (p === 'axiom') sound.ready(); if (shown < 0 && (p || d.way >= 1)) follow(); };
  d.lag = sound.lag; Object.assign(d.hands, { early: sound.lag, onLand: (i, v, all) => { if (shown < 0) all ? sound.latch() : sound.land(i, v); }, onOpen: () => { if (shown < 0) sound.unlatch(); }, onHome: () => sound.land(3, 3) }); d.onToy = toy => { pressed(); if (toy.p === 'axiom') speaker(); else TOY[toy.p]?.(toy); tool?.toy?.(toy); };
  d.onTouch = (kind, v) => { if (kind !== 'floor' && (navigator.userActivation?.isActive ?? true)) pressed(); if (kind === 'service') return service(); if (kind === 'plugin' || kind === 'plugout') sound.unplug(d.touch.waiting); if (kind === 'lamp') sound.lamp(v !== false); else if (kind === 'relay') sound.relay(v !== false); else sound.touch(kind, v); };
  let bench = null; async function service() {      // the four screws are out: the service panel
    if (bench) return; bench = true; try { const { openDev } = await import('./dev.js?v=88cc7b0e04'); bench = openDev({ device: d, lang, onFull() { note.noFull = 0; note.force = 1; mark_(false, 0); location.reload(); }, onClose() { bench = null; d.dev.on = false; d.touch.screwsBack(); d.wake(); } }); } catch (err) { bench = null; console.error(err); } }
  let mark = 0; d.onDial = v => { const n = Math.round(v * 40); if (n !== mark) sound.detent(Math.min(1, Math.abs(n - mark) / 4)); mark = n; halt(); root.classList.add('riding'); jump(yOf(where(scrollY) > 6 ? 6.28 + .72 * (1 - v) : v)); later(170); };
  let charging = false; d.onCharge = k => { root.classList.toggle('charging', k > 0); if (k && !charging) { sound.ready(); if (navigator.userActivation?.isActive ?? true) pressed(); } charging = k > 0; sound.charge(k); };      // held, the device charges; let go, it kicks
  d.onBlast = k => { quietTill = performance.now() + 6000; pressed(); sound.kick(.55 + .45 * k, k); };
  d.onTick = step;
  d.onFrame = (s, u) => { show(u, clamp((d.way - .62) / .38)); placeLabels(u); teeth(); };
  for (const e of ['pointerdown', 'wheel', 'touchmove', 'keydown']) addEventListener(e, () => { if (!soundAsked) { soundAsked = true; sound.prepare(); } }, { passive: true, once: true }); d.jump(where(scrollY), day); device = d; window.__device = d; moved(); loaded(1); ask(); requestAnimationFrame(() => requestAnimationFrame(() => { $('load').classList.add('done'); waiting = false; root.classList.remove('waiting'); $('still').style.opacity = 0; setTimeout(() => { if (!failed) $('still').hidden = true; }, 500); }));      // only when the first picture is there
} catch (err) { if (!failed) { if (less > 1) fail(err); else picture(err); } } })();
