// The page: texts, places along the scroll, menu, chapters. The device itself is in device.js.
import { UI, CHAPTERS, LINKS } from './content.js?v=10';
import { STOPS, FIRST, END, flipped } from './path.js?v=7';

import { build, speaker } from './chapters.js?v=10';

const $ = id => document.getElementById(id), root = document.documentElement;
const spd = $('spd');      // the speed readout stands at the end of the page, away from the main controls
const tall = matchMedia('(max-aspect-ratio: 4/5)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

let device = null, failed = false, day = root.classList.contains('night') ? 0 : 1;
const asked = new URLSearchParams(location.search).get('lang'); if (asked === 'fr' || asked === 'en') { store('lang', asked); try { history.replaceState(history.state, '', location.pathname + location.hash); } catch {} }      // old addresses lead here with their language
let lang = store('lang') || (navigator.language || 'en').slice(0, 2); if (lang !== 'fr') lang = 'en';
const t = v => typeof v === 'string' ? v : v[lang];
const button = (text, act, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = act; return b; };
const outside = (text, href) => { const a = el('a', text); a.href = href; if (!href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; } return a; };

// ---------------------------------------------------------------- the places: closed, open, five parts, closed again
const places = [];      // {box, inner}, in the order of path.js
function drawPlaces() {
  const main = $('path'), y = scrollY, make = (id, ...kids) => { const box = el('section', '', 'place'), inner = el('div', '', 'inner'); box.id = 'p-' + id; inner.append(...kids); box.append(inner); return { box, inner }; };
  const text = (cls, ...kids) => { const d = el('div', '', 'text ' + cls); d.append(...kids); return d; };
  const foot = el('div', '', 'foot'); foot.append(button(t(UI.again), () => visit(''), 'again'), spd);
  const labels = el('div'); labels.id = 'labels';
  for (const c of CHAPTERS) { const a = el('a', t(c.name)); a.href = '#/' + c.slug; labels.append(a); }
  const links = el('p', '', 'links'); links.append(...LINKS.map(([n, h]) => outside(n, h)));
  places.splice(0, places.length,
    make('home', text('hero', el('h1', UI.h1), el('p', t(UI.lead))), el('p', t(matchMedia('(pointer: coarse)').matches ? UI.hintTall : UI.hint), 'hint')),
    make('inside', labels, el('p', t(UI.inside), 'hint')),
    ...CHAPTERS.map((c, i) => { const go = el('a', t(UI.openIt), 'go'); go.href = '#/' + c.slug; const m = make(c.slug, text('stop c-' + c.key + (flipped(i) ? ' flip' : ''), el('h2', t(c.name)), el('p', t(c.intro)), go, el('p', t(UI.toys[c.key]), 'toy'))); return m; }),
    make('contact', text('hero', el('h2', t(UI.last)), links, foot)));
  main.replaceChildren(...places.map(p => p.box)); if (sheet) attach();
  places.forEach(({ inner }, i) => inner.addEventListener('focusin', () => { if (Math.abs(where(scrollY) - i) > .3) go(i, false); }));
  measure(); window.scrollTo({ top: y, behavior: 'instant' }); show(where(scrollY));
}

// scroll position to place and back. Every place is one screen of scroll, and its middle point is an anchor.
let marks = [], width = innerWidth;
function measure() { const h = places[0].inner.offsetHeight; marks = places.map(({ box }) => [box.offsetTop, box.offsetTop + Math.max(0, box.offsetHeight - h)]); if (sheet) { top = sheet.box.offsetTop; for (const s of sheet.slots) s.at = placeOf(s.el); } }
function where(y) {
  if (shown >= 0 && y >= marks[shown + FIRST][0]) return shown + FIRST;      // an open chapter: the device stays where it is
  for (let i = 0; i < marks.length; i++) { const [a, b] = marks[i]; if (y < a) { const c = marks[i - 1][1]; return i - 1 + clamp((y - c) / (a - c)); } if (y <= b) return i; }
  return END;
}
function yOf(u) { const i = Math.min(END, Math.floor(u)), k = u - i; return k ? marks[i][1] + (marks[i + 1][0] - marks[i][1]) * k : marks[i][0]; }
let put = 0; const jump = y => { window.scrollTo({ top: y, behavior: 'instant' }); put = scrollY; };

// ---------------------------------------------------------------- how the page moves. Free: the wheel pushes it, it rolls out slowly, and stays where it stops. Only when it comes to rest close to an anchor, the anchor draws it in, gently.
// Trip: the page scrolls to another place in one smooth movement. A turn of the wheel the other way takes over at any moment.
const DRAG = 2.1, PULL = 2.6, CATCH = .3, REACH = .13;      // friction per second; strength of the magnet; speed in screens per second below which it takes hold; how close the page must come to rest, in screens
const ride = { on: false, y: 0, v: 0, push: 0, t: 0, last: 0, to: null, pull: 0, trip: null }, finger = matchMedia('(pointer: coarse)').matches;
let via = null, want = '', idle = 0, touching = false;      // via: the places whose text may show during a trip; want: the part that performs as soon as it is in view
const here_ = () => ride.on ? ride.y : scrollY, limit = () => root.scrollHeight - innerHeight, screens = d => Math.abs(d) / innerHeight;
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
  if (want && device?.part === want && device.perform()) want = ''; if (landing && now >= landAt && (!device || device.way > .9)) { const f = landing; landing = null; f(); }
  if (!ride.on) return;
  if (Math.abs(scrollY - put) > 4) { halt(); moved(); later(170); return; }      // the scrollbar was pulled: it wins
  const dt = clamp((now - ride.t) / 1000, 0, .05), q = ride.trip; ride.t = now; let end = false;
  if (q) {
    q.t += dt; const k = Math.min(1, q.t / q.T), [c1, c3, c4, c5] = q.c; end = k === 1; ride.y = end ? q.to : q.from + k * (c1 + k * k * (c3 + k * (c4 + k * c5))); ride.v = end ? 0 : (c1 + k * k * (3 * c3 + k * (4 * c4 + k * 5 * c5))) / q.T;
    if (!end && q.near && Math.abs(q.to - ride.y) < q.near) { jump(ride.y); moved(); const f = q.done; q.near = 0; q.done = null; return f(); }
  } else {
    if (ride.to === null && now - ride.last > 140 && Math.abs(ride.v) < CATCH * innerHeight) { const to = closest(ride.y + ride.v / DRAG); if (to !== null) { ride.to = to; ride.pull = 0; } else if (Math.abs(ride.v) < 5) end = true; }
    for (let n = Math.ceil(dt / .004), h = dt / n; n-- > 0;) {
      const f = ride.push * (1 - Math.exp(-24 * h)); ride.push -= f; ride.v += f;
      if (ride.to === null) ride.v *= Math.exp(-DRAG * h); else { ride.pull = Math.min(1, ride.pull + h / .7); const w = PULL * ride.pull; ride.v += (w * w * (ride.to - ride.y) - Math.max(DRAG, 2 * w) * ride.v) * h; }
      ride.y += ride.v * h;
    }
    const max = limit(); if (ride.y < 0 || ride.y > max) { ride.y = clamp(ride.y, 0, max); ride.v = ride.push = 0; } if (ride.to !== null && Math.abs(ride.y - ride.to) < .6 && Math.abs(ride.v) < 12) { ride.y = ride.to; end = true; }
  }
  if (end) { ride.trip = null; via = null; } jump(ride.y); moved(); if (end) { ride.on = false; ride.v = 0; q?.done?.(); if (!ride.on) arrived(); }      // done may set off again
}
function halt() { landing = null; ride.on = false; ride.v = ride.push = 0; ride.trip = null; via = null; want = ''; root.classList.remove('riding'); }
function arrived() { root.classList.remove('riding'); if (shown >= 0 && here_() <= marks[shown + FIRST][0] + 1) unmount(true); follow(); keep(); }

