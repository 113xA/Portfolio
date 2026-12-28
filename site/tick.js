// Runs beside the page (a worker) and says when the screen shows its next picture. See clock.js
const tick = t => { postMessage(t + performance.timeOrigin); requestAnimationFrame(tick); };
if (self.requestAnimationFrame) requestAnimationFrame(tick);
