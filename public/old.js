// What older browsers lack: iPhones before iOS 16 and Chrome before 99 have no rounded rectangles on a canvas, iPhones before 15.4 no at()
const C = CanvasRenderingContext2D.prototype, at = {value(i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }, writable: true, configurable: true};
if (!C.roundRect) C.roundRect = function (x, y, w, h, r = 0) { r = Math.min(+(Array.isArray(r) ? r[0] : r) || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
for (const K of [Array, String, Object.getPrototypeOf(Int8Array)]) if (!K.prototype.at) Object.defineProperty(K.prototype, 'at', at);
