// Five working miniatures on the device's dot-matrix screen: 56 x 28 dots, warm orange on near-black.
import { pac } from './pac.js?v=68cab90bb7';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const C = 56, R = 28, P = 10, BG = '#070808', OFF = '#191b1c';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), fr = x => x - Math.floor(x), h2 = (a, b) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const inBox = (x, y, a, b, w, h) => x >= a && x < a + w && y >= b && y < b + h;
const ARROWS = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
const isAct = k => k === 'Enter' || k === ' ';

const TEXT = {
  pac: {
    en: ['A neural network plays, and I only watch. It learned by copying an expert, and it has never seen this maze. Choose how long it has learned.', 'A recorded game of Pac-Man, played by a neural network. The result is given below, with the buttons.'],
    fr: ['Un réseau de neurones joue, et je ne fais que regarder. Il a appris en copiant un expert et n’a jamais vu ce labyrinthe. Choisissez combien de temps il a appris.', 'Une partie de Pac-Man enregistrée, jouée par un réseau de neurones. Le résultat est indiqué plus bas, avec les boutons.']
  },
  code: {
    en: ['Press keys, click or swipe to write code.', 'Code editor demo. Press any key to write code.'],
    fr: ['Tapez, cliquez ou glissez pour écrire du code.', 'Démo d’éditeur de code. Appuyez sur une touche pour écrire du code.']
  },
  field: {
    en: ['Each column is a block of land, and the height of a band is the share of one crop. Change the year, switch the rotation rules off, or press a crop to find it.', 'Crop plan of the four blocks. The amounts are given below, with the buttons.'],
    fr: ['Chaque colonne est un bloc de terre, et la hauteur d’une bande est la part d’une culture. Changez d’année, coupez les règles de rotation ou appuyez sur une culture pour la repérer.', 'Plan de culture des quatre blocs. Les surfaces sont indiquées plus bas, avec les boutons.']
  },
  tag: {
    en: ['Drag the waveform like a record.', 'Track waveform demo. Left and right arrows spin it, Enter pauses or plays.'],
    fr: ['Faites glisser l’onde comme un disque.', 'Démo de forme d’onde. Les flèches gauche et droite la font tourner, Entrée met en pause ou relance.']
  },
  bird: {
    en: ['Press a gull to log a sighting.', 'Bird watching demo. Arrows move the cursor, Enter logs the gull next to it.'],
    fr: ['Appuyez sur une mouette pour la noter.', 'Démo d’observation d’oiseaux. Les flèches déplacent le curseur, Entrée note la mouette voisine.']
  },
  events: {
    en: ['Press an event to tick it off.', 'Event calendar demo. Arrows move between days, Enter ticks or unticks an event.'],
    fr: ['Appuyez sur un événement pour le cocher.', 'Démo de calendrier. Les flèches changent de jour, Entrée coche ou décoche un événement.']
  }
};

