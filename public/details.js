// What makes the device look used: cables with their plugs, a panel of sockets, small lamps that blink, labels, screws and tape.
// Axes of a part: x is up, y to the side (-1 is the side the camera sees), z to the front.
import * as THREE from 'three';
import {make, patch, SOFT} from './materials.js?v=47';
const {PI, sin, cos, min, max, abs, hypot} = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => min(b, max(a, x));

// lamps: part, x, y, z, colour, rhythm. A rhythm is [seconds, [on, off, on, off ...] as shares of it]
const G = [.10, 1, .30], A = [1, .42, .06], C = [.25, .72, 1], Rr = [1, .06, .03], W = [1, .86, .66];
const BLINK = {slow: [2.6, [0, .5]], beat: [1.9, [0, .07, .14, .21]], data: [1.3, [0, .06, .11, .15, .32, .40, .44, .47, .71, .80]], busy: [.92, [0, .10, .22, .30, .58, .63]], rare: [4.7, [0, .04]], on: [9, [0, 1]]};
const LAMPS = [
  ['front', -.86, .24, .121, G, 'on'], ['front', -.86, .16, .121, A, 'data'], ['front', -.86, .08, .121, A, 'beat'], ['front', -.86, .00, .121, C, 'slow'],
  ['code', .60, -.905, .034, G, 'on'], ['code', .53, -.905, .034, G, 'data'], ['code', .46, -.905, .034, A, 'busy'], ['code', .39, -.905, .034, C, 'data'], ['code', -.62, .885, .034, Rr, 'rare'], ['code', -.55, .885, .034, G, 'busy'],
  ['study', .30, -.93, .092, A, 'beat'], ['study', .22, -.93, .092, W, 'slow'],
  ['axiom', -.40, -.90, .02, Rr, 'beat'], ['axiom', -.32, -.90, .02, Rr, 'data'],
  ['fest', .86, .40, .012, G, 'on'], ['fest', .86, .32, .012, C, 'data'], ['fest', .86, .24, .012, A, 'busy'],
  ['past', .885, .34, .10, G, 'slow'], ['past', .885, .26, .10, A, 'data'],
  ['shell', .335, -1.023, -.36, G, 'on'], ['shell', .335, -1.023, -.44, A, 'data'], ['shell', .335, -1.023, -.52, A, 'busy'], ['shell', .335, -1.023, -.60, C, 'beat'], ['shell', .335, -1.023, -.68, Rr, 'rare'],
];
const OUT = {front: [0, 0, 1], code: [0, 0, 1], study: [0, 0, 1], axiom: [0, 0, 1], fest: [0, 0, 1], past: [0, 0, 1], shell: [0, -1, 0]};

// how a flat thing lies on a side of the device: the direction it is read in, its top, and the way it looks
const SIDE = {side: [V(0, 0, -1), V(1, 0, 0), V(0, -1, 0)], far: [V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)], face: [V(0, -1, 0), V(1, 0, 0), V(0, 0, 1)], top: [V(0, -1, 0), V(0, 0, -1), V(1, 0, 0)], back: [V(0, 1, 0), V(1, 0, 0), V(0, 0, -1)]};
const lay = (o, how, x, y, z, turn = 0) => { o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(...SIDE[how])); if (turn) o.rotateZ(turn); o.position.set(x, y, z); return o; };

