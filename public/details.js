// What makes the device look used: cables with their plugs, a panel of sockets, small lamps that blink, labels, screws and tape.
// Axes of a part: x is up, y to the side (-1 is the side the camera sees), z to the front.
import * as THREE from './lib/three.module.min.js';
import {make, patch, SOFT} from './materials.js?v=04cbe981c5';
import {createBack, backLamps, FACE, MAINS} from './back.js?v=04cbe981c5';
const {PI, sin, cos, min, max, abs, hypot} = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => min(b, max(a, x));

// lamps: part, x, y, z, colour, rhythm. A rhythm is [seconds, [on, off, on, off ...] as shares of it]
const G = [.10, 1, .30], A = [1, .42, .06], C = [.25, .72, 1], Rr = [1, .06, .03], W = [1, .86, .66];
const BLINK = {slow: [2.6, [0, .5]], beat: [1.9, [0, .07, .14, .21]], data: [1.3, [0, .06, .11, .15, .32, .40, .44, .47, .71, .80]], busy: [.92, [0, .10, .22, .30, .58, .63]], rare: [4.7, [0, .04]], on: [9, [0, 1]]};
const LAMPS = [
  ['front', -.86, .24, .121, G, 'on'], ['front', -.86, .16, .121, A, 'data'], ['front', -.86, .08, .121, A, 'beat'], ['front', -.86, .00, .121, C, 'slow'],
  ['code', .60, -.905, .034, G, 'on'], ['code', .53, -.905, .034, G, 'data'], ['code', .46, -.905, .034, A, 'busy'], ['code', .39, -.905, .034, C, 'data'], ['code', -.62, .885, .034, Rr, 'rare'], ['code', -.55, .885, .034, G, 'busy'],
  ['study', .50, -.84, .092, A, 'beat'], ['study', .42, -.84, .092, W, 'slow'],
  ['axiom', -.40, -.90, .02, Rr, 'beat'], ['axiom', -.32, -.90, .02, Rr, 'data'],
  ['fest', .86, .40, .012, G, 'on'], ['fest', .86, .32, .012, C, 'data'], ['fest', .86, .24, .012, A, 'busy'],
  ['past', .885, .34, .10, G, 'slow'], ['past', .885, .26, .10, A, 'data'],
  ['shell', .335, -1.023, -.36, G, 'on'], ['shell', .335, -1.023, -.44, A, 'data'], ['shell', .335, -1.023, -.52, A, 'busy'], ['shell', .335, -1.023, -.60, C, 'beat'], ['shell', .335, -1.023, -.68, Rr, 'rare'],
  ...backLamps(G, A),
];
const OUT = {front: [0, 0, 1], code: [0, 0, 1], study: [0, 0, 1], axiom: [0, 0, 1], fest: [0, 0, 1], past: [0, 0, 1], shell: [0, -1, 0], back: [0, 0, -1]};

// how a flat thing lies on a side of the device: the direction it is read in, its top, and the way it looks
const SIDE = {side: [V(0, 0, -1), V(1, 0, 0), V(0, -1, 0)], far: [V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)], face: [V(0, -1, 0), V(1, 0, 0), V(0, 0, 1)], top: [V(0, -1, 0), V(0, 0, -1), V(1, 0, 0)], back: [V(0, 1, 0), V(1, 0, 0), V(0, 0, -1)]};
const lay = (o, how, x, y, z, turn = 0) => { o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(...SIDE[how])); if (turn) o.rotateZ(turn); o.position.set(x, y, z); return o; };

function labels() {      // everything printed, on one sheet of 2048 by 1024. Each entry: place on the sheet and size in units of the device
  const c = document.createElement('canvas'), x = c.getContext('2d'), at = {}; c.width = 2048; c.height = 1024; const mono = (s, w = 500) => { x.font = `${w} ${s}px "IBM Plex Mono", Consolas, monospace`; }, sans = (s, w = 600) => { x.font = `${w} ${s}px "IBM Plex Sans", sans-serif`; };
  const put = (n, X, Y, w, h, unit, f) => { at[n] = [X, Y, w, h, unit]; x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X, Y); f(w, h); x.restore(); }, card = (w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, r); x.fill(); };
  put('plate', 0, 0, 560, 360, .46, (w, h) => { card(w, h, 16, '#dfe1e0'); x.fillStyle = '#15181a'; sans(74, 700); x.fillText('113xA', 30, 84); mono(25); ['MODEL   113XA.NET', 'UNITS   05', 'MADE IN LIÈGE, BELGIUM', 'DO NOT OPEN. SCROLL.'].forEach((s, i) => x.fillText(s, 32, 138 + i * 36)); let X = 32, k = 7; while (X < w - 36) { k = (k * 73 + 41) % 101; const b = 2 + k % 6; x.fillRect(X, 278, b, 54); X += b + 3 + k % 5; } x.strokeStyle = '#15181a'; x.lineWidth = 4; x.strokeRect(404, 24, 128, 66); mono(34, 600); x.fillText('REV 3', 416, 69); });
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