// ---------------------------------------------------------------- crop rotation: the solved plans of the project, in hectares
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k !== undefined && k !== '')); return e; };
const BLOCKS = [[0, 17], [18, 15], [34, 12], [47, 9]]; // first column and width of the four blocks of the farm: 26, 22, 18 and 14 ha
const CROPS = [() => .95, (x, y) => (y % 2 ? .12 : .9), (x, y) => (x % 2 || y % 2 ? .10 : .85), (x, y) => ((x + y) % 3 ? .12 : .95), (x, y) => (x % 2 ? .12 : .9), (x, y) => ((x + y) % 2 ? .10 : .62), (x, y) => (x % 4 || y % 4 ? .07 : .5)];
// PLANS[rules][year][block][crop], from results/c_plan_no_rules.csv and results/c_plan.csv; MARGIN from results/c_rules.csv
const PLANS = [
  [[[0,0,0,11.1064,14.8936,0,0],[18,2.5309,0,1.4691,0,0,0],[0,7.2778,7.5222,0,0,0,3.2],[14,0,0,0,0,0,0]],[[0,0,0,11.1064,14.8936,0,0],[18,2.5309,0,1.4691,0,0,0],[0,7.2778,7.5222,0,0,0,3.2],[14,0,0,0,0,0,0]],[[0,0,0,11.1064,14.8936,0,0],[18,0.8487,0,3.1513,0,0,0],[0,11.2965,3.5035,0,0,0,3.2],[14,0,0,0,0,0,0]]],
  [[[8.4379,0,0,10.9,6.6621,0,0],[9.8,0,0,4.8,0,7.4,0],[5.1621,0.8795,0.1611,0,8.5974,0,3.2],[8.6,4.8,0,0,0,0.6,0]],[[13.6621,0,0,6,6.3379,0,0],[6.6118,0,0,5.261,8.7273,1.4,0],[7.7262,0,5.0712,0,0.4026,1.6,3.2],[4,5,0,0,0,5,0]],[[8.4379,0,0,10.9,6.6621,0,0],[13.1882,0,0,1.4118,0,7.4,0],[1.7738,2.2018,2.2269,0,8.5974,0,3.2],[8.6,4.8,0,0,0,0.6,0]]]
], MARGIN = [357030, 339934];
const BANDS = PLANS.map(p => p.map(y => y.map(row => { // the 28 rows of dots of a block, shared by hectares, largest remainder
  const total = row.reduce((a, b) => a + b), q = row.map(v => v * R / total), n = q.map(Math.floor); let left = R - n.reduce((a, b) => a + b);
  q.map((v, i) => [fr(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) n[i]++; });
  return n.flatMap((k, i) => Array(k).fill(i));
})));

function field(api) {
  const names = api.fr ? ['blé', 'orge', 'maïs', 'betterave', 'pommes de terre', 'féverole', 'jachère'] : ['wheat', 'barley', 'maize', 'sugar beet', 'potatoes', 'field beans', 'fallow'];
  let rules = 1, year = 0, crop = -1, old = null, w = 1;
  const ha = v => (api.fr ? v.toFixed(1).replace('.', ',') : v.toFixed(1)) + '\u00a0ha', euro = v => (api.fr ? String(v).replace(/(...)$/, '\u202f$1') + '\u00a0€' : '€' + String(v).replace(/(...)$/, ',$1'));
  const totals = () => { const q = names.map((_, c) => PLANS[rules][year].reduce((s, b) => s + b[c], 0) * 10), n = q.map(Math.floor); let left = 800 - n.reduce((a, b) => a + b); q.map((v, i) => [fr(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) n[i]++; }); return n.map(v => v / 10); }; // tenths of a hectare that add up to exactly 80
  const go = (r, y) => { if (r === rules && y === year) return; old = BANDS[rules][year]; const how = r === rules ? 'tick' : 'done'; rules = r; year = y; w = calm.matches ? 1 : 0; api.act(how); };
  const pick = c => { crop = crop === c ? -1 : c; api.act('tick'); };
  const button = (text, act) => { const b = el('button', '', text); b.type = 'button'; b.onclick = () => { act(); api.wake(); }; return b; };
  const years = [0, 1, 2].map(j => button(`${api.fr ? 'Année' : 'Year'} ${j + 1}`, () => go(rules, j))), rule = button(api.fr ? 'Règles de rotation' : 'Rotation rules', () => go(1 - rules, year));
  const amounts = names.map(() => el('b')), bar = el('div', 'field-years', ...years, rule), key = el('div', 'field-key', ...names.map((n, c) => {
    const s = el('canvas'), g = s.getContext('2d'), b = button('', () => pick(c)); s.width = 60; s.height = 36; g.fillStyle = BG; g.fillRect(0, 0, 60, 36);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) { const a = CROPS[c](x, y); g.fillStyle = `rgb(${60 + 195 * a | 0},${34 + 154 * a | 0},${20 + 104 * a | 0})`; g.beginPath(); g.arc(x * 6 + 3, y * 6 + 3, 1.4 + a, 0, 7); g.fill(); }
    b.append(s, el('span', '', n), amounts[c]); return b;
  }));
  for (const [e, n] of [[bar, api.fr ? 'Année et règles' : 'Year and rules'], [key, api.fr ? 'Cultures' : 'Crops']]) { e.setAttribute('role', 'group'); e.setAttribute('aria-label', n); }
  const heads = el('div', 'field-heads', ...[26, 22, 18, 14].map((v, i) => el('span', '', `${api.fr ? 'Bloc' : 'Block'} ${i + 1}`, el('b', '', `${v}\u00a0ha`))));
  const blockAt = x => BLOCKS.findIndex(([a, n]) => x >= a && x < a + n);
  return {
    more: [bar, key], heads,
    busy: () => w < 1,
    step(dt) { w = Math.min(1, w + dt / .55); },
    value(x, y) {
      const i = blockAt(x); if (i < 0) return 0;
      const k = (x - BLOCKS[i][0]) / BLOCKS[i][1], a = BANDS[rules][year][i][y], b = w < 1 ? old[i][y] : a;
      if (a !== b && Math.abs(k - w) < .07) return 1;
      const c = k > w ? b : a, v = y < R - 1 && (k > w ? old : BANDS[rules][year])[i][y + 1] !== c ? 0 : CROPS[c](x, y); // a dark row closes every band
      return crop < 0 || c === crop ? v : v * .2;
    },
    tap(x, y) { const i = blockAt(x); if (i >= 0) pick(BANDS[rules][year][i][clamp(Math.floor(y), 0, R - 1)]); },
    text() {
      const sum = totals(); names.forEach((n, c) => { amounts[c].textContent = ha(sum[c]); key.children[c].setAttribute('aria-pressed', c === crop); }); years.forEach((b, j) => b.setAttribute('aria-pressed', j === year)); rule.setAttribute('aria-pressed', !!rules); rule.textContent = api.fr ? `Règles de rotation : ${rules ? 'oui' : 'non'}` : `Rotation rules: ${rules ? 'on' : 'off'}`;
      const margin = api.fr ? `Marge sur trois ans : ${euro(MARGIN[rules])}, ${rules ? '4,8\u00a0% de moins que sans les règles' : 'sans les règles de rotation'}.` : `Margin over three years: ${euro(MARGIN[rules])}, ${rules ? '4.8% less than without the rules' : 'without the rotation rules'}.`;
      return margin;
    }
  };
}

