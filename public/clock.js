// When the next picture is drawn. Chrome on Android calls a page only 60 times a second, also on a 120 Hz screen (kThrottleMainFrameTo60Hz in Chromium's cc/base/features.cc).
// A worker is called for every picture of the screen, and a canvas that was handed over (transferControlToOffscreen) reaches the screen without waiting for the page. So there the worker keeps the time.
export const canRace = canvas => /Android/.test(navigator.userAgent) && /Chrome\//.test(navigator.userAgent) && typeof Worker === 'function' && typeof canvas.transferControlToOffscreen === 'function' && 'requestAnimationFrame' in window;
/** run(time) is called for each picture. race: with the worker. The answer of run is not used. */
export function createClock(gl, run, race) {
  const c = {passed: 1, every: 1, get rate() { return steps.length ? Math.round(1000 / [...steps].sort((a, b) => a - b)[steps.length >> 1]) : 0; }, stop() { over = true; worker?.terminate(); }};      // passed: how many pictures the screen has shown since the last call. every: 2 draws only every second one
  let over = false, last = 0, seen = 0, drawnAt = 0, worker = null; const fences = [], steps = [];
  const busy = () => { while (fences.length && (gl.isContextLost() || gl.getSyncParameter(fences[0], gl.SYNC_STATUS) === gl.SIGNALED)) gl.deleteSync(fences.shift()); return fences.length > 1; };      // the graphics chip is still at work on two pictures: a third one would only wait in line, and the hand would feel it. After a rest Chrome reports a finished picture up to a tenth of a second late, so the wait has an end: two pictures of a 60 Hz screen
  const turn = t => {
    if (over || t - last < 3) return;      // the same picture of the screen, told by the page and by the worker
    steps.push(t - last); if (steps.length > 40) steps.shift(); last = t; seen++; if (race && busy() && t - drawnAt < (fences.length > 3 ? 70 : 34) || seen < c.every) return;
    c.passed = seen; seen = 0; drawnAt = t; run(t);
  };
  const page = t => { if (over) return; requestAnimationFrame(page); turn(t); }; requestAnimationFrame(page);      // goes on beside the worker: nothing stands still if the worker does
  if (race) try { worker = new Worker(new URL('./tick.js?v=8b2dbaf902', import.meta.url)); worker.onmessage = e => { const t = e.data - performance.timeOrigin; if (performance.now() - t < 25) turn(t); }; worker.onerror = () => {}; } catch {}
  c.drawn = () => { if (race) { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (f) fences.push(f); gl.flush(); } };
  return c;
}