const anchors = () => shown >= 0 ? [...marks.slice(0, shown + FIRST + 1).map(m => m[0]), top] : marks.map(m => m[0]);
const closest = y => { if (shown >= 0 && y >= top - 1) return null; const a = anchors().reduce((a, b) => Math.abs(b - y) < Math.abs(a - y) ? b : a); return screens(a - y) < REACH ? a : null; };      // null: nothing near, the page stays where the reader leaves it, and always so inside a chapter
function settle() {      // the page was moved by something else than the wheel and is still now
  if (ride.on) return; if (device?.busy || touching) { idle = setTimeout(settle, 120); return; }
  const to = closest(scrollY); if (to === null || Math.abs(to - scrollY) < 1) return arrived(); if (reduce.matches) return trip(to); start(); ride.last = 0;
}
const later = ms => { clearTimeout(idle); idle = setTimeout(settle, ms); };
addEventListener('wheel', e => {
  if (e.ctrlKey || e.shiftKey || reduce.matches || root.classList.contains('menu')) return; e.preventDefault();
  const d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1); if (!d || Math.abs(d) < 4 && (ride.trip || ride.to !== null)) return;      // the last breath of a touchpad does not disturb the magnet
  if (landing) { if (d > 0) { landAt = 0; return; } landing = null; want = ''; device?.rest(); }      // on the way to a chapter: scrolling on changes nothing, scrolling back stops at the part
  if (ride.trip && d * (ride.trip.to - ride.y) > 0) return;      // the same way as the trip: it goes on
  start(); if (ride.trip) { ride.trip = null; via = null; want = ''; ride.v = clamp(ride.v, -1.5 * innerHeight, 1.5 * innerHeight); } if (d * ride.v < 0) ride.v *= .3; if (d * ride.push < 0) ride.push = 0;
  ride.to = null; ride.push += d * (shown >= 0 && ride.y >= top - 1 ? 1.25 : 1.5) * DRAG; if (Math.abs(d) >= 4) ride.last = performance.now();
}, { passive: false });
function hop(n) { const all = anchors(), y = ride.trip ? ride.trip.to : here_(); let i = 0; all.forEach((a, k) => { if (Math.abs(a - y) < Math.abs(all[i] - y)) i = k; }); trip(all[clamp(i + n, 0, all.length - 1)], .9); }
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || root.classList.contains('menu') || e.target.closest?.('input,textarea,select')) return; const n = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!n || e.key === ' ' && e.target.closest?.('a,button')) return;
  const y = ride.trip ? ride.trip.to : here_(); if (shown >= 0 && (y > top + 1 || n > 0 && y > top - 1)) return;      // inside a chapter the keys scroll as they always do
  e.preventDefault(); if (e.target.getAttribute?.('role') === 'application' && e.target.id !== 'gl') return; hop(n);
});
addEventListener('touchstart', () => { touching = true; halt(); }, { passive: true });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (!e.touches.length) { touching = false; later(160); } }, { passive: true });