// ---------------------------------------------------------------- waveform under a reader
function tag(api) {
  const AUTO = 16 * 160 / 240, BAR = 16; // 160 BPM, 4 beats a bar, 16 dots a bar
  let s = 0, vel = calm.matches ? 0 : AUTO, held = false, moved = false, coast = false, paused = false, mine = false, lastBar = 0, lx = 0, lt = 0;
  const bar = () => Math.floor((s + 28) / BAR) + 1;
  const move = d => { s = Math.max(-28, s + d); const b = bar(); if (b !== lastBar) { if (mine && lastBar) api.act('tick'); lastBar = b; } };
  lastBar = bar();
  return {
    get live() { return mine; },
    busy: () => !held && (!calm.matches && (!paused || coast)),
    step(dt) {
      if (held) return;
      if (coast) { vel *= Math.exp(-1.7 * dt); if (Math.abs(vel) < 3) { coast = false; mine = false; } }
      else vel += ((paused ? 0 : AUTO) - vel) * Math.min(1, dt * .9);
      move(vel * dt);
    },
    value(x, y) {
      const p = Math.floor(s + x), n = ((p % BAR) + BAR) % BAR, j = Math.floor(p / BAR);
      if (x === 28 && y < 22) return 1;
      if (p < 0) return 0;
      if (y > 22) return x <= 28 && y > 23 && y < 26 && n > 1 && n < 6 + Math.floor(h2(j, 9) * 9) ? (j === bar() - 1 ? 1 : .4) : 0;
      const a = (n % 4 === 0 ? 1 : .22 + .58 * h2(Math.floor(p / 2), 3)) * (.72 + .28 * Math.sin(p * .06)) * 9.5;
      return Math.abs(y - 11) <= a ? (x < 28 ? 1 : .32) : 0;
    },
    down(x) { held = true; moved = false; mine = true; coast = false; vel = 0; lx = x; lt = performance.now(); },
    drag(x) {
      const now = performance.now(), d = lx - x, dt = Math.max(.008, (now - lt) / 1000); lx = x; lt = now;
      vel = clamp(vel * .4 + d / dt * .6, -160, 160); moved ||= Math.abs(d) > .5; move(d);
    },
    up() { if (!held) return; held = false; if (performance.now() - lt > 90 || calm.matches) vel = 0; coast = Math.abs(vel) >= 3; if (!coast) mine = false; if (moved) api.act('tick'); },
    key(k) {
      if (isAct(k)) { paused = !paused; coast = false; mine = false; if (calm.matches && !paused) { mine = true; move(BAR); } api.act('tick'); return true; }
      if (k !== 'ArrowLeft' && k !== 'ArrowRight') return false;
      const dir = k === 'ArrowLeft' ? -1 : 1; mine = true;
      if (calm.matches) move(dir * BAR / 2); else { vel = clamp((coast ? vel : 0) + dir * 36, -160, 160); coast = true; }
      api.act('tick'); return true;
    },
    text: () => `${api.fr ? 'Mesure' : 'Bar'} ${bar()} · BPM 160`
  };
}

