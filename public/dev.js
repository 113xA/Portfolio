// Service mode: an instrument panel for the live device. Opened by site.js with the four screws.

// [English, French]
const T = {
  title: ['Service mode', 'Mode service'],
  mini: ['Minimise', 'Réduire'],
  close: ['Close', 'Fermer'],
  perf: ['Performance', 'Performances'],
  graph: ['Frame times, last 240 frames', 'Durée des images, 240 dernières'],
  fps: ['FPS', 'IPS'],
  still: ['still', 'à l’arrêt'],
  ms: ['Graphics time', 'Temps graphique'],
  tris: ['Triangles', 'Triangles'],
  calls: ['Draw calls', 'Appels de dessin'],
  sharp: ['Sharpness', 'Netteté'],
  level: ['Level', 'Niveau'],
  kind: ['Version', 'Version'],
  screen: ['Screen', 'Écran'],
  chip: ['Graphics chip', 'Puce graphique'],
  camera: ['Camera', 'Caméra'],
  free: ['Free camera', 'Caméra libre'],
  help: [
    'Drag to orbit. Right drag, Shift drag or two fingers to pan. Wheel or pinch to zoom. WASD or arrows to fly, Q and E down and up, Shift goes faster.',
    'Glisser pour tourner. Clic droit, Maj ou deux doigts pour déplacer. Molette ou pincement pour zoomer. ZQSD ou flèches pour voler, A et E pour descendre et monter, Maj pour aller plus vite.'],
  front: ['Front', 'Face'],
  side: ['Side', 'Côté'],
  top: ['Top', 'Dessus'],
  back: ['Back', 'Arrière'],
  home: ['Reset view', 'Vue d’origine'],
  picture: ['Picture', 'Image'],
  auto: ['Auto quality', 'Qualité auto'],
  quality: ['Quality level', 'Niveau de qualité'],
  kinds: [['Full', 'Light', 'Lightest'], ['Complète', 'Légère', 'Minimale']],
  levels: [['Ultra', 'Full', 'High', 'Medium', 'Low'], ['Ultra', 'Complet', 'Élevé', 'Moyen', 'Bas']],
  smoke: ['Smoke', 'Fumée'],
  glow: ['Glow', 'Halo'],
  dark: ['Dark corners', 'Coins sombres'],
  mirror: ['Floor mirror', 'Reflet au sol'],
  shadow: ['Shadow', 'Ombre'],
  wire: ['Wireframe', 'Fil de fer'],
  light: ['Light and scene', 'Lumière et scène'],
  day: ['Day / night', 'Jour / nuit'],
  open: ['Opening', 'Ouverture'],
  follow: ['Follow the page', 'Suivre la page'],
  page: ['page', 'page'],
  slow: ['Slow motion', 'Ralenti'],
  stop: ['stop', 'arrêt'],
  lamp: ['Lamp', 'Lampe'],
  main: ['Main', 'Principale'],
  fill: ['Front', 'Face'],
  rim: ['Rim', 'Contour'],
  rear: ['Back', 'Arrière'],
  bright: ['Brightness', 'Intensité'],
  lside: ['Side', 'Côté'],
  height: ['Height', 'Hauteur'],
  photo: ['Photo', 'Photo'],
  hide: ['Hide everything', 'Tout masquer'],
  save: ['Save picture', 'Enregistrer l’image'],
  fail: ['Picture failed', 'Échec de l’image'],
  hint: ['Tap or press Esc to bring everything back', 'Touchez ou appuyez sur Échap pour tout réafficher'],
  reset: ['Reset all', 'Tout réinitialiser']
};

const FLY = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const FLOOR = -1.65, TOP = 88 * Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let current = null;

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k.includes('-') || k === 'role' || k === 'for') el.setAttribute(k, v);
    else el[k] = v;
  }
  el.append(...kids);
  return el;
}