export async function createDetails({breath, DEV, scene, node, shade, mats, floorZ, calm, coarse}) {
  const one = {value: .85}, metal = (n, part) => { const m = make(n, 'PLAIN', {shade: part && part !== 'shell' && part !== 'front' ? shade[part] : one, night: 0}); mats.push(m); return m; }, M = {}, mat = (n, part) => M[n + part] ??= metal(n, part);
  const heap = {}, spot = new THREE.Object3D(), add = (part, g, m, how, x, y, z, turn) => { spot.rotation.set(0, 0, 0); lay(spot, how, x, y, z, turn).updateMatrix(); (heap[part + ' ' + m] ??= []).push((g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(spot.matrix)); };
  const settle = to => { for (const k in heap) { const [part, m] = k.split(' '), list = heap[k], g = new THREE.BufferGeometry(); for (const n of ['position', 'normal']) { const all = new Float32Array(list.reduce((s, o) => s + o.attributes[n].array.length, 0)); let i = 0; for (const o of list) { all.set(o.attributes[n].array, i); i += o.attributes[n].array.length; } g.setAttribute(n, new THREE.BufferAttribute(all, 3)); } (to || node[part]).add(new THREE.Mesh(g, mat(m, part))); delete heap[k]; } };      // one mesh for all pieces of a part that share a material
  const lathe = (p, n = 32) => new THREE.LatheGeometry(p.map(([r, h]) => new THREE.Vector2(r, h)), n).rotateX(PI / 2), slab = (w, h, r, d, b = .006) => { const s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new THREE.ExtrudeGeometry(s, {depth: d, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6}); };

  let api = {fresh: false};      // the fonts may arrive before everything is built
  await breath();
  // ---- printed labels
  const sheet = labels(), paper = {}, label = (part, name, how, x, y, z, turn, size = 1, rough = .55) => {
    const [X, Y, w, h, unit] = sheet.at[name], g = new THREE.PlaneGeometry(unit * size, unit * size * h / w), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (X + uv.getX(i) * w) / 2048, 1 - (Y + (1 - uv.getY(i)) * h) / 1024);
    const m = paper[part + rough] ??= (() => { const m = patch(new THREE.MeshStandardMaterial({map: sheet.t, roughness: rough, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), {defs: {PAPER: 1, WEAR: '0.90'}, shade: part === 'shell' || part === 'front' ? one : shade[part]}); mats.push(m); return m; })();
    const o = new THREE.Mesh(g, m); o.userData.clear = 1; o.renderOrder = 1; node[part].add(lay(o, how, x, y, z, turn)); return o; };
  await breath();
  // a sticker that has come loose at one corner and curls up; its white back shows
  const GREY = new THREE.DataTexture(Uint8Array.from({length: 1024}, (_, i) => i % 4 === 3 ? 255 : i >> 2), 256, 1); GREY.minFilter = GREY.magFilter = THREE.LinearFilter; GREY.needsUpdate = true;      // from black to white: how dark the paper is in the fold
  const peeled = (part, name, how, x, y, z, turn, size, rough) => {
    const [X, Y, w, h, unit] = sheet.at[name], W = unit * size, H = W * h / w, g = new THREE.PlaneGeometry(W, H, 36, 36), p = g.attributes.position, uv = g.attributes.uv, R = .046, a = 2.42, dx = Math.cos(a), dy = Math.sin(a), whole = (H * dy - W * dx) / 2, flat = p.array.slice(); for (let i = 0; i < p.count; i++) uv.setXY(i, (X + uv.getX(i) * w) / 2048, 1 - (Y + (1 - uv.getY(i)) * h) / 1024);
    const tone = new Float32Array(p.count * 2).fill(.5), sky = new Float32Array(p.count * 3), rear = new THREE.BufferGeometry().setAttribute('position', p).setIndex([...g.index.array].reverse()), under = new THREE.PlaneGeometry(W, H, 30, 30), q = under.attributes.position, ink = new Float32Array(q.count * 4); g.setAttribute('aSky', new THREE.BufferAttribute(sky, 3)); rear.setAttribute('aSky', g.attributes.aSky); rear.setAttribute('uv', new THREE.BufferAttribute(tone, 2)); rear.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3)); under.setAttribute('color', new THREE.BufferAttribute(ink, 4));
    const bend = open => {      // open: from where on it stands off, 1 at the corner, 0 in the middle
      const from = whole * open; for (let i = 0; i < p.count; i++) { const a = flat[i * 3], b = flat[i * 3 + 1], s = a * dx + b * dy - from; let up = 0; if (s > 0) { const t = Math.min(s / R, 2.05), out = R * Math.sin(t) + (s - t * R) * Math.cos(t); up = R * (1 - Math.cos(t)) + (s - t * R) * Math.sin(t); p.setXYZ(i, a + (out - s) * dx, b + (out - s) * dy, up); } else p.setXYZ(i, a, b, 0); const k = Math.min(1, up / .085); tone[i * 2] = ((s > -.02 ? .42 + .58 * k * k : 1) * 255 + .5) / 256; }      // darker in the fold
      for (let i = 0; i < q.count; i++) { const s = q.getX(i) * dx + q.getY(i) * dy - from; ink[i * 4 + 3] = s < -.02 ? 0 : .72 * Math.min(1, (s + .02) / .02) * Math.exp(-Math.max(0, s) / .055); }
      p.needsUpdate = rear.attributes.uv.needsUpdate = under.attributes.color.needsUpdate = true; g.computeVertexNormals(); const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) { sky[i] = n[i] * .46 + .5; rear.attributes.normal.array[i] = -n[i]; } g.attributes.aSky.needsUpdate = rear.attributes.normal.needsUpdate = true; rear.boundingSphere = null; }; bend(.66); { const o = new THREE.Mesh(under, new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})); o.renderOrder = 1; node[part].add(lay(o, how, x, y + .0006, z, turn)); }      // the shadow of the curl
    const face = new THREE.MeshStandardMaterial({map: sheet.t, roughness: rough, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3}), back = new THREE.MeshStandardMaterial({map: GREY, roughness: .82, alphaTest: .5}); back.color.setRGB(.66, .64, .59);      // the back is a shape of its own, facing the other way, so that both sides need one shader only
    for (const [m, shape] of [[face, g], [back, rear]]) { mats.push(patch(m, {defs: {PAPER: 1, SMALL: 1, WEAR: '0.90'}, shade: one})); const o = new THREE.Mesh(shape, m); o.renderOrder = 1; node[part].add(lay(o, how, x, y, z, turn)); } return bend; };
  document.fonts?.ready.then(() => { const n = labels(); sheet.t.image = n.t.image; sheet.t.needsUpdate = true; api.fresh = true; });

  await breath();
  // ---- the panel of sockets on the side of the shell
  const S = -1.016, solid = []; settle(); add('shell', slab(.66, .50, .03, .010), 'dark', 'side', .10, S, -.53);
  const socket = [[.062, 0], [.062, .012], [.050, .016], [.046, .014], [.044, -.03], [0, -.03]], nut = lathe([[.074, 0], [.074, .008], [.066, .013], [.060, .013]], 6);
  for (const [z, x] of [[-.32, .06], [-.50, .06]]) { add('shell', nut, 'steel', 'side', x, S - .015, z, .3); add('shell', lathe(socket), 'chip', 'side', x, S - .017, z); }
  add('shell', slab(.115, .05, .020, .012, .004), 'steel', 'side', .06, S - .014, -.69); add('shell', slab(.095, .03, .012, .004, .002), 'chip', 'side', .06, S - .028, -.69);
  const head = lathe([[.021, 0], [.021, .006], [.016, .010], [.010, .010], [.009, .004], [0, .004]], 6), headR = lathe([[.024, 0], [.024, .005], [.019, .010], [.011, .010], [.010, .003], [0, .003]], 24);
  for (const z of [-.235, -.825]) for (const x of [-.115, .315]) add('shell', headR, 'steel', 'side', x, S - .016, z);
  for (const [z, x] of [[-.09, .5], [-.09, 0], [-.09, -.5], [-1.80, .5], [-1.80, -.5]]) for (const how of ['side', 'far']) add('shell', headR, 'steel', how, x, how === 'side' ? S : -S, z);
  { const g = new THREE.Group(); node.shell.add(g); settle(g); solid.push(g, label('shell', 'ports', 'side', .185, S - .0175, -.53, 0, .98), label('shell', 'lamps', 'side', .275, S - .0175, -.52, 0, .90)); }      // solid: what stays when the case turns to glass, so that no plug hangs in the air
  const plate = label('shell', 'plate', 'side', .62, S - .002, -.44, .0, .82, .5), beam = new THREE.Mesh(new THREE.PlaneGeometry(.012, .25), new THREE.MeshBasicMaterial({color: new THREE.Color().setRGB(.80, .05, .02, THREE.LinearSRGBColorSpace), transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4})); beam.userData.clear = 1; beam.renderOrder = 2; beam.visible = false; plate.add(beam); beam.position.z = .001;
  label('shell', 'glue', 'side', -.42, S - .0015, -.36, .06, .95, .7); const curl = peeled('shell', 'loud', 'side', -.42, S - .0025, -.36, .06, .95, .4); const strip = label('shell', 'tape', 'side', -.40, S - .002, -.78, -.035, .92, .3); label('shell', 'scale', 'side', -.66, S - .002, -.72, 0, 1.4);
  label('shell', 'check', 'far', .55, -S + .002, -.36, .2); label('shell', 'plate', 'far', -.625, -S + .002, -.55, 0, .82, .5); label('shell', 'arrow', 'far', .10, -S + .002, -.255, PI, 1.2);

  await breath();
  // ---- small things on the parts
  label('front', 'arrow', 'face', -.86, -.24, .1215, PI, .62);
  ['code', 'study', 'axiom', 'fest', 'past'].forEach((p, i) => label(p, 'n' + (i + 1), 'face', p === 'study' ? -.84 : -.86, .30, {code: .026, study: .088, axiom: .004, fest: .004, past: .092}[p], 0, .8));
  label('axiom', 'loud', 'face', .82, -.44, .004, 0, .52); label('fest', 'check', 'face', -.86, .54, .004, .3, .72);

  await breath();
  // ---- lamps
  const box = lathe([[.017, 0], [.017, .007], [.013, .010], [0, .010]], 16), lampU = [], groups = {}; for (const l of LAMPS) (groups[l[0]] ??= []).push(l);
  const inside = {value: 0}, always = {value: 1}, lampM = (k, o, over = null) => new THREE.ShaderMaterial({transparent: true, depthWrite: false, depthTest: !over, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: {k: {value: k}, o, ...over}, defines: over ? {OVER: 1} : {},
    vertexShader: 'attribute vec3 at, col, face; varying vec2 q; varying vec3 c; varying float f; uniform float k[8], o; attribute float id;\n#ifdef OVER\nvarying vec3 c0; uniform float k0[8], o0;\n#endif\nvoid main(){ q = position.xy; float b = k[int(id)];\n#ifdef OVER\nc0 = col*k0[int(id)]*o0;\n#endif\n vec3 n = normalize(normalMatrix*face); vec4 p = modelViewMatrix*vec4(at,1.); f = clamp(dot(n,normalize(-p.xyz))*2.2+.1,0.,1.); c = col*b*o; p.xyz += normalize(-p.xyz)*.03; p.xy += position.xy*.13; gl_Position = projectionMatrix*p; p.xyz += normalize(-p.xyz)*.10; vec4 e = projectionMatrix*p; gl_Position.z = e.z/e.w*gl_Position.w; }',      // the glow is tested a little nearer than it is, so that the edge of its own plate does not cut a wedge out of it
    fragmentShader: `varying vec2 q; varying vec3 c; varying float f; vec3 glow(vec3 c){ float r = length(q)*.13; float core = smoothstep(.0125,.0085,r), halo = exp(-r*r*1700.)*.42+exp(-r*42.)*.15*smoothstep(1.,.5,length(q)); gl_FragColor = vec4((mix(c,vec3(dot(c,vec3(.33))),.35)*core*7.+c*halo*1.9)*f, 0.); ${SOFT} return gl_FragColor.rgb; }
#ifdef OVER
varying vec3 c0; uniform highp sampler2D D; uniform sampler2D T; uniform vec2 nf, d; uniform float flat_;
float open(vec2 p){ float z = texture2D(D,p*d).r; return step(nf.x*nf.y/(nf.y-gl_FragCoord.z*(nf.y-nf.x)),flat_ > 0. ? z : nf.x*nf.y/(nf.y-z*(nf.y-nf.x))); }
// Where the edge of something in front runs through a point, only a share of the point is free. That share shows in its colour, which lies between the colours of both sides
float free(){ vec2 p = gl_FragCoord.xy, x = vec2(1.,0.), y = x.yx; float s = open(p), n = s+open(p+x)+open(p-x)+open(p+y)+open(p-y); if(n < .5 || n > 4.5) return s;
  vec2 g = vec2(open(p+2.*x)-open(p-2.*x),open(p+2.*y)-open(p-2.*y))*2.; if(g == vec2(0.)) return s; vec3 b = texture2D(T,(p-g)*d).rgb, a = texture2D(T,(p+g)*d).rgb-b; float w = dot(a,a); return mix(s,clamp(dot(texture2D(T,p*d).rgb-b,a)/max(w,1e-6),0.,1.),smoothstep(1e-4,1e-3,w)); }
void main(){ float k = free(); if(k <= 0.) discard; gl_FragColor = vec4((glow(c)-glow(c0))*k,0.); }
#else
void main(){ gl_FragColor = vec4(glow(c),0.); }
#endif`});
  // While nothing moves but the lamps, the scene is not drawn again: only what has changed about their light since the last whole picture is laid over that (over.scene). k0, o0: how bright they were then. T: that picture, D: how far everything in it is, flat_: whether as a distance or as three.js keeps it. d: 1 / size of the picture
  const over = {scene: new THREE.Scene(), u: {D: {value: null}, T: {value: null}, nf: {value: new THREE.Vector2()}, d: {value: new THREE.Vector2()}, flat_: {value: 0}}, twins: []}; over.scene.matrixWorldAutoUpdate = false;
  for (const part in groups) {
    const list = groups[part], g = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(2, 2), k = new Float32Array(8), attr = (n, f, s) => g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(f)), s)); g.setIndex(quad.index); g.setAttribute('position', quad.attributes.position);
    attr('at', l => [l[1] + OUT[part][0] * .012, l[2] + OUT[part][1] * .012, l[3] + OUT[part][2] * .012], 3); attr('col', l => l[4], 3); attr('face', () => OUT[part], 3); attr('id', (l, i) => [i], 1); g.instanceCount = list.length;
    const o = new THREE.Mesh(g, lampM(k, ['front', 'shell', 'back'].includes(part) ? always : inside)); o.frustumCulled = false; o.renderOrder = 2; o.userData.clear = 1; node[part === 'back' ? 'shell' : part].add(o); { const k0 = new Float32Array(8), u = o.material.uniforms.o, o0 = {value: 0}, m = new THREE.Mesh(g, lampM(k, u, {...over.u, k0: {value: k0}, o0})); m.frustumCulled = m.matrixAutoUpdate = false; m.matrixWorld = o.matrixWorld; over.scene.add(m); over.twins.push({m, o, k, k0, u, o0}); } for (const l of list) add(part === 'back' ? 'shell' : part, box, 'ceram', {shell: 'side', back: 'back'}[part] || 'face', l[1], l[2], l[3]);
    list.forEach((l, i) => { const [T, on] = BLINK[l[5]]; k[i] = 1; lampU.push({k, k0: over.twins.at(-1).k0, o, at: new THREE.Vector3(...l.slice(1, 4)), face: new THREE.Vector3(...OUT[part]), i, n: list.length, part, out: ['front', 'shell', 'back'].includes(part), T, on, shift: (lampU.length * .377) % 1}); });
  }

  await breath();
  // ---- the cables that leave the device, lie on the floor and go out of the picture
  const fade = {value: 0}, N = 200, SEG = 22, ropes = [], tube = (r, m) => { const g = new THREE.BufferGeometry(), n = (N + 1) * (SEG + 1), uv = new Float32Array(n * 2), ix = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= SEG; j++) { uv.set([j / SEG, i / N], (i * (SEG + 1) + j) * 2); if (i < N && j < SEG) { const a = i * (SEG + 1) + j, b = a + SEG + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } } for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aBake', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); const o = new THREE.Mesh(g, m); o.frustumCulled = false; scene.add(o); return o; };
  const plugs = [], plug = (how, x, y, z, r, m, ring, tip = .56) => { add('shell', lathe([[r * 1.25, 0], [r * 1.25, .05], [r * 1.12, .06], [r * 1.12, .13], [r * (.70 + tip * .45), .15], [r * (tip + .06), .22], [r * tip, .280], [r * (tip - .03), .293], [r * (tip - .09), .299], [r * (tip - .18), .30], [0, .301]], 48), m, how, x, y, z); add('shell', lathe([[r * 1.06, -.001], [r * 1.22, 0], [r * 1.29, .005], [r * 1.30, .010], [r * 1.30, .026], [r * 1.29, .031], [r * 1.22, .036], [r * 1.02, .037]], 48), ring, how, x, y + (how === 'side' ? -.066 : 0), z - (how === 'back' ? .066 : 0));
    add('shell', lathe([[0, .0], [r * .5, .0], [r * .5, -.10], [0, -.10]], 16), 'steel', how, x, y, z); const g = new THREE.Group(); node.shell.add(g); settle(g); plugs.push({g, out: 0, to: 0, fall: 0, v: 0, lean: 0, hot: 0}); };      // a group of its own: it can be pulled out
  const engraved = map => { const m = patch(new THREE.MeshStandardMaterial({map, roughness: .6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), {defs: {PAPER: 1, WEAR: '0.25'}, shade: one}); mats.push(m); return m; };
  await breath();
  const rear = await createBack({breath, add, lathe, slab, settle: to => settle(to), paper: engraved, shell: node.shell, coarse}), fan = {v: 0, a: 0}, rock = {x: .16, v: 0, to: .16}; rear.rocker.rotation.y = rock.x;
  settle(); plug('side', .06, S - .012, -.32, .048, 'chip', 'redm'); plug('side', .06, S - .012, -.50, .048, 'chip', 'gold'); plug('back', MAINS[1], MAINS[0], FACE, .070, 'chip', 'steel', .80);
  const ROPE = [      // where it leaves the device, which way, thickness, material, and where it lies on the floor further on
    {p: V(.06, S - .30, -.32), n: V(0, -1, 0), r: .024, m: 'cabr', way: [[3.1, -2.0], [5.4, -1.75], [8.6, -2.9], [16, -2.2]]},
    {p: V(.06, S - .30, -.50), n: V(0, -1, 0), r: .024, m: 'cabk', way: [[2.9, -2.35], [5.8, -2.5], [9.0, -2.2], [16, -3.3]]},
    {p: V(MAINS[1], MAINS[0], FACE - .29), n: V(0, 0, -1), r: .046, m: 'braid', way: [[4.9, .12], [6.6, -.95], [9.4, -1.9], [16, -1.5]]},
  ].map(c => ({...c, o: tube(c.r, (() => { const m = make(c.m, 'PLAIN', {shade: one, night: 0, gone: fade}); mats.push(m); return m; })())}));
  const a = V(0, 0, 0), d = V(0, 0, 0), t = V(0, 0, 0), n = V(0, 0, 0), b = V(0, 0, 0), p = V(0, 0, 0); let was = '', seen = 0;
  const waves = ROPE.map(() => ({at: 2, k: 0})), low = V(0, 0, 0), turned = new THREE.Quaternion(), pull = (c, i, to) => to.copy(c.p).addScaledVector(c.n, plugs[i].out * .34 + plugs[i].lean * .035).applyMatrix4(node.shell.matrixWorld);
  function skin(c, w) {      // the round skin of a cable round its middle line; w: a bump that runs along it
    const P = c.o.geometry.attributes.position, Q = c.o.geometry.attributes.normal, mid = c.mid, up = i => w.k ? w.k * .34 * Math.exp(-(((i / N - w.at) / .035) ** 2)) * min(1, i / 12) : 0;
    for (let i = 0; i <= N; i++) { p.copy(mid[i]); p.z += up(i); const e = min(N, i + 1), f = max(0, i - 1); t.copy(mid[e]).sub(mid[f]); t.z += up(e) - up(f); t.normalize(); if (!i) { n.set(0, 0, 1); if (abs(t.z) > .9) n.set(0, 1, 0); } n.addScaledVector(t, -n.dot(t)).normalize(); b.copy(t).cross(n); for (let j = 0; j <= SEG; j++) { const w = j / SEG * 2 * PI, x = cos(w), y = sin(w), k = i * (SEG + 1) + j, nx = n.x * x + b.x * y, ny = n.y * x + b.y * y, nz = n.z * x + b.z * y; Q.setXYZ(k, nx, ny, nz); P.setXYZ(k, p.x + nx * c.r, p.y + ny * c.r, p.z + nz * c.r); } } P.needsUpdate = Q.needsUpdate = true;
  }
  function lead(shift, away) {      // shift: how far the shell has moved back along the floor since it was closed
    const e = node.shell.matrixWorld.elements, key = [...e.slice(0, 15)].map(v => v.toFixed(3)).join() + away.toFixed(3) + plugs.map(p => (p.out + p.lean).toFixed(3) + p.fall.toFixed(3)).join(); if (key === was) return; was = key; fade.value = clamp(away * 1.3);
    node.shell.getWorldQuaternion(turned).invert(); plugs.forEach((g, i) => { g.g.position.copy(ROPE[i].n).multiplyScalar(g.out * .34 + g.lean * .035).add(low.set(0, 0, -g.fall).applyQuaternion(turned)); g.g.updateMatrixWorld(true); });
    const lying = []; for (const c of [...ROPE].reverse()) { c.o.visible = away < .98; if (!c.o.visible) continue; const z = floorZ + c.r, mid = [];      // the thick one first, straight on the floor; the others go over what already lies there
      pull(c, ROPE.indexOf(c), a); a.z -= plugs[ROPE.indexOf(c)].fall; d.copy(c.n).transformDirection(node.shell.matrixWorld); const flat = hypot(d.x, d.y) || 1, drop = max(.25, a.z - z), pts = [a.clone(), a.clone().addScaledVector(d, .28), V(a.x + d.x * .50, a.y + d.y * .50, max(z, a.z - drop * .40)), V(a.x + d.x / flat * .66 + .10, a.y + d.y / flat * .66, z + min(.12, drop * .12)), V(a.x + d.x / flat * .92 + .55, a.y + d.y / flat * .92, z)];
      const land = pts[4].x + 1.2; for (const [x, y] of c.way) if (x + shift > land) pts.push(V(x + shift, y, z));      /* never back towards the device: that ties a knot */ const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = c.o.geometry.attributes.position, Q = c.o.geometry.attributes.normal;
      curve.arcLengthDivisions = 140; for (let i = 0; i <= N; i++) { curve.getPointAt((i / N) ** 1.35, p); if (p.z < z) p.z = z; mid.push(p.clone()); }
      for (let k = 0; k < 10; k++) for (let i = 1; i < N; i++) { const q = mid[i], e = mid[i - 1], f = mid[i + 1]; q.set((e.x + 2 * q.x + f.x) / 4, (e.y + 2 * q.y + f.y) / 4, max(z, (e.z + 2 * q.z + f.z) / 4)); }      // it lands in a soft bend, not in a corner
      for (const last of [0, 1]) { for (const [r, line] of lying) { const over = r + c.r, w = over * 5; for (const q of mid) { let best = 1e9, top = 0; for (let k = 1; k < line.length; k++) { const e = line[k - 1], f = line[k]; if (abs(f.x - q.x) > .6 || abs(f.y - q.y) > .6) continue; const ex = f.x - e.x, ey = f.y - e.y, h = clamp(((q.x - e.x) * ex + (q.y - e.y) * ey) / (ex * ex + ey * ey || 1)), D = hypot(q.x - e.x - ex * h, q.y - e.y - ey * h); if (D < best) { best = D; top = e.z + (f.z - e.z) * h; } } const lift = top + over - q.z; if (best < w && lift > 0) { const k = clamp((w - best) / (w - over)), far = clamp(2.4 - lift / over); q.z += lift * k * k * (3 - 2 * k) * far * far * (3 - 2 * far); } } }
      if (lying.length && last) for (let k = 0; k < 14; k++) for (let i = 1; i < N; i++) mid[i].z = max(mid[i].z, (mid[i - 1].z + mid[i + 1].z) / 2);      /* only upwards: a slope on both sides of the other cable, no step */
      if (lying.length && !last) for (let k = 0; k < 5; k++) for (let i = 1; i < N; i++) mid[i].z = (mid[i - 1].z + 2 * mid[i].z + mid[i + 1].z) / 4; }      // softened, then put back where that let two of them sink into each other
      lying.push([c.r, mid]);
      c.mid = mid; skin(c, waves[ROPE.indexOf(c)]);
    }
  }
  await breath();
  // ---- what they do when they are touched. kind of plug: 0 what goes in, 1 what goes out, 2 the mains
  const peel = {x: .66, v: 0, to: .66}, flick = {x: 0, v: 0, to: 0}, run = {}; let power = 1, scan = 9, shaky = 0;
  const spring = (s, k, c, dt) => { if (calm) { s.v = 0; const go = s.x !== s.to; s.x = s.to; return go; } if (s.x === s.to && !s.v) return false; for (let n = 4, h = dt / 4; n--;) { s.v += ((s.to - s.x) * k - s.v * c) * h; s.x += s.v * h; } if (abs(s.to - s.x) < 1e-3 && abs(s.v) < .01) { s.x = s.to; s.v = 0; } return true; };
  solid.push(rear.mains); api = {solid, ropes: ROPE.map(c => c.o), lead, fresh: api.fresh, plugs, S, rear: rear.boxes, blow() { if (!calm) fan.v = 26; }, get on() { return rock.to > 0; }, rocker(on = rock.to < 0) { rock.to = on ? .16 : -.16; return on; },
    set power(v) { power = v; api.fresh = true; }, get power() { return power; },
    chase(part) { run[part] = 0; }, shake(t = .5) { shaky = t; }, scan() { if (!calm) scan = 0; }, flick() { flick.v += 3.4; }, peel() { peel.v -= 11; }, peelTo(v) { peel.to = v ? .42 : .66; }, get scanning() { return scan < .95; },
    wave(i, at) { if (calm) return; waves[i].at = at; waves[i].k = 1; },
    unplug(i, out = !plugs[i].to) { plugs[i].to = out ? 1 : 0; return out; }, hover(i) { plugs.forEach((p, k) => { p.hot = k === i ? 1 : 0; }); },
    /** The nearest cable on the floor: which one, how far away, and where along it. */
    rope(ray, pad) { let best = null; ROPE.forEach((c, i) => { if (!c.mid || !c.o.visible) return; const near = c.r + .055 * pad; for (let k = 0; k < N - 6; k += 2) { const D = ray.distanceSqToPoint(c.mid[k]); if (D > near * near) continue; const d = ray.origin.distanceTo(c.mid[k]); if (!best || d < best.d) best = {i, d, at: k / N}; } }); return best; },
    /** One moment further. Answers whether something has moved. */
    tick(dt, behind) {      // behind: whether somebody looks at the back
      let on = false; if (spring(rock, 900, 22, dt)) { rear.rocker.rotation.y = rock.x; on = true; } if (!calm) { fan.v += ((power ? 5 : 0) - fan.v) * (1 - Math.exp(-dt * (fan.v > 5 && power ? .9 : .7))); if (behind && fan.v > .02) { fan.a = (fan.a + fan.v * dt) % (2 * PI); rear.wheel.rotation.z = fan.a; on = true; } } if (spring(peel, 210, 9, dt)) { curl(max(-.35, min(.98, peel.x))); on = true; } if (spring(flick, 420, 7, dt)) { strip.rotation.set(0, 0, 0); lay(strip, 'side', -.40, S - .002, -.78, -.035 + flick.x); on = true; }
      if (scan < .95) { scan += dt; beam.visible = scan < .95; beam.position.x = -.17 + .34 * (.5 - .5 * cos(scan / .95 * 2 * PI * 1.5)); on = true; }
      waves.forEach((w, i) => { if (!w.k) return; w.at += dt * .85; w.k *= Math.exp(-dt * 1.5); if (w.at > 1.1 || w.k < .02) w.k = 0; if (ROPE[i].mid) skin(ROPE[i], w); on = true; });
      plugs.forEach((g, i) => { const c = ROPE[i], h = g.hot && !g.to ? 1 : 0; if (g.lean !== h) { g.lean = abs(h - g.lean) < .01 || calm ? h : g.lean + (h - g.lean) * (1 - Math.exp(-14 * dt)); on = true; }
        if (g.to) { if (g.out < 1) { g.out = calm ? 1 : min(1, g.out + dt * 7); on = true; } else { const deep = max(0, pull(c, i, a).z - floorZ - c.r * 2.4); if (g.fall < deep || g.v) { if (calm) { g.fall = deep; g.v = 0; } else { g.v += 30 * dt; g.fall += g.v * dt; if (g.fall >= deep) { g.fall = deep; g.v = g.v > 1.6 ? -g.v * .32 : 0; } } on = true; } else if (g.fall > deep + .002) { g.fall = deep; on = true; } } }
        else if (g.fall > 0) { g.v = 0; g.fall = calm ? 0 : g.fall * Math.exp(-dt * 9) - dt * .25; if (g.fall < .004) g.fall = 0; on = true; } else if (g.out > 0) { g.out = calm ? 0 : max(0, g.out - dt * 5); on = true; } });
      if (shaky > 0) shaky -= dt; for (const k in run) { run[k] += dt; if (run[k] > 1.5) delete run[k]; } return on; },
    // the lamps at a moment, 30 times a second at most and only those that can be seen; answers whether the picture has to be drawn again
    /** The lamps are in the whole picture as they are now. */
    drawn() { for (const w of over.twins) { w.k0.set(w.k); w.o0.value = w.u.value; } },
    /** Whether a lamp that has changed since then shows in the mirror of a floor at this height. */
    mirrored(cam, z) { return lampU.some(l => { if (l.k[l.i] === l.k0[l.i]) return false; const p = l.at.clone().applyMatrix4(l.o.matrixWorld), n = l.face.clone().transformDirection(l.o.matrixWorld); p.z = 2 * z - p.z; n.z *= -1; if (n.dot(cam.position.clone().sub(p).normalize()) < -.05) return false; p.project(cam); return Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1 && p.z < 1; }); },
    /** What has to be laid over that picture. */
    over() { for (const {m, o} of over.twins) { let on = o.layers.mask & 1; for (let p = o; p; p = p.parent) if (!p.visible) on = 0; m.visible = !!on; } return over; },
    blink(now, open, quiet) { inside.value = min(1, max(0, (open - .02) / .16)); let moved = api.fresh;      // inside the closed device the glow of the small lamps would reach through the shell
      api.fresh = false; if (calm && power === 1 && !moved || now - seen < (quiet ? 100 : 32) && !moved) return moved; seen = now; for (const l of lampU) { if (open <= .02 && !l.out && !calm) continue; const u = (now / 1000 / l.T + l.shift) % 1; let k = 0; while (k < l.on.length && u >= l.on[k]) k++; let to = calm || k % 2 ? 1 : .05; const c = run[l.part]; if (c !== undefined) to = c > .95 ? (c * 7 % 1 < .55 ? 1.6 : .05) : (c * 13 | 0) % l.n === l.i ? 1.8 : .05; if (shaky > 0 && Math.random() < .4) to = .05; to *= power; const v = l.k[l.i], w = calm ? to : to > v ? min(to, v + .34) : max(to, v - .13); if (w !== v) { l.k[l.i] = w; moved = true; } } return moved; }};
  return api;
}
