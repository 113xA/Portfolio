// Runs inside the page on the test phones, before everything else, and sends what happens to serve.mjs. Written for old browsers on purpose.
(function () {
  var q = [], t0 = Date.now(), n = 0, frames = 0, worst = 0, last = 0, lost = 0, step = 'load', boots = 0;
  try { boots = +(sessionStorage.getItem('boots') || 0) + 1; sessionStorage.setItem('boots', boots); } catch (e) {}
  function say(k, v) { q.push([((Date.now() - t0) / 1000).toFixed(1), k, v]); }
  function send() { if (!q.length) return; var x = new XMLHttpRequest(), b = q; q = []; x.open('POST', '/__report'); x.send(JSON.stringify(b)); }
  window.addEventListener('error', function (e) { say('error', (e.message || (e.target && (e.target.src || e.target.href)) || '') + ' ' + (e.filename || '') + ':' + (e.lineno || '')); }, true);
  window.addEventListener('unhandledrejection', function (e) { say('rejected', String(e.reason && (e.reason.stack || e.reason)).slice(0, 600)); });
  ['error', 'warn'].forEach(function (k) { var o = console[k]; console[k] = function () { say('console.' + k, Array.prototype.map.call(arguments, function (a) { return String(a && a.stack || a); }).join(' ').slice(0, 900)); return o.apply(console, arguments); }; });
  document.addEventListener('webglcontextlost', function () { lost++; say('context lost', ''); }, true);
  // every wait that could last for ever: said when it begins and when it ends
  function watch(name, p) { var at = Date.now(); say('wait', name); p.then(function () { say('done', name + ' ' + (Date.now() - at) + ' ms'); }, function (e) { say('failed', name + ' ' + e); }); return p; }
  if (window.fetch) { var F = window.fetch; window.fetch = function (u) { return watch('fetch ' + u, F.apply(this, arguments)); }; }
  if (window.Response) ['blob', 'arrayBuffer'].forEach(function (k) { [Response, Blob].forEach(function (C) { var o = C.prototype[k]; if (o) C.prototype[k] = function () { return watch(C.name + '.' + k, o.apply(this, arguments)); }; }); });
  if (window.createImageBitmap) { var I = window.createImageBitmap, bm = 0; window.createImageBitmap = function () { return watch('bitmap ' + ++bm, I.apply(this, arguments)); }; }
  window.addEventListener('load', function () { say('window load', ''); }); document.addEventListener('DOMContentLoaded', function () { say('dom ready', ''); if (document.fonts) watch('fonts.ready', document.fonts.ready); });
  var low = 0; setInterval(function () { if (window.scrollY < low) { low = window.scrollY; say('scroll position below zero', low); } }, 10);
  function can(f) { try { return !!f(); } catch (e) { return false; } }
  var c = document.createElement('canvas'), g = null; try { g = c.getContext('webgl2'); } catch (e) {}
  var d = g && g.getExtension('WEBGL_debug_renderer_info');
  say('boot', {boots: boots, ua: navigator.userAgent, size: innerWidth + 'x' + innerHeight + '@' + devicePixelRatio, webgl2: !!g, card: d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : '', ext: g ? g.getSupportedExtensions().filter(function (x) { return /color_buffer|float|timer|parallel/.test(x); }).join(' ') : '',
    importmap: can(function () { return HTMLScriptElement.supports('importmap'); }), gunzip: typeof DecompressionStream, bitmap: typeof createImageBitmap, memory: navigator.deviceMemory, cores: navigator.hardwareConcurrency});
  if (g) { var l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); }
  (function tick(t) { if (last) { frames++; worst = Math.max(worst, t - last); } last = t; requestAnimationFrame(tick); })(0);
  function state() {
    var L = document.getElementById('load'), p = L && L.querySelector('p span:last-child'), v = window.__device, s = v && v.stats ? v.stats() : null, still = document.getElementById('still');
    say('state', {step: step, pct: p && p.textContent, load: L && (L.className || 'showing'), root: document.documentElement.className, still: !!(still && !still.hidden), text: (document.getElementById('path') || {textContent: ''}).textContent.length, device: !!v, fps: Math.round(frames / 2), worst: Math.round(worst), lost: lost, s: s && {l: s.level, k: +(s.scale || 0).toFixed(2), calls: s.calls, tris: s.tris, lite: s.lite}});
    frames = worst = 0; if (window.performance && performance.getEntriesByType && step === 'load') { var r = performance.getEntriesByType('resource'); say('files', r.length + ' last: ' + r.slice(-3).map(function (x) { return x.name.split('/').pop().split('?')[0] + ' ' + Math.round(x.duration); }).join(', ')); }
  }
  setInterval(function () { state(); send(); }, 2000); send();
  // a visit: wait for the device, scroll through all its parts, open two chapters, come back
  var plan = [[8, 'scroll', function () { var y = 0, i = setInterval(function () { window.scrollTo(0, y += innerHeight / 12); if (y > innerHeight * 8) clearInterval(i); }, 120); }], [16, 'studies', go('studies')], [14, 'axiom', go('axiom')], [12, 'home', function () { var b = document.getElementById('name'); if (b) b.click(); }], [8, 'end', function () { say('finished', ''); }]];
  function go(k) { return function () { var a = document.querySelector('a[href$="/' + k + '"],a[href="' + k + '"]'); if (a) a.click(); else say('no link', k); }; }
  var from = setInterval(function () { var L = document.getElementById('load'); if (!(window.__device && L && /done/.test(L.className)) && Date.now() - t0 < 60000) return; clearInterval(from); say(window.__device ? 'ready' : 'no device after 60 s', ''); (function next() { var x = plan.shift(); if (!x) return; setTimeout(function () { step = x[1]; x[2](); next(); }, x[0] * 1000); })(); }, 200);
})();