// ---------------------------------------------------------------- gulls
function bird(api) {
  const birds = [[12, 7, 4.5, .8], [31, 15, -5, -.6], [45, 8, 3.5, 1.2]].map(([x, y, vx, vy], i) => ({x, y, vx, vy, ph: i * 2.1, flash: 0}));
  let n = 0, t = 0, cx = 28, cy = 12, near = null;
  const wing = (b, x, y) => {
    const dx = Math.abs(x - b.x); if (dx > 6) return false;
    const f = Math.sin(b.ph), w = b.y - (dx < 3 ? dx * f * .9 : 2.7 * f + (dx - 3) * (f * .35 - .35));
    return Math.abs(y - w) < .75 || (dx < 1.5 && Math.abs(y - b.y) < 1.2);
  };
  const log = (x, y) => {
    let hit = null, d = 9;
    for (const b of birds) { const e = Math.hypot(b.x - x, b.y - y); if (e < d) { d = e; hit = b; } }
    if (!hit) return api.act('tick');
    hit.flash = .5; n++; api.act('done');
  };
  return {
    busy: () => !calm.matches,
    point(p) { near = p; },
    step(dt) {
      t += dt;
      birds.forEach((b, i) => {
        b.ph += dt * (6.5 + i); b.flash = Math.max(0, b.flash - dt);
        b.vx += Math.sin(t * .7 + i * 2) * dt * 2; b.vy += Math.cos(t * 1.1 + i * 3) * dt * 2;
        if (near) { const dx = b.x - near.x, dy = b.y - near.y, d = Math.hypot(dx, dy) || 1; if (d < 14) { const f = (14 - d) * dt * .9 / d; b.vx += dx * f; b.vy += dy * f; } }
        if (b.x < 8) b.vx += dt * 9; if (b.x > 48) b.vx -= dt * 9; if (b.y < 6) b.vy += dt * 7; if (b.y > 18) b.vy -= dt * 7;
        const v = Math.hypot(b.vx, b.vy), k = v > 8 ? 8 / v : v < 3 ? 1 + dt : 1; b.vx *= k; b.vy *= k;
        b.x = clamp(b.x + b.vx * dt, 3, 52); b.y = clamp(b.y + b.vy * dt, 4, 20);
      });
    },
    value(x, y, kb) {
      if (kb && Math.abs(x - cx) + Math.abs(y - cy) === 2) return 1;
      if (y === 26) { const i = (x - 2) / 2, shown = Math.min(n, 26); return Number.isInteger(i) && i >= 0 && i < shown ? 1 : .2; }
      for (const b of birds) if (wing(b, x, y)) return b.flash ? 1 : .82;
      return 0;
    },
    tap: log,
    key(k) {
      if (isAct(k)) log(cx, cy);
      else if (ARROWS[k]) { cx = clamp(cx + ARROWS[k][0] * 3, 2, 53); cy = clamp(cy + ARROWS[k][1] * 3, 2, 23); }
      else return false;
      return true;
    },
    text: () => `${n} ${api.fr ? 'observation' : 'sighting'}${n > 1 || (!api.fr && !n) ? 's' : ''}`
  };
}

