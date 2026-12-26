// What is built into the wall of the studio, flush with the concrete: two light lines. Nothing stands or hangs in front of the wall.
// Places: x along the wall, y up from the floor, z out of the wall into the room. One unit is 20 cm. The concrete itself is drawn in backdrop.js, which knows the same places (PLAN) for the shadows.
import * as THREE from './lib/three.module.min.js';
import {make, SOFT} from './materials.js?v=abed6209e9';
const {abs, exp} = Math;

export const WALL_AT = 15.4, COVE = .9;      // how far the wall stands behind the device, and the round corner between floor and wall
export const PLAN = {strips: [[10.1, 1.02, 3.72], [-9.3, 1.02, 3.72]]};

export function createFixtures({night, bare, dim, calm}) {
  const group = new THREE.Group(), one = {value: .9}, gone = {value: 0}, heat = {value: new THREE.Vector4()}, mats = [], M = {}, heap = {};
  // the metal of the device, a little darker at night like the wall it hangs on; it leaves with the studio when a chapter opens
  const mat = n => M[n] ??= (() => { const m = make(n, 'PLAIN', {shade: one, night: 0, gone}), was = m.onBeforeCompile; m.transparent = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
    m.onBeforeCompile = s => { was(s); Object.assign(s.uniforms, {uWallDim: dim, uWallBare: bare, uWallNight: night, uHeat: heat}); s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vWorld;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvWorld = (modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uWallDim, uWallBare, uWallNight; uniform vec4 uHeat; varying vec3 vWorld;\nvoid main() {').replace(SOFT, `gl_FragColor.rgb *= mix(.92,uWallDim*1.25,uWallNight); { vec3 q = vWorld-uHeat.xyz; gl_FragColor.rgb *= 1.+uHeat.w*exp(-dot(q,q)*1.5)*mix(.5,3.,uWallNight); } ${SOFT} gl_FragColor.a = 1.-smoothstep(0.,.8,uWallBare);`); }; const key = m.customProgramCacheKey; m.customProgramCacheKey = () => 'wall' + key(); mats.push(m); return m; })();
  const add = (m, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z); (heap[m] ??= []).push((g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(o)); };
  const merge = list => { const g = new THREE.BufferGeometry(); for (const n of ['position', 'normal']) { const all = new Float32Array(list.reduce((s, o) => s + o.attributes[n].array.length, 0)); let i = 0; for (const o of list) { all.set(o.attributes[n].array, i); i += o.attributes[n].array.length; } g.setAttribute(n, new THREE.BufferAttribute(all, 3)); } return g; };
  const settle = to => { for (const m in heap) { const o = new THREE.Mesh(merge(heap[m]), mat(m)); o.renderOrder = -5; to.add(o); delete heap[m]; } };
  const box = (w, h, d, r = .012) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return new THREE.ExtrudeGeometry(s, {depth: d - r, bevelThickness: r, bevelSize: r, bevelSegments: 1, curveSegments: 1}); };      // stands on z = 0

  // ---- the light lines: a milky cover in a slot of the wall, with a thin metal edge. The light they give to the wall is worked out in the floor's material (device.js)
  const glow = {k: {value: [0, 0]}, night, bare}, strips = PLAN.strips.map(([x, y0, y1], i) => {
    add('alu2', box(.17, y1 - y0, .014, .005), x, (y0 + y1) / 2, 0); settle(group);
    const o = new THREE.Mesh(new THREE.CapsuleGeometry(.062, y1 - y0 - .20, 6, 16), new THREE.ShaderMaterial({uniforms: {...glow, me: {value: i}}, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: 'varying vec3 n; varying float h; void main(){ n = normalMatrix*normal; h = uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 n; varying float h; uniform float k[2], night, bare; uniform int me; void main(){ float f = .62+.38*max(0.,normalize(n).z), on = me == 0 ? k[0] : k[1]; gl_FragColor = vec4(mix(vec3(.30,.31,.32)*f*mix(1.,.05,night), vec3(1.,.80,.56)*mix(2.4,3.0,night)*f, on), 1.-smoothstep(0.,.8,bare)); ${SOFT} }`}));
    o.position.set(x, (y0 + y1) / 2, .012); o.scale.z = .35; o.renderOrder = -4; group.add(o); return {k: 1, to: 1, t: 9};
  });

  // ---- what they do when they are touched
  let hot = 0, hotTo = 0;
  const swap = i => { const on = !strips[i].to; strips[i].to = on ? 1 : 0; strips[i].t = 0; return on; };
  const items = [
    ...PLAN.strips.map(([x, y0, y1], i) => ({id: 'strip' + i, kind: 'lamp', box: [x - .2, y0, 0, x + .2, y1, .3], press: () => swap(i)})),
  ];
  return {
    group, mats, items, heat, strips: glow.k,
    hover(on) { hotTo = on ? 1 : 0; },
    /** The place on the wall that the pointer shows, in the world. */
    point(p) { heat.value.x = p.x; heat.value.y = p.y; heat.value.z = p.z; },
    all(on) { strips.forEach((s, i) => { if (!!s.to !== !!on) swap(i); }); },
    /** Moves what is moving. Answers whether the picture has to be drawn again. */
    tick(dt) {
      let on = false;
      { const v = calm ? hotTo : hot + (hotTo - hot) * (1 - exp(-10 * dt)); if (abs(v - hot) > 1e-3) { hot = v; on = true; } }
      strips.forEach((s, i) => { if (s.t < 1) { s.t += dt; on = true; const start = s.t < 0 ? 1 - s.to : s.to ? (calm || s.t > .62 ? 1 : (s.t > .08 && s.t < .13) || (s.t > .26 && s.t < .30) ? .5 : s.t > .44 ? .8 : .03) : exp(-s.t * 16); s.k = start < .004 ? 0 : start; } glow.k.value[i] = s.k; });      // a tube starts with two short flashes
      if (on) heat.value.w = hot;
      return on;
    },
  };
}