// the page moved, by the glide or by hand
function moved() {
  const y = here_(); if (shown >= 0) { const m = marks[shown + FIRST][0], to = ride.trip ? ride.trip.to : ride.to; if (y < m - 1 && !(ride.trip && to > m - 1) || ride.on && to === m && y < m + .02 * innerHeight) unmount(true); }      // scrolled back past the part: the chapter is closed
  const u = where(y); if (device) device.at = u; else show(u); if (failed) still(); if (shown < 0) return;
  const k = clamp((y - marks[shown + FIRST][0]) / (top - marks[shown + FIRST][0])); places[shown + FIRST].inner.classList.toggle('away', k > .04); root.classList.toggle('paged', k > .97); studio(y, k);
}
let sheet = null, top = 0;
const placeOf = el => { if (!el.offsetWidth) return null; let x = 0, y = 0; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };

// an open chapter stands in the studio itself: the device goes up with the page and its part turns away; the places in the page (slots) are filled with the pieces of that part
function studio(y, k) {
  if (!device) return; const H = innerHeight, s = (y - marks[shown + FIRST][0]) / H, g = clamp((k - .04) / .5), key = CHAPTERS[shown].key, late = 1 - clamp((k - .42) / .5), wait = late * late * (3 - 2 * late);      // the first pieces come in from below while the device leaves above
  device.page({ key, gone: g * g * (3 - 2 * g), rise: Math.max(0, s - .04), heat: k, items: k < .42 ? [] : sheet.slots.map(({ id, set, close, flip, at }, n) => at && { id, key, set, close, flip, x: at.x, y: at.y - y + (n ? 0 : wait * H * .7), w: at.w, h: at.h, p: (y + H - at.y) / (H + at.h) }).filter(Boolean) });
}