export function openDev({ device, lang, onClose, onFull }) {
  if (current) return current;
  const li = lang === 'fr' ? 1 : 0;
  const t = k => T[k][li];
  const dev = () => device.dev; device.dev.on = true;
  const wake = () => device.wake();
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const opener = document.activeElement;
  const off = new AbortController();
  const syncs = [];
  const sync = () => syncs.forEach(f => f());
  const nf = new Intl.NumberFormat(li ? 'fr-BE' : 'en-GB', { maximumFractionDigits: 2 });
  const pct = v => Math.round(v * 100) + ' %';
  let free = false, photo = false, closed = false, uid = 0;

  /* ---- controls ---- */

  const btn = (label, onclick, cls = '') => h('button', { type: 'button', className: 'dev-btn ' + cls, textContent: label, onclick });

  function toggle(label, get, set) {
    const b = btn(label, () => { set(!get()); sync(); wake(); }, 'dev-toggle');
    syncs.push(() => b.setAttribute('aria-pressed', String(!!get())));
    return b;
  }

  // get() may return null, meaning the page decides
  function slider(label, min, max, step, get, set, fmt, opt = {}) {
    const id = 'dev-in-' + ++uid;
    const input = h('input', { type: 'range', id, min, max, step });
    const out = h('output', { for: id });
    const row = h('div', { className: 'dev-row' }, h('label', { for: id, textContent: label }), out, input);
    let follow = null;
    if (opt.follow) {
      follow = btn(t('follow'), () => { set(null); sync(); wake(); }, 'dev-follow');
      follow.setAttribute('aria-label', label + ': ' + t('follow'));
      row.append(follow);
    }
    input.addEventListener('input', () => { set(Number(input.value)); sync(); wake(); });
    syncs.push(() => {
      const v = get();
      if (v != null) input.value = v;
      out.textContent = v == null ? t('page') : fmt(v);
      input.disabled = !!opt.disabled?.();
      if (follow) follow.disabled = v == null;
    });
    return row;
  }

  function segments(label, names, get, set, disabled) {
    const bs = names.map((n, i) => btn(n, () => { set(i); sync(); wake(); }));
    syncs.push(() => bs.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(get() === i));
      b.disabled = !!disabled?.();
    }));
    return h('div', { className: 'dev-group', role: 'group', 'aria-label': label },
      h('span', { className: 'dev-label', textContent: label }),
      h('div', { className: 'dev-seg' }, ...bs));
  }

  function section(key, open, ...kids) {
    return h('details', { open }, h('summary', { textContent: t(key) }), h('div', { className: 'dev-sec' }, ...kids));
  }

  /* ---- performance ---- */

  const graph = h('canvas', { className: 'dev-graph', role: 'img', 'aria-label': t('graph') });
  const fps = h('strong', { className: 'dev-fps', textContent: '0' });
  const stillTag = h('span', { className: 'dev-still', textContent: t('still'), hidden: true });
  const read = {};
  const list = h('dl', { className: 'dev-read' });
  for (const k of ['ms', 'tris', 'calls', 'sharp', 'level', 'kind', 'screen', 'chip']) {
    read[k] = h('dd');
    list.append(h('dt', { textContent: t(k) }), read[k]);
  }
  const perf = section('perf', true,
    h('div', { className: 'dev-big' }, fps, h('span', { textContent: t('fps') }), stillTag), graph, list);

  function tick() {
    if (!perf.open || panel.classList.contains('dev-mini') || photo) return;
    const s = device.stats();
    fps.textContent = Math.round(s.fps);
    stillTag.hidden = !s.still;
    read.ms.textContent = s.ms ? s.ms.toFixed(1) + ' ms' : '–';
    read.tris.textContent = nf.format(s.tris);
    read.calls.textContent = nf.format(s.calls);
    read.sharp.textContent = pct(s.scale);
    read.level.textContent = t('levels')[s.level + 1];
    read.kind.textContent = t('kinds')[s.kind];
    read.screen.textContent = s.screen ? s.screen + ' Hz' : '–';
    read.chip.textContent = s.chip;
    drawGraph();
  }

  function drawGraph() {
    const w = graph.clientWidth, ht = graph.clientHeight, r = devicePixelRatio || 1;
    if (!w) return;
    if (graph.width !== Math.round(w * r)) { graph.width = Math.round(w * r); graph.height = Math.round(ht * r); }
    const c = graph.getContext('2d'), css = getComputedStyle(panel);
    const ink = css.getPropertyValue('--ink'), red = css.getPropertyValue('--red');
    const y = ms => ht - Math.min(ms, 50) / 50 * ht;
    c.setTransform(r, 0, 0, r, 0, 0);
    c.clearRect(0, 0, w, ht);
    c.font = '9px "IBM Plex Mono",monospace';
    c.fillStyle = c.strokeStyle = ink;
    c.lineWidth = 1;
    for (const [ms, label] of [[16.7, '16.7'], [33.3, '33.3']]) {
      c.globalAlpha = .3;
      c.beginPath(); c.moveTo(0, y(ms)); c.lineTo(w, y(ms)); c.stroke();
      c.globalAlpha = .7;
      c.fillText(label, 2, y(ms) - 2);
    }
    c.globalAlpha = 1;
    const { times, at } = dev(), n = times.length;
    for (let i = 0; i < n; i++) {
      const ms = times[(at + i) % n];
      if (!ms) continue;
      c.fillStyle = ms > 33.4 ? red : ink;
      c.fillRect(i * w / n, y(ms), Math.max(1, w / n), ht - y(ms));
    }
  }

  /* ---- free camera ---- */

  // yaw and pitch place the camera round the point it looks at; z is up
  let goal = null, now = null, home = null, raf = 0, last = 0;
  const keys = new Set();
  const pointers = new Map();

  function orbitFrom(v) {
    const d = [0, 1, 2].map(i => v.pos[i] - v.look[i]);
    const dist = Math.hypot(...d) || 1;
    return {
      look: [v.look[0], v.look[1], v.look[2]], fov: v.fov, dist: clamp(dist, .6, 40),
      yaw: Math.atan2(d[1], d[0]), pitch: clamp(Math.asin(d[2] / dist), -TOP, TOP)
    };
  }
  const copy = o => ({ ...o, look: [...o.look] });

  function limit(o) {
    o.dist = clamp(o.dist, .6, 40);
    o.look[2] = Math.max(o.look[2], FLOOR);
    const low = Math.max(-TOP, Math.asin(Math.max(-1, (FLOOR - o.look[2]) / o.dist)));
    o.pitch = clamp(o.pitch, low, TOP);
  }

  function apply() {
    const { look, dist, yaw, pitch, fov } = now, cp = Math.cos(pitch);
    const pos = [look[0] + dist * cp * Math.cos(yaw), look[1] + dist * cp * Math.sin(yaw), Math.max(FLOOR, look[2] + dist * Math.sin(pitch))];
    dev().cam = { pos, look: [...look], fov };
    wake();
  }

  function move() {
    if (!raf && free) { last = performance.now(); raf = requestAnimationFrame(step); }
  }

  function step(time) {
    raf = 0;
    const dt = clamp((time - last) / 1000, 0, .05);
    last = time;
    fly(dt);
    limit(goal);
    const k = still.matches ? 1 : 1 - Math.exp(-dt / .09);
    let gap = 0;
    const ease = (a, b) => { gap = Math.max(gap, Math.abs(b - a)); return a + (b - a) * k; };
    for (let i = 0; i < 3; i++) now.look[i] = ease(now.look[i], goal.look[i]);
    for (const p of ['dist', 'yaw', 'pitch', 'fov']) now[p] = ease(now[p], goal[p]);
    const moving = gap > .0005;
    if (!moving) now = copy(goal);
    apply();
    if (moving || flying()) raf = requestAnimationFrame(step);
  }

  const flying = () => FLY.some(c => keys.has(c));

  function fly(dt) {
    const has = (...c) => c.some(x => keys.has(x)) ? 1 : 0;
    const ahead = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown');
    const side = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft');
    const rise = has('KeyE') - has('KeyQ');
    if (!ahead && !side && !rise) return;
    const v = dt * Math.max(1.2, goal.dist * .8) * (has('ShiftLeft', 'ShiftRight') ? 3 : 1);
    const cp = Math.cos(goal.pitch), sp = Math.sin(goal.pitch), cy = Math.cos(goal.yaw), sy = Math.sin(goal.yaw);
    goal.look[0] += v * (-cp * cy * ahead - sy * side);
    goal.look[1] += v * (-cp * sy * ahead + cy * side);
    goal.look[2] += v * (-sp * ahead + rise);
  }

  function pan(dx, dy) {
    const s = 2 * goal.dist * Math.tan(goal.fov * Math.PI / 360) / innerHeight;
    const sp = Math.sin(goal.pitch), cp = Math.cos(goal.pitch), cy = Math.cos(goal.yaw), sy = Math.sin(goal.yaw);
    goal.look[0] += s * (sy * dx - sp * cy * dy);
    goal.look[1] += s * (-cy * dx - sp * sy * dy);
    goal.look[2] += s * cp * dy;
  }

  function setFree(on) {
    if (on === free) return;
    free = on; root.classList.toggle('dev-free', on);
    if (on) {
      home = orbitFrom(dev().view());
      goal = copy(home); now = copy(home);
      apply();
    } else {
      cancelAnimationFrame(raf); raf = 0;
      keys.clear(); pointers.clear();
      dev().cam = null;
      wake();
    }
    layers();
    sync();
  }

  function preset(name) {
    setFree(true);
    const { at, half } = dev().size(), fov = 30, tan = Math.tan(fov * Math.PI / 360), wide = Math.min(1.8, innerWidth / innerHeight);
    const long = name === 'side' || name === 'top';
    const yaw = { front: Math.PI, back: 0, side: -Math.PI / 2, top: -Math.PI / 2 }[name];
    goal = {
      look: [...at], fov,
      dist: long ? 1 + Math.max(1.5 / tan, half * 1.65 / (tan * wide)) : half + 1.55 / (tan * Math.min(1, wide)),
      yaw: yaw + 2 * Math.PI * Math.round((now.yaw - yaw) / (2 * Math.PI)),
      pitch: name === 'top' ? TOP : .08
    };
    limit(goal);
    move();
  }

  function resetView() {
    if (!free) { dev().cam = null; wake(); return; }
    goal = copy(home);
    goal.yaw += 2 * Math.PI * Math.round((now.yaw - home.yaw) / (2 * Math.PI));
    move();
  }

  /* ---- the layer that takes the pointer while the camera is free or the page is hidden ---- */

  const layer = h('div', { className: 'dev-layer', hidden: true });
  function layers() { layer.hidden = !free && !photo; layer.classList.toggle('dev-free', free); }

  let tap = null;
  const mid = () => {
    const [a, b] = [...pointers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
  };
  const eat = e => { e.preventDefault(); e.stopPropagation(); };
  layer.addEventListener('pointerdown', e => {
    eat(e);
    try { layer.setPointerCapture(e.pointerId); } catch {}
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button > 0 || e.shiftKey });
    tap = pointers.size === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
  });
  layer.addEventListener('pointermove', e => {
    eat(e);
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap = null;
    const before = pointers.size === 2 ? mid() : null;
    p.x = e.clientX; p.y = e.clientY;
    if (!free) return;
    if (before) {
      const after = mid();
      goal.dist *= before.span / after.span;
      pan(after.x - before.x, after.y - before.y);
    } else if (pointers.size === 1) {
      if (p.pan) pan(dx, dy);
      else { goal.yaw -= dx * .006; goal.pitch += dy * .006; }
    }
    limit(goal);
    move();
  });
  layer.addEventListener('pointerup', e => {
    eat(e);
    pointers.delete(e.pointerId);
  });
  // leave photo on click, so the click cannot land on what comes back underneath
  layer.addEventListener('click', e => {
    eat(e);
    if (photo && tap) setPhoto(false);
    tap = null;
  });
  layer.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); tap = null; });
  layer.addEventListener('wheel', e => {
    eat(e);
    if (!free) return;
    goal.dist *= Math.exp(clamp(e.deltaY * (e.deltaMode === 1 ? 16 : 1), -300, 300) * .0015);
    limit(goal);
    move();
  }, { passive: false });
  for (const type of ['contextmenu', 'dblclick', 'auxclick']) layer.addEventListener(type, eat);
  for (const type of ['touchstart', 'touchmove', 'touchend']) layer.addEventListener(type, e => e.stopPropagation(), { passive: true });

  /* ---- photo ---- */

  const hint = h('p', { className: 'dev-hint', role: 'status', textContent: t('hint'), hidden: true });
  let hintTimer = 0;

  function setPhoto(on) {
    photo = on;
    root.classList.toggle('dev-photo', on);
    clearTimeout(hintTimer);
    hint.hidden = !on;
    if (on) {
      document.activeElement?.blur();
      hintTimer = setTimeout(() => { hint.hidden = true; }, 2000);
    } else {
      hideBtn.focus({ preventScroll: true });
    }
    layers();
    wake();
  }

  const hideBtn = btn(t('hide'), () => setPhoto(true));
  const saveMsg = h('p', { className: 'dev-note', role: 'status', textContent: t('fail'), hidden: true });
  const saveBtn = btn(t('save'), async () => {
    saveBtn.disabled = true;
    saveMsg.hidden = true;
    try {
      const url = URL.createObjectURL(await device.dev.photo());
      const a = h('a', { href: url, download: 'verral-113xa.png', hidden: true });
      panel.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      saveMsg.hidden = false;
    }
    saveBtn.disabled = false;
  });

  /* ---- panel ---- */

  const title = h('h2', { id: 'dev-title', textContent: t('title'), tabIndex: -1 });
  const miniBtn = btn('–', () => {
    const mini = panel.classList.toggle('dev-mini');
    miniBtn.textContent = mini ? '+' : '–';
    miniBtn.setAttribute('aria-expanded', String(!mini));
  }, 'dev-icon');
  miniBtn.setAttribute('aria-label', t('mini'));
  miniBtn.setAttribute('aria-expanded', 'true');
  const closeBtn = btn('×', () => close(), 'dev-icon');
  closeBtn.setAttribute('aria-label', t('close'));

  let lamp = 0;
  const lampValue = k => dev().lamps[lamp][k];
  const lampSet = k => v => { dev().lamps[lamp][k] = v; };

  const body = h('div', { className: 'dev-body' },
    perf,
    section('camera', false,
      toggle(t('free'), () => free, setFree),
      h('p', { className: 'dev-note', textContent: t('help') }),
      h('div', { className: 'dev-btns' },
        ...['front', 'side', 'top', 'back'].map(n => btn(t(n), () => preset(n))),
        btn(t('home'), resetView))),
    section('picture', false,
      toggle(t('auto'), () => dev().auto, on => {
        if (!on) {
          const s = device.stats();
          dev().level = s.level;
          dev().scale = clamp(s.scale, .35, 1);
        }
        dev().auto = on;
      }),
      segments(t('quality'), t('levels'), () => (dev().auto ? device.stats().level : dev().level) + 1, i => {
        if (device.slim && i < 3 && onFull) return onFull();      // this phone has the light version: the better levels need the page to start again with everything
        dev().level = i - 1;
      }, () => dev().auto),
      slider(t('sharp'), .35, 1, .01, () => dev().auto ? clamp(device.stats().scale, .35, 1) : dev().scale, v => { dev().scale = v; }, pct, { disabled: () => dev().auto }),
      ...['smoke', 'glow', 'dark', 'mirror', 'shadow'].map(k => slider(t(k), 0, 1, .01, () => dev().fx[k], v => { dev().fx[k] = v; }, pct)),
      toggle(t('wire'), () => dev().wire, on => { dev().wire = on; })),
    section('light', false,
      slider(t('day'), 0, 1, .01, () => dev().day, v => { dev().day = v; }, pct, { follow: true }),
      slider(t('open'), 0, 1, .01, () => dev().open, v => { dev().open = v; }, pct, { follow: true }),
      slider(t('slow'), 0, 1, .05, () => dev().speed, v => { dev().speed = v; }, v => v ? '× ' + nf.format(v) : t('stop')),
      segments(t('lamp'), ['main', 'fill', 'rim', 'rear'].map(t), () => lamp, i => { lamp = i; }),
      slider(t('bright'), 0, 3, .05, () => lampValue('k'), lampSet('k'), v => nf.format(v)),
      slider(t('lside'), -8, 8, .25, () => lampValue('side'), lampSet('side'), v => nf.format(v)),
      slider(t('height'), -8, 8, .25, () => lampValue('up'), lampSet('up'), v => nf.format(v))),
    section('photo', false, h('div', { className: 'dev-btns' }, hideBtn, saveBtn), saveMsg),
    btn(t('reset'), () => {
      setFree(false);
      dev().reset();
      lamp = 0;
      sync();
      wake();
    }, 'dev-reset'));

  const panel = h('aside', { className: 'dev-panel', role: 'dialog', 'aria-labelledby': 'dev-title', hidden: true },
    h('div', { className: 'dev-head' }, title, miniBtn, closeBtn), body);

  // nothing done in the panel reaches the page
  for (const type of ['pointerdown', 'pointerup', 'click', 'dblclick', 'keydown', 'keyup']) panel.addEventListener(type, e => e.stopPropagation());
  for (const type of ['touchstart', 'touchmove', 'touchend']) panel.addEventListener(type, e => e.stopPropagation(), { passive: true });
  panel.addEventListener('wheel', e => {
    e.stopPropagation();
    const room = e.deltaY < 0 ? body.scrollTop > 0 : body.scrollTop + body.clientHeight < body.scrollHeight - 1;
    if (!room || !body.contains(e.target)) e.preventDefault();
  }, { passive: false });

  /* ---- keys, ahead of the page ---- */

  const typing = el => el.matches?.('textarea, select, input:not([type=range])') || el.isContentEditable;
  const take = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  const capture = { capture: true, signal: off.signal };

  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      take(e);
      if (e.repeat) return;
      if (photo) setPhoto(false);
      else if (free) setFree(false);
      else close();
      return;
    }
    if (!free || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.add(e.code);
    if (!FLY.includes(e.code)) return;
    take(e);
    keys.add(e.code);
    move();
  }, capture);
  addEventListener('keyup', e => {
    if (keys.delete(e.code) && FLY.includes(e.code)) take(e);
  }, capture);
  addEventListener('blur', () => { keys.clear(); pointers.clear(); }, { signal: off.signal });

  /* ---- start and stop ---- */

  let timer = 0;

  function close() {
    if (closed) return;
    closed = true;
    current = null;
    off.abort();
    clearInterval(timer);
    clearTimeout(hintTimer);
    cancelAnimationFrame(raf);
    root.classList.remove('dev-photo', 'dev-free');
    panel.remove(); layer.remove(); hint.remove(); link.remove();
    dev().reset();
    wake();
    if (opener?.isConnected) opener.focus?.({ preventScroll: true });
    onClose?.();
  }

  // the panel stays hidden until its styles are there
  const link = h('link', { rel: 'stylesheet', href: new URL('./dev.css?v=792d09c737', import.meta.url).href });
  const show = () => {
    if (closed) return;
    panel.hidden = false;
    sync();
    tick();
    title.focus({ preventScroll: true });
    timer = setInterval(() => {
      tick();
      if (dev().auto) sync();
    }, 100);
  };
  link.addEventListener('load', show);
  link.addEventListener('error', show);
  document.head.append(link);
  document.body.append(layer, panel, hint);

  current = { close };
  return current;
}