// ---------------------------------------------------------------- month of events
function events(api) {
  const cells = [...Array(28).keys()].sort((a, b) => h2(a, 4) - h2(b, 4)), ev = new Set(cells.slice(0, 16)), done = new Set([...ev].sort((a, b) => a - b).slice(0, 9));
  let cur = 0;
  const toggle = n => {
    if (!ev.has(n)) return;
    if (done.has(n)) done.delete(n); else done.add(n);
    api.act(done.size === 16 ? 'done' : 'tick');
  };
  return {
    busy: () => false,
    value(x, y, kb) {
      const cx = Math.floor((x - 3) / 7), cy = Math.floor((y - 2) / 6), u = x - 3 - cx * 7, v = y - 2 - cy * 6, n = cy * 7 + cx;
      if (kb && y === 2 + Math.floor(cur / 7) * 6 + 5 && x >= 3 + cur % 7 * 7 && x < 9 + cur % 7 * 7) return 1;
      if (cx < 0 || cx > 6 || cy < 0 || cy > 3 || u > 5 || v > 4) return 0;
      const edge = u === 0 || u === 5 || v === 0 || v === 4;
      if (!ev.has(n)) return edge ? .14 : 0;
      if (!done.has(n)) return edge ? .7 : .10;
      return (u === 1 && v === 2) || (u === 2 && v === 3) || (u === 3 && v === 2) || (u === 4 && v === 1) ? 1 : .26;
    },
    tap(x, y) {
      const cx = Math.floor((x - 2.5) / 7), cy = Math.floor((y - 1.5) / 6);
      if (cx >= 0 && cx < 7 && cy >= 0 && cy < 4) { cur = cy * 7 + cx; toggle(cur); }
    },
    key(k) {
      if (isAct(k)) toggle(cur);
      else if (ARROWS[k]) cur = clamp((cur % 7) + ARROWS[k][0], 0, 6) + clamp(Math.floor(cur / 7) + ARROWS[k][1], 0, 3) * 7;
      else return false;
      return true;
    },
    text: () => api.fr ? `${done.size} sur 16 terminés` : `${done.size} of 16 done`
  };
}

// ---------------------------------------------------------------- code typing itself
function code(api) {
  const INDENT = [0, 3, 6, 6, 3, 3, 6, 0], WIDTH = [22, 30, 36, 25, 12, 34, 28, 8];
  let line = 3, col = 0, dist = 0, ticked = 0;
  const type = (k, quiet) => {
    let ended = false;
    for (col += k; col > WIDTH[line % 8]; ended = true) { col -= WIDTH[line % 8]; line++; }
    const now = performance.now();
    if (ended) api.act('done'); else if (!quiet || now - ticked > 90) { ticked = now; api.act('tick'); }
  };
  return {
    busy: () => false,
    value(x, y) {
      const row = Math.floor((y - 2) / 3); if (y < 2 || (y - 2) % 3 > 1 || row > 7) return 0;
      const n = Math.max(0, line - 7) + row; if (n > line) return 0;
      const c = x - 3 - INDENT[n % 8] * 1.5, len = n < line ? WIDTH[n % 8] : col;
      if (n === line && c >= len && c < len + 2) return 1; // caret
      if (c < 0 || c >= len) return 0;
      const word = h2(Math.floor(c / 5), n % 97); return c % 5 < 1 && word > .3 ? 0 : word > .72 ? 1 : .5;
    },
    tap() { type(6); },
    hover(px) { for (dist += px; dist >= 14; dist -= 14) type(2, true); },
    key(k) { if (k.length !== 1 && !ARROWS[k] && k !== 'Enter' && k !== 'Backspace') return false; type(3); return true; },
    text: () => api.fr ? `${line} ligne${line > 1 ? 's' : ''} écrite${line > 1 ? 's' : ''}` : `${line} line${line === 1 ? '' : 's'} written`
  };
}

const DEMOS = {code, field, tag, bird, events, pac};