// how much of each place's text is there
let seen = [];
function show(u, arrived = 1) {
  places.forEach(({ inner }, i) => {
    const d = Math.abs(u - i), v = via && !via.includes(i) ? 0 : Math.round(clamp((i === 0 || i === END ? .34 - d : .42 - d) / .2) * arrived * 100) / 100;
    if (seen[i] === v) return; seen[i] = v; inner.style.opacity = v; inner.classList.toggle('on', v > .5);
  });
  const at = Math.round(u) - FIRST;
  for (const a of $('menu').children) a.toggleAttribute('aria-current', a.dataset.key === (at === END - FIRST ? 'contact' : STOPS[at]) && Math.abs(u - at - FIRST) < .35);
}
function placeLabels(u) {
  if (u < .8 || u > 1.3) return;
  [...$('labels').children].forEach((a, i) => {
    if (!tall.matches) { const [x, y] = device.spot(STOPS[i], -1.05, 0); a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(calc(-1*var(--at,50%)),var(--drop))`; return; }
    const left = i > 2, [x, y] = device.spot(STOPS[i], left ? .3 : -.3, left ? 1 : -1); a.className = left ? 'left' : ''; a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${left ? 'calc(-100% - 22px)' : '22px'},calc(-1*var(--y,50%)))`;      // a narrow screen: the name stands beside its part, on the free side
  });
}
addEventListener('scroll', () => { if (ride.on) return; moved(); later(170); }, { passive: true });

// go to a place: the camera flies straight there, past nothing in between; the page is already at its new position. Before the first picture, and with reduced motion, it is there at once.
const instant = () => !device && !failed || reduce.matches;
function go(i, cut) {
  menu(false); clearTimeout(idle); halt(); if (device) device.leap(i); jump(yOf(i)); moved(); if (!device) show(i);
}
let landing = null, landAt = 0;      // what follows a flight, or the first beats of a part: it takes over just before the camera stands still, and not before landAt

// ---------------------------------------------------------------- addresses: #axiom is the stop, #/axiom the open chapter
const bySlug = s => CHAPTERS.findIndex(c => c.slug === s);
let own = null;      // the address kept here, where a frame around the page refuses to change the real one
const here = () => own ?? location.hash;
const write = (how, state, hash) => { try { history[how](state, '', hash || location.pathname + location.search); own = null; } catch { own = hash; } };
const parse = () => { const h = here().slice(1), open = h[0] === '/', i = bySlug(open ? h.slice(1) : h); return { i, open: open && i >= 0 }; };
try { history.scrollRestoration = 'manual'; } catch {}
const keep = () => { try { history.replaceState({ ...history.state, y: scrollY }, ''); } catch {} };
addEventListener('pagehide', keep);
const follow = () => { if (shown >= 0 || ride.trip || landing) return; const i = Math.round(where(here_())), h = i === END ? '#contact' : i >= FIRST ? '#' + CHAPTERS[i - FIRST].slug : ''; if (h !== here()) write('replaceState', history.state, h); };
let rest = 0; addEventListener('scroll', () => { clearTimeout(rest); rest = setTimeout(() => { if (!ride.on) { follow(); keep(); } }, 200); }, { passive: true });      // a browser may drop what is saved while it leaves the page
function visit(hash) {      // a link of our own
  menu(false); keep(); if (hash !== here()) write('pushState', { from: here() }, hash); route(false);
}
async function route(back) {
  const { i, open } = parse(), y = history.state?.y;
  if (open) return enter(i, back ? 'jump' : 'play', back ? y : undefined);
  if (shown >= 0) { if (i === shown) return trip(yOf(i + FIRST)); if (!await clear()) return; }
  if (here() === '#contact') { if (Math.abs(where(scrollY) - END) > .02) go(END); }
  else if (i >= 0) { const u = back && y !== undefined ? where(y) : i + FIRST; if (Math.abs(where(scrollY) - i - FIRST) > .02) go(Math.round(u) === i + FIRST ? u : i + FIRST); }
  else if (back && y !== undefined) { const u = where(y); if (Math.abs(u - where(scrollY)) > .3) go(u); }
  else if (!back) go(0);
}
addEventListener('popstate', () => route(true));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const h = a.getAttribute('href'); visit(h === '#' ? '' : h); });

