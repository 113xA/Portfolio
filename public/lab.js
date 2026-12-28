// The quantum computer on the page: touch it and it opens on its chip. Its renderer is made when it comes near and thrown away with the chapter.
import { UI } from './content.js?v=792d09c737';
import * as sound from './sound.js?v=792d09c737';
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(Boolean)); return e; };
let room = null, users = 0, line = Promise.resolve();
const open = () => room ??= import('./labview.js?v=792d09c737').then(L => ({ L, D: L.darkroom(document.createElement('canvas')) }));

export function lab({ t }) {
  const T = UI.lab, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, canvas = el('canvas'), touch = el('button', 'touch', el('i')), stage = el('div', 'stage', canvas, touch), says = el('p', 'says'), bench = el('div', 'bench', stage, says), pen = canvas.getContext('2d'); touch.type = 'button'; touch.setAttribute('aria-label', t(T.button)); canvas.setAttribute('aria-hidden', 'true'); says.setAttribute('role', 'status'); users++;
  const api = { sound, say: key => { says.textContent = t(T[key]); } }; api.say('start');
  let S = null, k = 0, on = false, raf = 0, last = 0, near = false, seen = false, dead = false, loading = false; const lean = [0, 0], want = [0, 0], night = () => document.documentElement.classList.contains('night');
  function wake() { if (!raf && S && near && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function draw() { room.then(({ D }) => { if (dead || !S) return; const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, document.documentElement.dataset.less ? 1.25 : 2), W = w * d | 0, H = h * d | 0; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } D.draw(S, w, h, d, k, lean, night()); pen.clearRect(0, 0, W, H); pen.drawImage(D.G.domElement, 0, 0); if (!seen) { seen = true; bench.classList.add('live'); } }); }
  function frame(now) { raf = 0; if (dead || !S) return; const dt = Math.min(.05, (now - last) / 1000), A = S.alive; last = now; let go = false;
    if (on && k < A.length) { k = Math.min(A.length, k + dt); go = true; } else if (!on && k > 0) { k = Math.max(0, k - dt * A.length / (A.back || 1)); go = true; }
    const e = 1 - Math.exp(-dt * 5); for (const i of [0, 1]) { if (Math.abs(want[i] - lean[i]) > .002) go = true; lean[i] += (want[i] - lean[i]) * e; }
    A.pose(k, on, api); draw(); if (go) raf = requestAnimationFrame(frame); }
  touch.onclick = () => { if (!S) return; const A = S.alive; on = !on; touch.setAttribute('aria-pressed', on); bench.classList.add('used'); if (calm) { k = on ? A.length : 0; A.pose(k, on, api); draw(); return; } wake(); };
  async function load() { if (S || loading || dead) return; loading = true; line = line.then(async () => { if (dead) return; const { L, D } = await open(), mod = await import('./cryo.js?v=792d09c737'), data = await L.measured('cryo', mod.zones.length); if (dead) return; const s = await D.assemble(mod, data); if (dead) { s.free(); return; } s.alive.pose(0, false, api); D.aim(s, 0, lean); await D.G.compileAsync(s.scene, s.cam); if (dead) { s.free(); return; } S = s; D.G.domElement.addEventListener('webglcontextlost', () => bench.classList.add('flat'), { once: true }); draw(); }).catch(e => { bench.classList.add('flat'); console.warn('no picture of the quantum computer', e); }); await line; loading = false; wake(); }
  if (!calm) { stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = stage.getBoundingClientRect(); want[0] = (e.clientX - r.left) / r.width * 2 - 1; want[1] = (e.clientY - r.top) / r.height * 2 - 1; wake(); }); stage.addEventListener('pointerleave', () => { want[0] = want[1] = 0; wake(); }); }
  const sees = new IntersectionObserver(l => { near = l.at(-1).isIntersecting; if (near) { load(); wake(); } }, { rootMargin: '60% 0px' }), sizes = new ResizeObserver(() => { if (S) draw(); }), theme = new MutationObserver(() => { if (S) draw(); }); sees.observe(stage); sizes.observe(stage); theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return { bench, get state() { return { k, on, ready: !!S }; }, end() { dead = true; cancelAnimationFrame(raf); sees.disconnect(); sizes.disconnect(); theme.disconnect(); S?.free(); S = null; if (!--users && room) { const r = room; room = null; r.then(({ D }) => D.free(), () => { }); } } };
}