/** One working screen with its instruction and live readout. `onAct('tick' | 'done')` follows user actions. */
export function demo(name, {lang = 'en', onAct} = {}) {
  const fre = lang === 'fr', [how, label] = TEXT[name][fre ? 'fr' : 'en'];
  const box = el('div', 'demo'), cv = el('canvas', 'screen'), read = el('output', 'read'), g = cv.getContext('2d');
  cv.tabIndex = 0; cv.style.touchAction = 'pan-y';
  cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', label); read.setAttribute('aria-live', 'polite');
  box.append(cv, el('p', 'how', how), read);
  const d = DEMOS[name]({fr: fre, act: kind => onAct?.(kind), wake: () => wake(), calm: calm.matches}), [C, R] = d.grid || [56, 28]; cv.width = C * P; cv.height = R * P; if (d.more) { cv.after(d.more[0], read, d.more[1]); cv.before(box.querySelector('.how'), d.heads); cv.tabIndex = -1; cv.setAttribute('role', 'img'); box.classList.add('own'); }

  const shown = new Int8Array(C * R).fill(-1);
  let glow = null, kb = false, vis = false, raf = 0, last = 0, said = '';
  const paint = () => {
    for (let y = 0, i = 0; y < R; y++) for (let x = 0; x < C; x++, i++) {
      let a = d.value(x, y, kb);
      if (glow) { const q = (x + .5 - glow.x) ** 2 + (y + .5 - glow.y) ** 2; if (q < 25) a = Math.min(1, a + .24 * (1 - q / 25)); }
      const level = Math.round(a * 48); if (level === shown[i]) continue;
      shown[i] = level; a = level / 48;
      g.fillStyle = BG; g.fillRect(x * P, y * P, P, P);
      g.fillStyle = a > .06 ? `rgb(${60 + 195 * a | 0},${34 + 154 * a | 0},${20 + 104 * a | 0})` : OFF;
      g.beginPath(); g.arc((x + .5) * P, (y + .5) * P, 2.5 + a * 1.1, 0, 7); g.fill();
    }
    const text = d.text();
    if (text !== said) { read.setAttribute('aria-live', d.live === false ? 'off' : 'polite'); read.textContent = said = text; }
  };
  const loop = now => {
    raf = 0; if (!vis || !cv.isConnected || !d.busy()) return;
    d.step(clamp((now - last) / 1000, 0, .05)); last = now; paint(); kick();
  };
  const kick = () => { if (!raf && vis && d.busy()) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf) last = performance.now(); paint(); kick(); };

  const at = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left - cv.clientLeft) / cv.clientWidth * C, y: (e.clientY - r.top - cv.clientTop) / cv.clientHeight * R}; };
  let press = null, prev = null;
  cv.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    kb = false; press = {x: e.clientX, y: e.clientY, far: false}; prev = press; glow = at(e); d.point?.(glow);
    if (d.down) { cv.setPointerCapture(e.pointerId); d.down(glow.x); }
    wake();
  });
  cv.addEventListener('pointermove', e => {
    if (!e.isPrimary) return;
    glow = at(e); d.point?.(glow);
    if (prev) d.hover?.(Math.hypot(e.clientX - prev.x, e.clientY - prev.y));
    prev = {x: e.clientX, y: e.clientY};
    if (press) { if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) press.far = true; d.drag?.(glow.x); }
    wake();
  });
  const release = (e, tap) => {
    if (!e.isPrimary) return;
    if (press && tap && !press.far) { const p = at(e); d.tap?.(p.x, p.y); }
    press = null; d.up?.();
    if (e.pointerType !== 'mouse') { glow = prev = null; d.point?.(null); }
    wake();
  };
  cv.addEventListener('pointerup', e => release(e, true));
  cv.addEventListener('pointercancel', e => release(e, false));
  cv.addEventListener('pointerleave', () => { if (press && d.down) return; glow = prev = press = null; d.point?.(null); wake(); });
  cv.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
    const was = kb; kb = true;
    if (d.key?.(e.key)) { e.preventDefault(); wake(); } else kb = was;
  });
  cv.addEventListener('blur', () => { if (kb) { kb = false; wake(); } });

  paint();
  new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; if (vis) wake(); }, {threshold: .15}).observe(cv);
  return box;
}