// ---------------------------------------------------------------- a full chapter: the page scrolls to its part, the part performs, and the page goes on into the chapter without a stop
let shown = -1, turn = 0;      // turn: a new order cancels the one before
async function clear() { const id = ++turn; halt(); sheet?.box.classList.add('gone'); await new Promise(r => setTimeout(r, reduce.matches ? 0 : 220)); if (id !== turn) return false; const at = shown + FIRST; unmount(); jump(yOf(at)); moved(); return true; }      // the page stands at the part again, so the way to the next place starts there

async function enter(i, how, y) {
  menu(false); if (shown === i) { if (here_() < top - 1) trip(top, 0, focusIn); return; }
  if (shown >= 0 && !await clear()) return; turn++; const at = i + FIRST;
  if (how === 'jump' || failed || instant()) { go(at, true); mount(i); follow(); jump(Math.max(top, y || 0)); moved(); return focusIn(); }
  device?.ready(c_(i).key); const into = () => { want = c_(i).key; landAt = performance.now() + 420; landing = () => { mount(i); trip(top, 1.9, focusIn); via = [-1]; }; device?.wake(); if (!device) { const f = landing; landing = null; f(); } };
  if (Math.abs(yOf(at) - here_()) < .3 * innerHeight) { halt(); if (Math.abs(yOf(at) - here_()) < 2) return into(); trip(yOf(at), .5, into, .02 * innerHeight); via = [-1]; return; } go(at); via = [-1]; landing = into;
}
const c_ = i => CHAPTERS[i], focusIn = () => sheet?.box.focus({ preventScroll: true });