function labels() {      // everything printed, on one sheet of 2048 by 1024. Each entry: place on the sheet and size in units of the device
  const c = document.createElement('canvas'), x = c.getContext('2d'), at = {}; c.width = 2048; c.height = 1024; const mono = (s, w = 500) => { x.font = `${w} ${s}px "IBM Plex Mono", Consolas, monospace`; }, sans = (s, w = 600) => { x.font = `${w} ${s}px "IBM Plex Sans", sans-serif`; };
  const put = (n, X, Y, w, h, unit, f) => { at[n] = [X, Y, w, h, unit]; x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X, Y); f(w, h); x.restore(); }, card = (w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, r); x.fill(); };
  put('plate', 0, 0, 560, 360, .46, (w, h) => { card(w, h, 16, '#dfe1e0'); x.fillStyle = '#15181a'; sans(74, 700); x.fillText('113xA', 30, 84); mono(25); ['MODEL   VERRAL.NET', 'UNITS   05', 'MADE IN LIÈGE, BELGIUM', 'DO NOT OPEN. SCROLL.'].forEach((s, i) => x.fillText(s, 32, 138 + i * 36)); let X = 32, k = 7; while (X < w - 36) { k = (k * 73 + 41) % 101; const b = 2 + k % 6; x.fillRect(X, 278, b, 54); X += b + 3 + k % 5; } x.strokeStyle = '#15181a'; x.lineWidth = 4; x.strokeRect(404, 24, 128, 66); mono(34, 600); x.fillText('REV 3', 416, 69); });
  put('loud', 580, 0, 330, 300, .27, (w, h) => { card(w, h, 14, '#f0a41c'); x.fillStyle = '#14110a'; x.beginPath(); x.moveTo(w / 2, 26); x.lineTo(w / 2 + 92, 184); x.lineTo(w / 2 - 92, 184); x.closePath(); x.fill(); x.fillStyle = '#f0a41c'; x.fillRect(w / 2 - 9, 78, 18, 58); x.fillRect(w / 2 - 9, 148, 18, 18); x.fillStyle = '#14110a'; sans(66, 700); x.textAlign = 'center'; x.fillText('LOUD', w / 2, 256); });
  put('tape', 930, 0, 470, 110, .40, (w, h) => { card(w, h, 4, '#1b3f7a'); x.fillStyle = '#e9eef5'; mono(66, 600); x.letterSpacing = '10px'; x.fillText('PROTO 03', 34, 77); });
  put('scale', 930, 130, 640, 70, .64, (w, h) => { x.fillStyle = '#d5d9db'; for (let i = 0; i <= 25; i++) x.fillRect(4 + i * 25, 0, 3, i % 10 ? i % 2 ? 14 : 22 : 34); mono(26); for (let i = 0; i < 3; i++) x.fillText(String(i * 5), 10 + i * 250, 62); /* half centimetres */ });
  put('ports', 0, 380, 620, 90, .62, (w, h) => { x.fillStyle = '#dfe3e5'; mono(34, 600); x.fillText('IN', 82, 40); x.fillText('OUT', 262, 40); x.fillText('SYNC', 452, 40); x.fillRect(6, 62, w - 12, 3); });
  put('lamps', 0, 490, 620, 60, .44, (w, h) => { x.fillStyle = '#dfe3e5'; mono(34, 600); ['OK', 'RX', 'TX', 'CLK', 'ERR'].forEach((s, i) => { x.textAlign = 'center'; x.fillText(s, 70 + i * 113, 42); }); });
  put('dark', 640, 380, 700, 60, .56, (w, h) => { x.fillStyle = '#15181a'; mono(38, 600); x.fillText('PULL HERE    1 + 5 PARTS', 6, 44); });
  for (let i = 0; i < 5; i++) put('n' + (i + 1), i * 200, 580, 180, 100, .15, (w, h) => { card(w, h, 12, ['#e8ebec', '#e8ebec', '#d8261a', '#f0a41c', '#e8ebec'][i]); x.fillStyle = i === 2 ? '#fff' : '#14181a'; mono(78, 600); x.textAlign = 'center'; x.fillText('0' + (i + 1), w / 2, 77); });
  put('arrow', 1040, 580, 220, 100, .20, (w, h) => { x.fillStyle = '#f0a41c'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(12 + i * 50, 10); x.lineTo(42 + i * 50, 10); x.lineTo(62 + i * 50, 50); x.lineTo(42 + i * 50, 90); x.lineTo(12 + i * 50, 90); x.lineTo(32 + i * 50, 50); x.fill(); } });
  put('check', 1280, 580, 200, 200, .17, (w, h) => { x.fillStyle = '#e8ebec'; x.beginPath(); x.arc(100, 100, 96, 0, 2 * PI); x.fill(); x.strokeStyle = '#1d7a3a'; x.lineWidth = 16; x.beginPath(); x.moveTo(56, 104); x.lineTo(90, 138); x.lineTo(146, 66); x.stroke(); });
  put('glue', 1600, 0, 330, 300, .27, (w, h) => {      // what a sticker leaves behind where it has come off: a dull film with dirt in it
    let k = 5; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647, g = (x.translate(w, h), x.rotate(PI), x.createLinearGradient(w * .79, h * .79, w * .98, h * .98)); g.addColorStop(0, '#0008'); g.addColorStop(.16, '#1a191642'); g.addColorStop(.3, '#c9c4b850'); g.addColorStop(1, '#c9c4b83c'); x.fillStyle = g; x.beginPath(); x.moveTo(w - 4, h * .62); x.lineTo(w - 4, h - 16); x.quadraticCurveTo(w - 4, h - 4, w - 16, h - 4); x.lineTo(w * .66, h - 4); x.closePath(); x.fill(); x.save(); x.clip();
    for (let i = 0; i < 420; i++) { x.fillStyle = rnd() < .55 ? '#2a282466' : '#e9e6de77'; const a = rnd() * w, b = rnd() * h, e = .6 + rnd() * rnd() * 5; x.beginPath(); x.ellipse(a, b, e * 1.8, e, rnd() * 3, 0, 2 * PI); x.fill(); } x.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return {t, at};
}

export function createDetails({DEV, scene, node, shade, gone, mats, floorZ, calm}) {
  const one = {value: .85}, metal = (n, part) => { const m = make(n, 'PLAIN', {shade: part && part !== 'shell' && part !== 'front' ? shade[part] : one, night: 0, gone: gone[part]}); mats.push(m); return m; }, M = {}, mat = (n, part) => M[n + part] ??= metal(n, part);
  const heap = {}, spot = new THREE.Object3D(), add = (part, g, m, how, x, y, z, turn) => { spot.rotation.set(0, 0, 0); lay(spot, how, x, y, z, turn).updateMatrix(); (heap[part + ' ' + m] ??= []).push((g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(spot.matrix)); };
  const settle = () => { for (const k in heap) { const [part, m] = k.split(' '), list = heap[k], g = new THREE.BufferGeometry(); for (const n of ['position', 'normal']) { const all = new Float32Array(list.reduce((s, o) => s + o.attributes[n].array.length, 0)); let i = 0; for (const o of list) { all.set(o.attributes[n].array, i); i += o.attributes[n].array.length; } g.setAttribute(n, new THREE.BufferAttribute(all, 3)); } node[part].add(new THREE.Mesh(g, mat(m, part))); } };      // one mesh for all pieces of a part that share a material
  const lathe = (p, n = 32) => new THREE.LatheGeometry(p.map(([r, h]) => new THREE.Vector2(r, h)), n).rotateX(PI / 2), slab = (w, h, r, d, b = .006) => { const s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new THREE.ExtrudeGeometry(s, {depth: d, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6}); };

  // ---- printed labels
  const sheet = labels(), paper = {}, label = (part, name, how, x, y, z, turn, size = 1, rough = .55) => {
    const [X, Y, w, h, unit] = sheet.at[name], g = new THREE.PlaneGeometry(unit * size, unit * size * h / w), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (X + uv.getX(i) * w) / 2048, 1 - (Y + (1 - uv.getY(i)) * h) / 1024);
    const m = paper[part + rough] ??= (() => { const m = patch(new THREE.MeshStandardMaterial({map: sheet.t, roughness: rough, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), {defs: {PAPER: 1, WEAR: '0.90'}, shade: part === 'shell' || part === 'front' ? one : shade[part], gone: gone[part]}); mats.push(m); return m; })();
    const o = new THREE.Mesh(g, m); o.userData.clear = 1; o.renderOrder = 1; node[part].add(lay(o, how, x, y, z, turn)); };
  // a sticker that has come loose at one corner and curls up; its white back shows
  const peeled = (part, name, how, x, y, z, turn, size, rough) => {
    const [X, Y, w, h, unit] = sheet.at[name], W = unit * size, H = W * h / w, g = new THREE.PlaneGeometry(W, H, 36, 36), p = g.attributes.position, uv = g.attributes.uv, R = .046, a = 2.42, dx = Math.cos(a), dy = Math.sin(a), from = (H * dy - W * dx) / 2 * .66;
    for (let i = 0; i < p.count; i++) { uv.setXY(i, (X + uv.getX(i) * w) / 2048, 1 - (Y + (1 - uv.getY(i)) * h) / 1024); const s = p.getX(i) * dx + p.getY(i) * dy - from; if (s > 0) { const t = Math.min(s / R, 2.05), out = R * Math.sin(t) + (s - t * R) * Math.cos(t), up = R * (1 - Math.cos(t)) + (s - t * R) * Math.sin(t); p.setXYZ(i, p.getX(i) + (out - s) * dx, p.getY(i) + (out - s) * dy, up); } }
    const tone = new Float32Array(p.count * 3).fill(1), under = new THREE.PlaneGeometry(W, H, 30, 30), q = under.attributes.position, ink = new Float32Array(q.count * 4); for (let i = 0; i < p.count; i++) { const k = Math.min(1, p.getZ(i) / .085); tone.fill(.42 + .58 * k * k, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(tone, 3));      // darker in the fold
    for (let i = 0; i < q.count; i++) { const s = q.getX(i) * dx + q.getY(i) * dy - from; ink[i * 4 + 3] = s < -.02 ? 0 : .72 * Math.min(1, (s + .02) / .02) * Math.exp(-Math.max(0, s) / .055); } under.setAttribute('color', new THREE.BufferAttribute(ink, 4)); { const o = new THREE.Mesh(under, new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})); o.renderOrder = 1; node[part].add(lay(o, how, x, y + .0006, z, turn)); }      // the shadow of the curl
    g.computeVertexNormals(); const face = new THREE.MeshStandardMaterial({map: sheet.t, roughness: rough, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3}), back = new THREE.MeshStandardMaterial({roughness: .82, side: THREE.BackSide, vertexColors: true}); back.color.setRGB(.66, .64, .59);
    for (const m of [face, back]) { mats.push(patch(m, {defs: {PAPER: 1, WEAR: '0.90'}, shade: one, gone: gone[part]})); const o = new THREE.Mesh(g, m); o.renderOrder = 1; node[part].add(lay(o, how, x, y, z, turn)); } };
  document.fonts?.ready.then(() => { const n = labels(); sheet.t.image = n.t.image; sheet.t.needsUpdate = true; api.fresh = true; });

  // ---- the panel of sockets on the side of the shell
  const S = -1.016; add('shell', slab(.66, .50, .03, .010), 'dark', 'side', .10, S, -.53);
  const socket = [[.062, 0], [.062, .012], [.050, .016], [.046, .014], [.044, -.03], [0, -.03]], nut = lathe([[.074, 0], [.074, .008], [.066, .013], [.060, .013]], 6);
  for (const [z, x] of [[-.32, .06], [-.50, .06]]) { add('shell', nut, 'steel', 'side', x, S - .015, z, .3); add('shell', lathe(socket), 'chip', 'side', x, S - .017, z); }
  add('shell', slab(.115, .05, .020, .012, .004), 'steel', 'side', .06, S - .014, -.69); add('shell', slab(.095, .03, .012, .004, .002), 'chip', 'side', .06, S - .028, -.69);
  const head = lathe([[.021, 0], [.021, .006], [.016, .010], [.010, .010], [.009, .004], [0, .004]], 6), headR = lathe([[.024, 0], [.024, .005], [.019, .010], [.011, .010], [.010, .003], [0, .003]], 24);
  for (const z of [-.235, -.825]) for (const x of [-.115, .315]) add('shell', headR, 'steel', 'side', x, S - .016, z);
  for (const [z, x] of [[-.09, .5], [-.09, 0], [-.09, -.5], [-1.80, .5], [-1.80, -.5]]) for (const how of ['side', 'far']) add('shell', headR, 'steel', how, x, how === 'side' ? S : -S, z);
  label('shell', 'ports', 'side', .185, S - .0175, -.53, 0, .98); label('shell', 'lamps', 'side', .275, S - .0175, -.52, 0, .90);
  label('shell', 'plate', 'side', .62, S - .002, -.44, .0, .82, .5); label('shell', 'glue', 'side', -.42, S - .0015, -.36, .06, .95, .7); peeled('shell', 'loud', 'side', -.42, S - .0025, -.36, .06, .95, .4); label('shell', 'tape', 'side', -.40, S - .002, -.78, -.035, .92, .3); label('shell', 'scale', 'side', -.66, S - .002, -.72, 0, 1.4);
  label('shell', 'check', 'far', .55, -S + .002, -.36, .2); label('shell', 'plate', 'far', -.45, -S + .002, -.55, 0, .9, .5); label('shell', 'arrow', 'far', .10, -S + .002, -.30, PI, 1.3);

  // ---- small things on the parts
  label('front', 'arrow', 'face', -.86, -.24, .1215, PI, .62);
  ['code', 'study', 'axiom', 'fest', 'past'].forEach((p, i) => label(p, 'n' + (i + 1), 'face', p === 'study' ? -.84 : -.86, .30, {code: .026, study: .088, axiom: .004, fest: .004, past: .092}[p], 0, .8));
  label('axiom', 'loud', 'face', .82, -.44, .004, 0, .52); label('fest', 'check', 'face', -.86, .54, .004, .3, .72);

  // ---- lamps
  const box = lathe([[.017, 0], [.017, .007], [.013, .010], [0, .010]], 16), lampU = [], groups = {}; for (const l of LAMPS) (groups[l[0]] ??= []).push(l);
  const inside = {value: 0}, always = {value: 1}, lampM = (k, o) => new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: {k: {value: k}, o},
    vertexShader: 'attribute vec3 at, col, face; varying vec2 q; varying vec3 c; varying float f; uniform float k[8], o; attribute float id; void main(){ q = position.xy; float b = k[int(id)]; vec3 n = normalize(normalMatrix*face); vec4 p = modelViewMatrix*vec4(at,1.); f = clamp(dot(n,normalize(-p.xyz))*2.2+.1,0.,1.); c = col*b*o; p.xyz += normalize(-p.xyz)*.03; p.xy += position.xy*.13; gl_Position = projectionMatrix*p; p.xyz += normalize(-p.xyz)*.10; vec4 e = projectionMatrix*p; gl_Position.z = e.z/e.w*gl_Position.w; }',      // the glow is tested a little nearer than it is, so that the edge of its own plate does not cut a wedge out of it
    fragmentShader: `varying vec2 q; varying vec3 c; varying float f; void main(){ float r = length(q)*.13; float core = smoothstep(.0125,.0085,r), halo = exp(-r*r*1700.)*.42+exp(-r*42.)*.15*smoothstep(1.,.5,length(q)); gl_FragColor = vec4((mix(c,vec3(dot(c,vec3(.33))),.35)*core*7.+c*halo*1.9)*f, 0.); ${SOFT} }`});
  for (const part in groups) {
    const list = groups[part], g = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(2, 2), k = new Float32Array(8), attr = (n, f, s) => g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(f)), s)); g.setIndex(quad.index); g.setAttribute('position', quad.attributes.position);
    attr('at', l => [l[1] + OUT[part][0] * .012, l[2] + OUT[part][1] * .012, l[3] + OUT[part][2] * .012], 3); attr('col', l => l[4], 3); attr('face', () => OUT[part], 3); attr('id', (l, i) => [i], 1); g.instanceCount = list.length;
    const o = new THREE.Mesh(g, lampM(k, part === 'front' || part === 'shell' ? always : inside)); o.frustumCulled = false; o.renderOrder = 2; o.userData.clear = 1; node[part].add(o); for (const l of list) add(part, box, 'ceram', part === 'shell' ? 'side' : 'face', l[1], l[2], l[3]);
    list.forEach((l, i) => { const [T, on] = BLINK[l[5]]; k[i] = 1; lampU.push({k, i, out: part === 'front' || part === 'shell', T, on, shift: (lampU.length * .377) % 1}); });
  }

  // ---- the cables that leave the device, lie on the floor and go out of the picture
  const fade = {value: 0}, N = 200, SEG = 10, ropes = [], tube = (r, m) => { const g = new THREE.BufferGeometry(), n = (N + 1) * (SEG + 1), uv = new Float32Array(n * 2), ix = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= SEG; j++) { uv.set([j / SEG, i / N], (i * (SEG + 1) + j) * 2); if (i < N && j < SEG) { const a = i * (SEG + 1) + j, b = a + SEG + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } } for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aBake', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); const o = new THREE.Mesh(g, m); o.frustumCulled = false; scene.add(o); return o; };
  const plug = (how, x, y, z, r, m, ring) => { add('shell', lathe([[r * 1.25, 0], [r * 1.25, .05], [r * 1.12, .06], [r * 1.12, .13], [r * .95, .15], [r * .62, .22], [r * .55, .30], [0, .30]], 24), m, how, x, y, z); add('shell', lathe([[r * 1.27, 0], [r * 1.30, .010], [r * 1.30, .026], [r * 1.27, .036]], 24), ring, how, x, y + (how === 'side' ? -.066 : 0), z - (how === 'back' ? .066 : 0)); };
  plug('side', .06, S - .012, -.32, .048, 'chip', 'redm'); plug('side', .06, S - .012, -.50, .048, 'chip', 'gold'); plug('back', -.62, .30, -1.95, .070, 'chip', 'steel');
  const ROPE = [      // where it leaves the device, which way, thickness, material, and where it lies on the floor further on
    {p: V(.06, S - .30, -.32), n: V(0, -1, 0), r: .024, m: 'cabr', way: [[3.1, -2.0], [5.4, -1.75], [8.6, -2.9], [16, -2.2]]},
    {p: V(.06, S - .30, -.50), n: V(0, -1, 0), r: .024, m: 'cabk', way: [[2.9, -2.35], [5.8, -2.5], [9.0, -2.2], [16, -3.3]]},
    {p: V(-.62, .30, -2.24), n: V(0, 0, -1), r: .046, m: 'braid', way: [[4.9, .12], [6.6, -.95], [9.4, -1.9], [16, -1.5]]},
  ].map(c => ({...c, o: tube(c.r, (() => { const m = make(c.m, 'PLAIN', {shade: one, night: 0, gone: fade}); mats.push(m); return m; })())}));
  settle();
  const a = V(0, 0, 0), d = V(0, 0, 0), t = V(0, 0, 0), n = V(0, 0, 0), b = V(0, 0, 0), p = V(0, 0, 0); let was = '', seen = 0;
  function lead(shift, away) {      // shift: how far the shell has moved back along the floor since it was closed
    const e = node.shell.matrixWorld.elements, key = [...e.slice(0, 15)].map(v => v.toFixed(3)).join() + away.toFixed(3); if (key === was) return; was = key; fade.value = clamp(away * 1.3);
    const lying = []; for (const c of [...ROPE].reverse()) { c.o.visible = away < .98; if (!c.o.visible) continue; const z = floorZ + c.r, mid = [];      // the thick one first, straight on the floor; the others go over what already lies there
      a.copy(c.p).applyMatrix4(node.shell.matrixWorld); d.copy(c.n).transformDirection(node.shell.matrixWorld); const flat = hypot(d.x, d.y) || 1, drop = max(.25, a.z - z), pts = [a.clone(), a.clone().addScaledVector(d, .28), V(a.x + d.x * .50, a.y + d.y * .50, max(z, a.z - drop * .40)), V(a.x + d.x / flat * .66 + .10, a.y + d.y / flat * .66, z + min(.12, drop * .12)), V(a.x + d.x / flat * .92 + .55, a.y + d.y / flat * .92, z)];
      const land = pts[4].x + 1.2; for (const [x, y] of c.way) if (x + shift > land) pts.push(V(x + shift, y, z));      /* never back towards the device: that ties a knot */ const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = c.o.geometry.attributes.position, Q = c.o.geometry.attributes.normal;
      curve.arcLengthDivisions = 140; for (let i = 0; i <= N; i++) { curve.getPointAt((i / N) ** 1.35, p); if (p.z < z) p.z = z; mid.push(p.clone()); }
      for (let k = 0; k < 10; k++) for (let i = 1; i < N; i++) { const q = mid[i], e = mid[i - 1], f = mid[i + 1]; q.set((e.x + 2 * q.x + f.x) / 4, (e.y + 2 * q.y + f.y) / 4, max(z, (e.z + 2 * q.z + f.z) / 4)); }      // it lands in a soft bend, not in a corner
      for (const last of [0, 1]) { for (const [r, line] of lying) { const over = r + c.r, w = over * 5; for (const q of mid) { let best = 1e9, top = 0; for (let k = 1; k < line.length; k++) { const e = line[k - 1], f = line[k]; if (abs(f.x - q.x) > .6 || abs(f.y - q.y) > .6) continue; const ex = f.x - e.x, ey = f.y - e.y, h = clamp(((q.x - e.x) * ex + (q.y - e.y) * ey) / (ex * ex + ey * ey || 1)), D = hypot(q.x - e.x - ex * h, q.y - e.y - ey * h); if (D < best) { best = D; top = e.z + (f.z - e.z) * h; } } const lift = top + over - q.z; if (best < w && lift > 0) { const k = clamp((w - best) / (w - over)), far = clamp(2.4 - lift / over); q.z += lift * k * k * (3 - 2 * k) * far * far * (3 - 2 * far); } } }
      if (lying.length && !last) for (let k = 0; k < 5; k++) for (let i = 1; i < N; i++) mid[i].z = (mid[i - 1].z + 2 * mid[i].z + mid[i + 1].z) / 4; }      // softened, then put back where that let two of them sink into each other
      lying.push([c.r, mid]);
      for (let i = 0; i <= N; i++) { p.copy(mid[i]); t.copy(mid[min(N, i + 1)]).sub(mid[max(0, i - 1)]).normalize(); if (!i) { n.set(0, 0, 1); if (abs(t.z) > .9) n.set(0, 1, 0); } n.addScaledVector(t, -n.dot(t)).normalize(); b.copy(t).cross(n); for (let j = 0; j <= SEG; j++) { const w = j / SEG * 2 * PI, x = cos(w), y = sin(w), k = i * (SEG + 1) + j, nx = n.x * x + b.x * y, ny = n.y * x + b.y * y, nz = n.z * x + b.z * y; Q.setXYZ(k, nx, ny, nz); P.setXYZ(k, p.x + nx * c.r, p.y + ny * c.r, p.z + nz * c.r); } } P.needsUpdate = Q.needsUpdate = true;
    }
  }
  const api = {ropes: ROPE.map(c => c.o), lead, fresh: false,
    // the lamps at a moment, 30 times a second at most and only those that can be seen; answers whether the picture has to be drawn again
    blink(now, open, quiet) { inside.value = min(1, max(0, (open - .02) / .16)); let moved = api.fresh;      // inside the closed device the glow of the small lamps would reach through the shell
      api.fresh = false; if (calm || now - seen < (quiet ? 100 : 32)) return moved; seen = now; for (const l of lampU) { if (open <= .02 && !l.out) continue; const u = (now / 1000 / l.T + l.shift) % 1; let k = 0; while (k < l.on.length && u >= l.on[k]) k++; const to = k % 2 ? 1 : .05, v = l.k[l.i], w = to > v ? min(to, v + .34) : max(to, v - .13); if (w !== v) { l.k[l.i] = w; moved = true; } } return moved; }};
  return api;
}