function mount(i) {      // the chapter hangs below its place; the places after it wait until it is closed
  const c = CHAPTERS[i], next = CHAPTERS[i + 1], box = el('section'), lede = el('div', '', 'lede'), body = el('div', '', 'body'); shown = i;
  tool = build(c, { t, lang, device: () => device, calm: reduce.matches }); const h = el('h2', t(c.name)); h.id = 'ch'; lede.append(h, el('p', t(c.intro), 'intro'), ...(tool.lede || []));
  const end = el('div', '', 'end'), n = el('a', '', 'next'); n.href = next ? '#/' + next.slug : '#contact'; n.append(el('span', next ? t(UI.next) : t(UI.contact)), el('b', t(next ? next.name : UI.last))); end.append(n, button(t(UI.home), leave, 'again'));
  body.append(...tool.page(lede, end)); box.id = 'chapter'; box.tabIndex = -1; box.setAttribute('aria-labelledby', 'ch'); box.className = 'c-' + c.key; box.append(body); sheet = { box, slots: [...body.querySelectorAll('.slot')].map((el, n) => ({ el, id: c.key + n, ...el.dataset })) }; attach(); measure(); root.classList.add('reading');
  if (tool.step && !ticking) { ticking = true; last = performance.now(); requestAnimationFrame(tick); }
}
function attach() { places.forEach(({ box }, k) => { box.hidden = k > shown + FIRST; box.inert = true; }); places[shown + FIRST].box.after(sheet.box); }
function unmount(home) {      // home: the page is back at the part
  if (shown < 0) return; const i = shown, held = sheet.box.contains(document.activeElement); tool?.end?.(); tool = null; shown = -1; sheet.box.remove(); sheet = null; root.classList.remove('reading', 'paged'); places.forEach(({ box, inner }) => { box.hidden = false; box.inert = false; inner.classList.remove('away'); }); measure(); device?.page(null); device?.rest();
  if (home && !(ride.trip && ride.trip.to < marks[i + FIRST][0] - 1)) { if (parse().open) write('replaceState', {}, '#' + CHAPTERS[i].slug); if (held || document.activeElement === document.body) places[i + FIRST].inner.querySelector('.go').focus({ preventScroll: true }); }
}
function redraw() { const y = scrollY, i = shown; tool?.end?.(true); sheet.box.remove(); mount(i); jump(y); moved(); }
// what moves in an open chapter: the deck, the light desk, the wheel's year
let tool = null, ticking = false, last = 0;
function tick(now) { if (!tool?.step) { ticking = false; return; } tool.step(clamp((now - last) / 1000, 0, .05)); last = now; requestAnimationFrame(tick); }
function leave() { if (shown < 0) return; turn++; const stop = '#' + CHAPTERS[shown].slug; if (own === null && history.state?.from === stop) history.back(); else { write('replaceState', {}, stop); trip(yOf(shown + FIRST)); } }

// ---------------------------------------------------------------- menu, language, lights
function menu(on) { root.classList.toggle('menu', on); $('more').setAttribute('aria-expanded', on); $('more').textContent = t(on ? UI.close : UI.menu); }
$('more').onclick = () => menu(!root.classList.contains('menu'));
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (root.classList.contains('menu')) { menu(false); $('more').focus(); } else if (shown >= 0) leave(); });
function drawTexts() {
  root.lang = lang; for (const b of $('lang').children) b.setAttribute('aria-pressed', b.dataset.l === lang);
  $('lang').setAttribute('aria-label', t(UI.language)); $('menu').setAttribute('aria-label', t(UI.chapters)); $('lights').setAttribute('aria-label', t(UI.lights)); $('gl').setAttribute('aria-label', t(UI.canvas)); spd.textContent = t(UI.speed);
  $('menu').replaceChildren(...CHAPTERS.map(c => { const a = el('a', t(c.name)); a.href = '#/' + c.slug; a.dataset.key = c.key; return a; }), Object.assign(el('a', t(UI.contact)), { href: '#contact' })); $('menu').lastChild.dataset.key = 'contact';
  seen = []; menu(root.classList.contains('menu')); $('back').textContent = t(UI.home); drawPlaces(); if (shown >= 0) redraw(); if (failed) still();
}
$('lang').onclick = e => { const l = e.target.dataset.l; if (!l || l === lang) return; lang = l; store('lang', l); drawTexts(); };
function setDay(on, byHand) {
  day = on ? 1 : 0; root.classList.toggle('night', !day); document.querySelector('meta[name=theme-color]').content = day ? '#b9bec1' : '#0a0c0e'; $('lights').setAttribute('aria-checked', !!day);
  if (byHand) store('lights', day ? 'on' : 'off'); if (device) device.day = day; if (failed) still();
}
$('back').onclick = leave;
$('lights').onclick = () => setDay(!day, true);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (!store('lights')) setDay(!e.matches); });

// ---------------------------------------------------------------- keys on the device
$('gl').addEventListener('keydown', e => {
  if (!device) return; const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key], high = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (device.part && (e.key === 'Enter' || e.key === ' ')) device.act();
  else if (device.part && side && !e.shiftKey) device.step(side);
  else if (side) device.swing(side * 40, 0);
  else if (high && e.shiftKey) device.swing(0, high * 40);
  else return; e.preventDefault();
});

// ---------------------------------------------------------------- resize: stay at the same place. Height-only changes (a phone toolbar) leave the scroll alone.
addEventListener('resize', () => {
  const y = here_(), u = where(y), into = shown >= 0 && y > marks[shown + FIRST][0] ? y - top : null, wide = innerWidth !== width; width = innerWidth; measure();
  if (wide || !finger) { if (wide) menu(false); halt(); jump(into !== null ? top + into : yOf(u)); } moved(); if (failed) still();
});

// ---------------------------------------------------------------- speed readout (only while this is a test)
let timer = 0;
spd.onclick = () => {
  const on = $('speed').hidden; $('speed').hidden = !on; spd.setAttribute('aria-pressed', on); clearInterval(timer); menu(false);
  const read = () => { if (!device) return; const s = device.stats(); $('s-fps').textContent = s.still ? 'still' : Math.round(s.fps); $('s-ms').textContent = s.ms.toFixed(1) + ' ms'; $('s-scale').textContent = Math.round(s.scale * 100) + ' %'; };
  if (on) { read(); timer = setInterval(read, 500); }
};

// ---------------------------------------------------------------- loading, and a picture where 3D does not work
const loaded = v => { const k = clamp(v || 0); $('load').firstElementChild.style.transform = `scaleX(${k})`; $('load').setAttribute('aria-valuenow', Math.round(k * 100)); };
function still() { const u = where(scrollY), src = `assets/v2-${innerWidth / innerHeight < .8 ? 'tall-' : ''}${u > .5 && u < 6.6 ? 'open' : 'closed'}-${day ? 'day' : 'night'}.webp`; if ($('still').getAttribute('src') !== src) $('still').src = src; $('still').style.opacity = u > 1.4 && u < 6.6 ? .22 : ''; }
function fail(err) { console.error(err); failed = true; device = null; root.classList.add('failed'); $('load').classList.add('done'); $('still').hidden = false; $('still').alt = t(UI.no3d); still(); show(where(scrollY)); }

drawTexts(); setDay(day);
const first = parse(); if (first.i < 0 && here() !== '#contact' && history.state?.y) jump(history.state.y); else if (first.i >= 0 || here() === '#contact') route(true);
document.fonts?.ready.then(() => { const into = shown >= 0 ? scrollY - top : 0, u = where(scrollY); measure(); if (ride.on) return; jump(shown >= 0 && into >= 0 ? top + into : yOf(u)); moved(); });
try {
  const { createDevice } = await import('./device.js?v=14'), d = await createDevice($('gl'), { day, onLoad: loaded });
  d.onPower = () => setDay(!day, true);
  d.onGo = p => visit('#/' + CHAPTERS[STOPS.indexOf(p)].slug);
  // the address follows the scroll (see follow), so a copied link or a reload comes back to the same part
  d.onPart = p => { if (shown < 0 && (p || d.way >= 1)) follow(); };
  d.onToy = toy => { if (toy.p === 'axiom') speaker(); tool?.toy?.(toy); };
  d.onDial = v => { halt(); root.classList.add('riding'); jump(yOf(where(scrollY) > 6 ? 6.28 + .72 * (1 - v) : v)); later(170); };
  d.onTick = step;
  d.onFrame = (s, u) => { show(u, clamp((d.way - .62) / .38)); placeLabels(u); };
  d.jump(where(scrollY), day); device = d; window.__device = d; moved(); $('load').classList.add('done');
} catch (err) { fail(err); }
