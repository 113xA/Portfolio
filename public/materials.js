// Surfaces of the live device. Same numbers as the Blender file, on top of three.js' standard material.
// Every point knows which way it is open to the room (baked), so the studio lights can be hidden from it at any angle of the device.
import * as THREE from './lib/three.module.min.js';
import {lean} from './lean.js?v=2443c33fd2';
import {PRISM, INSIDE} from './lens.js?v=2443c33fd2';
import {LAMPS, LAMP_PARS, ROOM, lampList} from './lamps.js?v=2443c33fd2';

let phone = false;
/** Phones get one small shader for all surfaces (lean.js). To be called before the first material is made. */
export function setPhone(on) { phone = on; }
let hasty = false; const WHITE = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); WHITE.needsUpdate = true;
/** From now on, or no longer: surfaces wear the quick program first (see family). */
export function hurry(on) { hasty = on; }

// colour, metal, roughness, then: pattern, strength, wear, change of gloss
const M = {
  alu: [[.70, .71, .72], 1, .30, 'BRUSHED', .7, 1, .16], face: [[.70, .71, .72], 1, .28, 'TURNED', .4, 1, .16], alu2: [[.62, .635, .65], 1, .24, 'LATHED', .7, 0, .08],
  dark: [[.043, .046, .051], 0, .44, 'POWDER', 1, .8, .16], steel: [[.72, .73, .74], 1, .13, 'GROUND', .6, 0, .10], titan: [[.50, .485, .465], 1, .25, 'POWDER', .16, .9, .16],
  rocker: [[.60, .018, .012], 0, .30, 'MOULD', .5, 0, .10], blade: [[.040, .042, .046], 0, .40], rubber: [[.012, .012, .013], 0, .62, 'MOULD', 1.2, 0, .16], chip: [[.022, .023, .026], 0, .48, 'MOULD', .8, 0, .12], ceram: [[.46, .36, .25], 0, .4], tin: [[.82, .82, .80], 1, .16], bezel: [[.030, .031, .034], .55, .34, 'GRAIN', 0, 0, .16], gold: [[.95, .66, .30], 1, .22],
  cabr: [[.62, .035, .012], 0, .40, 'BRAID', 1, 0, 0], cabk: [[.022, .023, .026], 0, .42, 'GRAIN', 0, 0, .14], caby: [[.85, .40, .02], 0, .42, 'GRAIN', 0, 0, .14], cabb: [[.05, .16, .42], 0, .42, 'GRAIN', 0, 0, .14], braid: [[.040, .042, .046], 0, .62, 'BRAID', 1, 0, 0],      // cables
  copper: [[.93, .47, .26], 1, .22], rib: [[.03, .032, .036], .9, .36], red: [[.80, .012, .006], 0, .38, 'WEAVE', 1.6, .5, .08], redm: [[.85, .02, .012], 1, .26],
  tape: [[.42, .13, .014], 0, .25, 'TAPE'], ivory: [[.66, .63, .55], 0, .45], cabs: [[.60, .026, .010], 0, .40, 'GRAIN', 0, 0, .10],      // the flat cables and the lock of their plugs, red wire
  edge: [[.018, .018, .020], 0, .58, 'ROLL', 1, 0, .16], cloth: [[.70, .010, .004], 0, .46, 'CLOTH', 1, 66], cap: [[.40, .008, .004], .02, .60, 'CLOTH', 1, 84], trim: [[.80, .52, .30], 1, .24], tube: [[.46, .20, .05], 0, .42], spider: [[.50, .27, .07], 0, .80, 'CLOTH', .5, 48],      // the loudspeaker
  btn: [[.85, .02, .012], .3, .3], lamp: [[.80, .79, .75], 0, .5, 'COB'], dot: [[1, 1, 1], 0, .4], led: [[.9, .5, .2], 0, .4], ink: [[.02, .022, .025], 0, .5], print: [[.10, .105, .112], 0, .62],
  glow: [[.9, .9, .9], 0, .5], label: [[.03, .032, .036], 0, .30], cable: [[.015, .015, .017], 0, .42, 'GRAIN', 0, 0, .14], pcb: [[.8, .8, .8], 0, .34, 'BOARD'], flex: [[.55, .17, .02], 0, .26, 'FLEX'], pla: [[.022, .022, .024], 0, .46, 'LAYERS', .8, 0, .05],
};
// how much of the wear picture each one carries
const WORN = {bezel: .4, alu: 1, face: 1, alu2: .7, dark: 1, steel: .5, titan: .8, rubber: .8, chip: .5, rib: .6, edge: .6, pla: .5, cabk: .4, cable: .4, redm: .5, label: .5, ivory: .5};
// light the material gives by itself: colour, by day, by night
const EMIT = {btn: [[1, .03, .01], .12, 5], rocker: [[1, .03, .01], .04, .30], lamp: [[1, .90, .74], 9, 11], dot: [[1, .60, .22], 7, 7], led: [[1, .52, .16], 3, 26], glow: [[1, .97, .92], .1, .1]};
// very bright points are pressed together before the edges are smoothed, and pulled apart again in the last pass
// a point without a valid colour becomes black instead of a coloured speck (the comparison is false for "not a number")
export const SOFT = 'if(!(min(gl_FragColor.r,min(gl_FragColor.g,gl_FragColor.b)) >= 0. && gl_FragColor.r+gl_FragColor.g+gl_FragColor.b < 1e5)) gl_FragColor.rgb = vec3(0.); gl_FragColor.rgb /= 1.+max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));';
export const shared = {uLamps: {value: 4}, uNoise: {value: null}, uNight: {value: 0}, uBounce: {value: 0}, uGlowK: {value: .34}, uPcb: {value: null}, uPcbN: {value: null}, uWire: {value: null}, uWear: {value: null}, uGrain: {value: null}, uMark: {value: null}, uPush: {value: new THREE.Vector2()}, uTune: {value: new THREE.Vector4(1, 1, 1, 1)}, uCharge: {value: 0}, uLamp: {value: lampList()},
  uPulse: {value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 9, 0))}, uBulb: {value: new Float32Array(19)}, uBulbAt: {value: Array.from({length: 19}, () => new THREE.Vector2())}};

/** Soft noise in a small cube that repeats, 16 waves per side. */
export function noiseCube() {
  const N = 64, P = 16, g = new Float32Array(P * P * P), d = new Uint8Array(N * N * N); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < g.length; i++) g[i] = rnd();
  const at = (x, y, z) => g[((z % P) * P + (y % P)) * P + (x % P)], sm = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  for (let k = 0, i = 0; k < N; k++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++, i++) {
    const x = l / 4, y = j / 4, z = k / 4, a = x | 0, b = y | 0, c = z | 0, u = sm(x - a), v = sm(y - b), w = sm(z - c);
    d[i] = 255 * mix(mix(mix(at(a, b, c), at(a + 1, b, c), u), mix(at(a, b + 1, c), at(a + 1, b + 1, c), u), v), mix(mix(at(a, b, c + 1), at(a + 1, b, c + 1), u), mix(at(a, b + 1, c + 1), at(a + 1, b + 1, c + 1), u), v), w);
  }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RedFormat; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

/** The skin of a painted or moulded surface: soft bumps of three sizes that repeat. Red and green: how they lean, blue: their height. Made small in steps (mipmaps), so it fades out with distance instead of breaking up into blocks. */
export function grainMap() {
  const N = 512, h = new Float32Array(N * N), d = new Uint8Array(N * N * 4); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [cells, k] of [[40, 1], [88, .55], [170, .22]]) {
    const g = Float32Array.from({length: cells * cells}, rnd), sm = t => t * t * t * (t * (6 * t - 15) + 10), col = Array.from({length: N}, (_, x) => { const q = x * cells / N, a = q | 0; return [a, (a + 1) % cells, sm(q - a)]; });
    for (let y = 0; y < N; y++) { const [c, e, v] = col[y]; for (let x = 0; x < N; x++) { const [a, b, u] = col[x], p = g[c * cells + a], q = g[c * cells + b], r = g[e * cells + a], t = g[e * cells + b]; h[y * N + x] += k * ((p + (q - p) * u) * (1 - v) + (r + (t - r) * u) * v - .5); } }
  }
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const gx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], gy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]; d[i * 4] = 128 + 420 * Math.max(-.3, Math.min(.3, gx)); d[i * 4 + 1] = 128 + 420 * Math.max(-.3, Math.min(.3, gy)); d[i * 4 + 2] = 128 + 120 * Math.max(-1, Math.min(1, h[i])); d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

const HEAD = /* glsl */`
uniform highp sampler3D uNoise; uniform float uCharge, uNight, uBounce, uGlowK, uShade, uInner, uGlowP;
#ifdef QUICK
#define uFree 0.      // only a piece on a page of its own is loose
#else
uniform float uFree;
#endif
 uniform vec3 uEmitK; uniform vec4 uSurf, uTune; uniform highp mat3 normalMatrix;
uniform int uHas, uPat;
#ifdef QUICK
uniform int uLamps;
#endif
#if defined(WALL) || defined(QUICK)
uniform float uWallDim, uWallBare, uWallNight; uniform vec4 uHeat; varying vec3 vWorld;
#endif
uniform sampler2D uBake; uniform float uBulb[19]; uniform vec2 uBulbAt[19];
varying vec3 vPart; varying vec3 vSky; varying vec3 vGlow;
#if defined(FLEX) || defined(BRAID) || defined(TAPE) || defined(QUICK)
varying vec2 vBake;
#else
#define vBake vSky.xy      // a surface with a picture of its light needs no light at its corners: the place in that picture travels there
#endif
#ifdef BOARD
uniform sampler2D uPcb, uPcbN, uWire; uniform vec4 uPulse[3];
#endif
#if defined(LENS) || defined(COB)
varying vec3 vLamp;      // from the middle of the lamp this point belongs to; how bright that lamp is
#endif
#ifdef LENS
vec3 lampN = vec3(0.);
#endif
float n3(vec3 p){ return texture(uNoise, p/16.).r; }
#if defined(GONE) || defined(QUICK)
uniform float uGone;
#endif
#ifdef WORN
uniform float uWorn; uniform sampler2D uWear, uMark;      // uWear, red: scratches, green: dust and lint, blue: smudges and wipes, alpha: grain of a coat
vec4 wearTex = vec4(0.), wearFine = vec4(0.); float bare = 0., scuffs = 0., brush = 0., dustAt = 0.; vec3 upIn = vec3(0.);
#define SKIN (is_POWDER || is_MOULD || is_ROLL)
uniform sampler2D uGrain; vec2 lean_ = vec2(0.); int side_ = 2;      // the bumps of the skin, and from which side they are laid on
#endif
float fbm(vec3 p){ return n3(p)*.52+n3(p*2.03+3.1)*.27+n3(p*4.1+7.7)*.14+n3(p*8.3+1.3)*.07; }
vec3 bumped(vec3 n, float h){ vec3 x = dFdx(-vViewPosition), y = dFdy(-vViewPosition), a = cross(y,n), b = cross(n,x); float d = dot(x,a); vec3 r = abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b); float l = dot(r,r); return l > 1e-24 ? r*inversesqrt(l) : n; }
#ifdef CLOTH
vec2 slope = vec2(0.); float seen = 0., warp = .5;
// height of a plain weave: two sets of round threads, each going over and under the other. No gap is left between them.
vec2 threads(vec2 q){ vec2 s = mod(floor(q),2.)*2.-1., f = fract(q)-.5, a = sqrt(1.-3.4*f*f)*.62; return vec2(a.x+s.x*sin(PI*q.y)*.38, a.y-s.y*sin(PI*q.x)*.38); }
float cloth(vec2 q){ vec2 t = threads(q); return max(t.x,t.y); }
#endif
vec3 skyDir; float skyAmt, skyCos;
#ifdef GROOVES
vec3 groove; float grooved = 0.;
// Metal brushed in one direction mirrors a lamp as a long streak across the lines: the normal leans towards the lamp, but only across them
vec3 across(vec3 n, vec3 l, vec3 v){ if(grooved <= 0.) return n; vec3 h = l+v; h -= groove*dot(h,groove); h = normalize(h); return normalize(mix(n,h,grooved*smoothstep(0.,.5,dot(h,n)))); }
#endif
#ifdef RAIL
uniform float uRailZ[7]; uniform vec3 uRailC[28], uRailG; varying vec3 vRail;      // the rods: where each part stands on them, the colours of its face and of its back (middle, rim), and the light of the lamps
#endif
uniform vec4 uKin[6];      // the neighbours: before (middle and distance, rim), behind (the same). Then what shines in the middle of this part, and how far out it goes. Last: where the picture of the room holds the light that falls along the rods, from before and from behind
// one finger, once: arched ridges in an oval. x: how much grease, y: the ridges
vec2 finger(vec2 q, float turn, float px){ float c = cos(turn), s = sin(turn); q = mat2(c,s,-s,c)*q/vec2(.056,.076); float r = dot(q,q); if(r > 1.6) return vec2(0.); float a = length(q*vec2(1.,.72)+vec2(0.,.42)+(n3(vec3(q*2.3,turn*5.))-.5)*.55); float far_ = clamp(px*230.,0.,1.); return vec2(smoothstep(1.25,.55,r+n3(vec3(q*3.,7.))*.5), mix(smoothstep(-.35,.35,sin(a*62.)),.5,far_)); }
// depth below the outer skin of the shell, a square of 2 with corners of .4
float skin(){ vec2 q = abs(vPart.xy)-.60; return length(max(q,0.))+min(max(q.x,q.y),0.)-.40; }
#define LEFT (is_SHELL ? .14 : .5)
float deepIn(){ return is_SHELL ? smoothstep(-.0005,-.006,skin())*step(-1.70,vPart.z) : 0.; }
void skyRead(vec3 s){ s = s*2.-1.; skyAmt = clamp(length(s)*1.02,0.,1.)*uShade; skyAmt *= mix(1., uInner, deepIn());
  if(is_SHELL) skyAmt *= 1.-.985*step(vPart.z,-1.722)*step(-1.918,vPart.z)*step(skin(),.004);      // the body between the fins
  skyAmt = mix(skyAmt, is_MOVE ? .95*(1.-.72*smoothstep(.06,-.27,vPart.z)) : .93, uFree);      // a cone is a hollow, also when it stands free
  skyDir = normalize(normalMatrix*(s+1e-4)); skyCos = sqrt(1.-skyAmt); }
float skySees(vec3 d, float soft){ return smoothstep(skyCos-soft, skyCos+.02, dot(d, skyDir))*min(1., skyAmt*7.); }
float skyOpen(){      // what lies fully open needs no baked direction: its coarse steps would show in a long highlight
  float b = is_TURNED ? smoothstep(-.34,-.02,vPart.z)*.24 : 0.; return smoothstep(.62-b,.86-b,skyAmt);
}
float openSees(vec3 d, float soft){ return mix(skySees(d,soft), 1., skyOpen()); }
`;
const SLEEVE = /* glsl */`{ float u = vBake.x*14.*6.28318, v = pow(max(vBake.y,0.),1.35)*3300., a = sin(u+v), b = sin(u-v), far = clamp(max(fwidth(v),fwidth(u))*.40,0.,1.); float h = mix(max(abs(a)*step(0.,sin(u*.5)*sin(v*.5)),abs(b)*step(sin(u*.5)*sin(v*.5),0.)), .62, far); diffuseColor.rgb *= mix(.45,1.35,h); roughnessFactor += .12*(1.-h); high = h*.0011*(1.-far); }`;      // the sleeve of a cable
const SURFACE = /* glsl */`
float roughnessFactor = roughness, high = 0., mx = 0., mn = 0., tr = 0.; vec3 P = vPart;
#if defined(GONE) || defined(QUICK)      /* only what really dissolves: a graphics chip that finds a discard anywhere in a program works out every hidden point of that surface too */
if(is_GONE && uGone > 0.){ float g = smoothstep(.22,.78,n3(P*4.))*.62+fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.38; if(g < uGone*1.01) discard; }
#endif
{
#if defined(PATTERN) || defined(WEAVE) || defined(LAYERS)
  #ifdef PATTERN
  if(is_BRUSHED || is_TURNED || is_POWDER)
  #endif
  {
  float fine = n3(P*210.), h;
  #if defined(LAYERS)
    float ly = P.z*620.; h = mix(.5+.5*sin(ly)+(n3(vec3(P.xy*3.,floor(ly/6.2832)*.37))-.5)*.5, .5, clamp(fwidth(ly)*.45,0.,1.));      // one line for every layer of the print
  #elif defined(WEAVE)
    float u = (P.x+P.y)*95., v = (P.x-P.y)*95., su = abs(sin(u)), sv = abs(sin(v)); float far = clamp(fwidth(u)*.38,0.,1.); h = mix(sin(u)*sin(v) > 0. ? sv : su, .63, far);
    diffuseColor.rgb *= mix(vec3(.42,.5,.5), vec3(1.12,1.6,1.6), h);
  #else
    if(is_BRUSHED) h = n3(P*vec3(75.,75.,.9))*.6+n3(P*vec3(150.,150.,1.8)+5.)*.4+fine*.25;
    else if(is_TURNED) { float r = length(P.xy); h = n3(vec3(r*85.,P.z*3.,.37))*.6+n3(vec3(r*170.,P.z*3.,3.7))*.4+fine*.2; }
    else { float px = fwidth(P.x)+fwidth(P.y)+fwidth(P.z); h = mix(.5, n3(P*65.)*.6+fine*.4, smoothstep(.006,.0015,px)); if(uFree > .5) h = .5+(n3(P*150.)-.5)*.30*smoothstep(.0055,.0014,px)+(n3(P*340.)-.5)*.60*smoothstep(.0026,.0007,px); }
  #endif
  float scr, lg = n3(vec3(P.x*3.+P.z*.8,P.y*3.-P.z*.6,floor(P.z*2.)*.7)), sq = (P.z*1.7+P.y*.9+P.x*.7)*2.3+lg*.55, sw = abs(fract(sq)-.5), wd = min(fwidth(sq),.05), hair = smoothstep(.010+wd,.002,sw)*.010/(.010+wd)*smoothstep(.60,.72,n3(P*5.+3.))*smoothstep(.010,.002,fwidth(P.x)+fwidth(P.y)+fwidth(P.z)); scr = hair;      // long fine scratches from being carried around
  diffuseColor.rgb *= 1.+(n3(P*9.)-.5)*.10*uSurf.x-(1.-uFree)*.10*smoothstep(.60,.78,n3(P*2.1+6.))*uSurf.y;
  roughnessFactor = roughness-.08+.28*uSurf.z*uSurf.y+h*.16*uSurf.x-scr*.10*uSurf.y+uTune.x*.04;
  high = (h-.8*scr*uSurf.y)*.0012*uSurf.x*(1.-.72*uFree);
  if(is_TURNED) { float px = fwidth(P.x)+fwidth(P.y); vec2 a = finger(P.xy-vec2(-.60,-.70),.5,px), b = finger(P.xy-vec2(-.71,.66),-.9,px), c = finger(P.xy-vec2(.74,-.42),1.3,px); vec2 g = a.x > b.x ? a : b; g = c.x > g.x ? c : g; roughnessFactor += (.035+.150*g.y)*g.x*step(-.03,P.z)*(1.-uFree); }      // where it is held: on the face, beside the dial and near the button
  if(is_POWDER || is_BRUSHED) {      // every sharp edge has lost some of its coat
    vec3 vn = normalize(vNormal); float dn = length(fwidth(vn)), cv = dn/max(length(fwidth(vViewPosition)),1e-5), worn = smoothstep(14.,46.,cv)*smoothstep(.55,.20,dn)*smoothstep(.28,.80,n3(P*7.)*.7+n3(P*31.+3.)*.3)*step(.01,uSurf.y)*(1.-.6*uFree)*mix(.55,1.,metalness);
    if(is_POWDER) diffuseColor.rgb = mix(diffuseColor.rgb, max(diffuseColor.rgb,vec3(.40,.405,.41)), worn*.12);
    roughnessFactor = mix(roughnessFactor, .22, worn*.6); }
  }
#ifdef PATTERN
  else if(is_MOULD) { float px = fwidth(P.x)+fwidth(P.y)+fwidth(P.z), fine = n3(P*240.)*.6+n3(P*120.+5.)*.4, near_ = smoothstep(.012,.003,px); roughnessFactor = roughness+(fbm(P*4.3)-.45)*uSurf.z+(fine-.5)*.10*near_; high = fine*.0007*uSurf.x*near_; diffuseColor.rgb *= 1.+(n3(P*13.)-.5)*.16; }      // moulded: a fine skin like leather
  // the rubber around the cone: two fine lines left by the mould, and a gloss that changes from place to place
  else if(is_ROLL) { float r = length(P.xy), px = fwidth(r), a = (r-.6715)/max(.0016,px), b = (r-.7385)/max(.0016,px); roughnessFactor = roughness+(fbm(P*4.1)-.45)*uSurf.z+(fbm(P*17.)-.45)*.10; float line = exp(-a*a)+exp(-b*b); high = line*.0011*min(1.,.0016/px); diffuseColor.rgb *= 1.+.5*line*min(1.,.0016/px); }
  // ground steel: the finest rings around it, duller in long soft patches
  else if(is_GROUND) { float z = P.z*210., w = fwidth(z), ln = mix(.5, n3(vec3(z,.31,.77))*.6+n3(vec3(z*2.3,5.1,.2))*.4, smoothstep(.9,.25,w)); roughnessFactor = roughness+.07*smoothstep(.36,.72,fbm(P*vec3(7.,7.,1.9)))+(ln-.5)*.12*uSurf.x; diffuseColor.rgb *= 1.+(ln-.5)*.20*uSurf.x-.07*smoothstep(.45,.75,fbm(P*vec3(3.,3.,2.7)+4.)); }
  else if(is_LATHED) { float r = length(P.xy)*150., w = fwidth(r), ln = mix(.5, n3(vec3(r,P.z*3.,.37))*.6+n3(vec3(r*2.1,P.z*3.,3.7))*.4, smoothstep(.9,.25,w)); roughnessFactor = roughness+(ln-.5)*.22*uSurf.x+(fbm(P*3.1)-.4)*uSurf.z; diffuseColor.rgb *= 1.+(ln-.5)*.22*uSurf.x; }
  else if(is_GRAIN) roughnessFactor = roughness+(fbm(P*3.1)-.4)*uSurf.z;
  #ifdef QUICK
  if(is_BRAID) ${SLEEVE}
  #endif
#endif
#elif defined(BOARD)
  vec2 bu = P.xy/1.84+.5; vec3 bc = texture(uPcb, bu).rgb; diffuseColor.rgb = bc; mx = max(bc.r,max(bc.g,bc.b)), mn = min(bc.r,min(bc.g,bc.b));
#elif defined(BRAID)
  ${SLEEVE}
#elif defined(CLOTH)
  { vec2 q = mat2(.7071,.7071,-.7071,.7071)*P.xy*uSurf.y; float w = max(fwidth(q.x),fwidth(q.y)), e = max(.05,w*.5); seen = 1.-smoothstep(.30,.95,w);
    if(seen > 0.) { slope = vec2(cloth(q+vec2(e,0.))-cloth(q-vec2(e,0.)), cloth(q+vec2(0.,e))-cloth(q-vec2(0.,e)))/(2.*e)*seen; slope = mat2(.7071,-.7071,.7071,.7071)*slope; { vec2 t = threads(q); warp = mix(.5,smoothstep(-.10,.10,t.x-t.y),seen); } diffuseColor.rgb *= mix(1.,mix(.74,1.08,smoothstep(.10,.80,cloth(q))),seen); }
    {      // every thread is a bundle of fibres and a little different from the next one
      vec2 id = floor(q), f = fract(q)-.5; float over = step(.5,warp), one = fract(sin(dot(vec2(over > .5 ? id.x : id.y, over*7.+3.),vec2(12.9898,78.233)))*43758.5453), across_ = over > .5 ? f.x : f.y, along_ = over > .5 ? q.y : q.x, near_ = 1.-smoothstep(.10,.34,w), fib = n3(vec3(along_*.9,across_*22.+one*11.,one*13.));
      diffuseColor.rgb *= 1.+((one-.5)*.20+(fib-.5)*.42*near_)*seen; roughnessFactor = roughness+(fib-.5)*.26*near_; }
    diffuseColor.rgb *= .94+.12*n3(P*7.); roughnessFactor += (1.-seen)*.10+(fbm(P*4.)-.5)*.10; }
#elif defined(TAPE)
  float e = vBake.y, fx = vBake.x*15., fw = max(fwidth(fx),1.5*length(vec2(dFdx(fx),dFdy(fx)))), st = smoothstep(.112,.106,e), rim = step(1.5,vBake.x); tr = mix(smoothstep(.50-fw,.50+fw,abs(fract(fx)-.5)*2.), .48, clamp(fw*.9,0.,1.))*(1.-rim)*step(.02,vBake.x)*step(vBake.x,.98);
  diffuseColor.rgb = mix(vec3(.30,.066,.005), vec3(.80,.27,.055), tr); if(rim > .5){ float y = vBake.x-2.; diffuseColor.rgb = mix(vec3(.62,.24,.045), vec3(.95,.52,.20), smoothstep(.30,.42,y)*smoothstep(.70,.58,y)); }      // the edge shows the copper between two sheets
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.055,.24), st); tr *= 1.-st; roughnessFactor = roughness+st*.14+(fbm(P*vec3(3.,3.,6.))-.45)*.14; high = (.5+.5*cos(6.2832*fx))*(1.-rim)*(1.-st)*.0016*smoothstep(.20,.05,fw)+n3(vec3(vBake.x*1.7,e*9.,.4))*.0045*(1.-rim);      // round ridges: a sharp step breaks up into dots in the reflections
#elif defined(COB)
  // a yellow disc of phosphor over rows of small chips, on a white ceramic plate with two gold pads
  { float r = length(vLamp.xy), px = fwidth(r); tr = smoothstep(.0262+px,.0262-px,r); vec2 q = vLamp.xy/.0074+.5, e = abs(fract(q)-.5), w = fwidth(q); float seen = 1.-smoothstep(.25,.6,max(w.x,w.y)); high = 0.; mx = mix(1., smoothstep(.50,.36,max(e.x,e.y)), .30*seen);
    diffuseColor.rgb = mix(diffuseColor.rgb*mix(1.,.55,smoothstep(.0300,.0268,r)), vec3(.80,.47,.035)*mx, tr); float pad = smoothstep(.0062,.0052,length(vec2(abs(vLamp.x)-.0335,vLamp.y)*vec2(1.,.62))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.90,.60,.24), pad); mn = pad; roughnessFactor = mix(.45,.30,max(tr,pad)); }
#elif defined(FLEX)
  float fx = vBake.x*15., fw = fwidth(fx); tr = mix(smoothstep(.52-fw,.52+fw,fract(fx)), .48, clamp(fw,0.,1.)); diffuseColor.rgb = mix(vec3(.50,.15,.018), vec3(.93,.42,.12), tr);
#endif
if(is_INKED) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.63,.64), uNight*step(.119,P.z)*step(.76,length(P.xy)));      // the lettering of the front is filled with a light paint that shows in the dark
#ifdef WORN
if(is_WORN) {      // a machine that has travelled. Every point takes the wear picture from the side it faces
  upIn = normalize(vNormal)*normalMatrix; vec3 on = abs(upIn), pX = dFdx(P), pY = dFdy(P); int ax = on.z > max(on.x,on.y) ? 2 : on.x > on.y ? 0 : 1;
  #define SIDE(p) (ax == 2 ? (p).xy : ax == 0 ? (p).zy : (p).zx)
  vec2 at0 = vec2(.13,.29)*float(ax), gX0 = SIDE(pX), gY0 = SIDE(pY);
  if(is_MARKED) { float k = texture(uMark, P.xy/1.84+.5).r*step(.9,upIn.z); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24,.245,.25), k); roughnessFactor += .22*k; }
  if(SKIN) { vec4 g = textureGrad(uGrain, SIDE(P)*4.3+at0, gX0*4.3, gY0*4.3); side_ = ax; lean_ = (g.xy*2.-1.)*uSurf.x*.17; roughnessFactor += (g.z-.5)*.14*uSurf.x; diffuseColor.rgb *= 1.+(g.z-.5)*.16; }
  const mat2 AWAY = mat2(.819,.574,-.574,.819); vec2 at_ = vec2(.37,.61)*float(ax)+sign(dot(upIn,vec3(1.)))*.21; vec2 gX = SIDE(pX), gY = SIDE(pY);
  wearTex = textureGrad(uWear, SIDE(P)*.83+at_, gX*.83, gY*.83); wearFine = textureGrad(uWear, AWAY*SIDE(P)*2.9+at_, AWAY*gX*2.9, AWAY*gY*2.9);
  float near_ = smoothstep(.010,.002,length(gX)+length(gY)), hot = 0., grease = 0., arc = 0., keep = 1.-.55*uFree;
  // where hands and tools have been: around the screws, at the holes of the rods, around the dial
  if(is_SHELL) { float d = min(length(vec2(P.x-clamp(floor(P.x*2.+.5)*.5,-.5,.5),P.z+.09)), length(vec2(abs(P.x)-.5,P.z+1.80))); float s = step(.98,abs(P.y)); hot = smoothstep(.15,.03,d)*s; arc = smoothstep(.50,.80,n3(vec3(d*230.,atan(P.z+.09,P.x*2.)*2.4,3.)))*smoothstep(.050,.032,d)*s; }
  else { float d = length(abs(P.xy)-.745); hot = smoothstep(.20,.05,d)*step(on.x+on.y,1.); arc = smoothstep(.52,.80,n3(vec3(d*230.,P.x*22.,P.y*22.)))*smoothstep(.085,.050,d)*.6; }
  if(is_TURNED) { float r_ = length(P.xy), a_ = atan(P.y,P.x), by = smoothstep(.96,.75,r_)*smoothstep(.72,.735,r_); hot = max(hot,by*.75); arc = max(arc, smoothstep(.56,.78,n3(vec3(r_*250.,a_*2.6,5.)))*by*smoothstep(.35,.62,n3(vec3(a_*2.2,1.,8.)))); grease = by*(.35+.65*smoothstep(-.3,.7,-P.x)); }
  float patch_ = smoothstep(.34,.70,n3(P*2.3+4.)*.7+n3(P*6.)*.3);
  scuffs = clamp(wearTex.r*mix(.45+.75*patch_,1.7,hot)+wearFine.r*(.10+.30*patch_+.60*hot)*near_+arc*.55*near_, 0., 1.)*uWorn*keep;
  float smear = smoothstep(.05,.95,wearTex.b)+grease*.5*wearFine.b;
  if(is_PAPER) {
  roughnessFactor += (smear-.45)*.20; diffuseColor.rgb = mix(diffuseColor.rgb*(1.-.12*smear), vec3(.62,.61,.58), smoothstep(.30,.55,scuffs+wearFine.r*.35)*.8);      // where the print is scratched the paper shows
  } else if(is_BRUSHED || is_TURNED) {
  {      // the lines of the brush: long and thin, along the body, or around the middle on a turned face
    float over = is_TURNED ? length(P.xy) : ax == 0 ? P.y : ax == 1 ? P.x : P.x+P.y, along_ = is_TURNED ? abs(atan(P.y,P.x))*.010 : P.z*.0055;
    float oX = dFdx(over), oY = dFdy(over); brush = (textureGrad(uWear, vec2(along_,over*2.1), vec2(0.,oX*2.1), vec2(0.,oY*2.1)).a-.5)*.6+(textureGrad(uWear, vec2(along_*2.3+.4,over*.61), vec2(0.,oX*.61), vec2(0.,oY*.61)).a-.5)*.7; }
  roughnessFactor += (smear-.45)*(uSurf.z*.10+.055*keep)+(wearFine.b-.5)*.06*keep*near_+brush*.20*(1.-.5*uFree)+scuffs*.22+grease*.11; diffuseColor.rgb *= 1.+brush*.10-.26*scuffs-.025*smear-.12*grease*smear; high += (-scuffs*.0008+brush*.00014+(wearFine.a-.5)*.00010*near_)*uWorn;
  } else if(is_POWDER) {
  high = -scuffs*.00040*near_; roughnessFactor += (smear-.45)*.12*keep+(wearFine.b-.5)*.08*near_+scuffs*.05;
  { vec3 vn = normalize(vNormal); float dn = length(fwidth(vn)), cv = dn/max(length(fwidth(vViewPosition)),1e-5), edge_ = smoothstep(25.,70.,cv)*smoothstep(.55,.20,dn)*smoothstep(.998,.985,max(on.x,max(on.y,on.z))); bare = smoothstep(.46,.86,edge_*(.10+.75*wearTex.b+.55*wearFine.g)+hot*.16+scuffs*.42)*keep*uWorn; }      // the coat has come off the sharp edges in small chips, and where a scratch goes deep
  diffuseColor.rgb = mix(diffuseColor.rgb*(1.+.9*scuffs), vec3(.34,.345,.35), bare*.8); roughnessFactor = mix(roughnessFactor,.30,bare); high -= bare*.0005*near_;
  } else if(is_MOULD) {
  high -= scuffs*.0003*near_; roughnessFactor += (smear-.45)*.16-scuffs*.10; diffuseColor.rgb += vec3(.030)*scuffs*step(max(diffuseColor.r,diffuseColor.b),.2);
  } else {
  roughnessFactor += (smear-.45)*.10*keep*step(.05,roughness)+scuffs*.12; diffuseColor.rgb *= 1.-.10*scuffs; high -= scuffs*.00025*near_;
  }
  // dust settles on what faces up; it is laid on after the baked light is known, because it stays in closed corners too
  dustAt = smoothstep(.30,.98,upIn.x)*.62*uWorn*(1.-.75*uFree);
  if(is_SHELL) { float wall = step(.98,abs(P.y)), d = min(length(vec2(P.x-clamp(floor(P.x*2.+.5)*.5,-.5,.5),P.z+.09)), length(vec2(abs(P.x)-.5,P.z+1.80))); vec2 q = abs(vec2(P.z+.53,P.x-.10))-vec2(.33,.25); float rim = length(max(q,0.)); dustAt = max(dustAt, wall*max(.85*smoothstep(.040,.026,d), step(P.y,0.)*smoothstep(.026,.003,rim)*mix(.55,1.,step(.34,P.x)))); }      // around the screws and along the socket panel
  roughnessFactor = clamp(roughnessFactor,.05,1.);
}
#endif
}
`;
const METAL = /* glsl */`
float metalnessFactor = metalness;
#ifdef BOARD
metalnessFactor = smoothstep(.30,.40,(mx-mn)/max(mx,.001));
#endif
#ifdef COB
metalnessFactor = mn;
#endif
#if defined(FLEX) || defined(TAPE)
metalnessFactor = tr*.85;
#endif
#ifdef WORN
if(is_POWDER) metalnessFactor = mix(metalnessFactor, 1., bare);
#endif
`;
const NORMAL = /* glsl */`
#ifdef FLEX
if(dot(normal, vViewPosition) < 0.) normal = -normal;
#endif
#ifdef BOARD
{ vec3 t = texture(uPcbN, P.xy/1.84+.5).xyz*2.-1.; if(abs(dot(normal, normalize(normalMatrix*vec3(0,0,1))))>.9) normal = normalize(normal+normalMatrix*vec3(t.xy*.85,0.)); }
#else
if(high != 0.) normal = bumped(normal, high);
#ifdef LENS
${PRISM}
#endif
#ifdef WORN
if(SKIN && is_WORN) { vec3 g = side_ == 2 ? vec3(lean_,0.) : side_ == 0 ? vec3(0.,lean_.y,lean_.x) : vec3(lean_.y,0.,lean_.x); g = normalMatrix*g; normal = normalize(normal-(g-normal*dot(g,normal))); }
#endif
#ifdef CLOTH
{ vec3 g = normalMatrix*vec3(slope*mix(.24,.17,uFree)*uSurf.x,0.); vec3 n0 = normal, eye = normalize(vViewPosition); normal = normalize(normal-(g-normal*dot(g,normal)));
  // a thread shines along its sides: the two directions of the weave change places as the cone turns away
  vec3 a = normalize(normalMatrix*vec3(.7071,.7071,0.)), b = normalize(normalMatrix*vec3(-.7071,.7071,0.)); a = normalize(a-n0*dot(a,n0)); b = normalize(b-n0*dot(b,n0)); float sa = 1.-pow(dot(a,eye),2.), sb = 1.-pow(dot(b,eye),2.); diffuseColor.rgb *= mix(1., mix(sa*.86,sb*1.16,warp)*1.12, uSurf.x*.85); }
#endif
#endif
#ifdef GROOVES
if(is_BRUSHED) { groove = normalMatrix*vec3(0.,0.,1.); grooved = .46; }
else { groove = normalMatrix*vec3(-vPart.y,vPart.x,0.); grooved = .50*smoothstep(.02,.12,length(vPart.xy)); }
{ float gv = length(groove); vec3 g0 = groove-normal*dot(groove,normal); float gs = length(g0)/max(gv,1e-4); grooved *= smoothstep(.5,.9,gs)*min(1.,uSurf.x*2.2)*(1.-.5*uFree); groove = g0/max(length(g0),1e-4); }      // no lines on the sides that are cut across them
#endif
vec3 inner = vec3(0.);
if(is_BIG) { vec2 bq = vec2(vBake.x*.5, 1.-vBake.y), be = 1.1/vec2(textureSize(uBake,0)); skyRead((texture(uBake,bq+be*vec2(1.,.4)).rgb+texture(uBake,bq+be*vec2(-.4,1.)).rgb+texture(uBake,bq+be*vec2(-1.,-.4)).rgb+texture(uBake,bq+be*vec2(.4,-1.)).rgb)*.25);      // the picture stores its colours at half size: one reading alone shows steps
  if(uNight > 0.) inner = pow(texture(uBake, vec2(vBake.x*.5+.5, 1.-vBake.y)).rgb, vec3(3.))*8.; }      // what glows on the device lights its neighbours at night only
// at the edge of a triangle smaller than a pixel these are read outside of it and can be negative: pow() of that gave coloured specks on phones
else { skyRead(clamp(vSky,0.,1.)); vec3 glowIn = clamp(vGlow,0.,1.); inner = glowIn*glowIn*glowIn*8.; }
if(uFree > 0.) skyDir = normalize(mix(skyDir, normal, uFree));
#ifdef FLEX
skyAmt = .9; skyCos = .2; skyDir = normalize(normalMatrix*vec3(sign(vPart.x),.0,0.));      // between two parts, open to the side
#endif
#ifdef TAPE
skyAmt = .92*(.22+.78*smoothstep(0.,.26,vBake.y)); skyCos = sqrt(1.-skyAmt); skyDir = normalize(normalMatrix*vec3(sign(vPart.x)*.55,0.,0.)+nonPerturbedNormal*.65);      // open to the side it hangs on, dark where it goes into its plug
#endif
#ifdef WORN
if(is_WORN) { float shut = smoothstep(.72,.24,skyAmt)*(1.-uFree), a = max(dustAt, shut*.22*uWorn);
  if(is_TURNED) { float r_ = length(P.xy); a = max(a, .80*smoothstep(.757,.733,r_)*smoothstep(.722,.730,r_)*step(P.z,.13)); }      // the groove around the dial
  float film = a*smoothstep(.05,.70,wearTex.g*.35+wearFine.g*.65)*.36, grains = a*smoothstep(.62,.92,max(wearTex.g,wearFine.g*.9)); float dust = clamp(film+grains*.85,0.,.9);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34,.325,.30), dust); roughnessFactor = mix(roughnessFactor, 1., dust); metalnessFactor *= 1.-dust; }
#endif
if(is_SHELL) { float d = skin(); inner += vec3(1.,.72,.42)*(1.8+8.4*uInner)*smoothstep(-.002,-.014,d)*step(-.047,d)*step(vPart.z,-.3)*step(-1.70,vPart.z); }
`;

// Surfaces that differ only a little share one program: which pattern a surface has (uPat) and what comes with it (uHas, one bit each) are numbers there, not a text of its own. A processor needs half a second to build a program, and there were eighty.
// A compiler works out both sides of a short branch, so what costs much goes into a program of its own, even if few surfaces need it: the shell, the turned face, and everything with a long text. There these questions are answered while it is built; what tells a part from the same part lying loose on its page stays a number
const BITS = ['SMALL', 'BIG', 'KIN', 'SPILL', 'SHELL', 'MOVE', 'FINS', 'MARKED', 'INKED', 'LETTER', 'PAPER', 'WALL', 'GONE', 'BRAID', 'GLASS'], LINES = ['BRUSHED', 'LATHED'], PATS = ['GRAIN', 'POWDER', 'MOULD', 'ROLL', 'GROUND', ...LINES, 'TURNED'], NEAR = {TURNED: ['KIN'], FLEX: ['KIN'], BOARD: ['KIN'], CLOTH: ['KIN'], COB: ['KIN', 'SPILL']}, ALONE = Array.from({length: 6}, () => new THREE.Vector4()), TEXT = {};
// The first picture would have to wait for eleven of these programs. So there are two more, quick ones, for all that the closed device shows: metal with lines, and the rest. They answer every question while they draw and go round the lamps in a loop. That is two texts to build instead of eleven, and short ones, but they take a fifth longer to draw. So each surface that can wears one of them first, and changes to its own program as soon as that is built (settle). Labels, cables, the glass and the frames on the wall cover so little of the screen that they keep it. The picture is the same
const ALONG = ['TURNED', 'PAPER', 'WALL', 'GONE', 'BRAID', 'GLASS'], QUICK = {LINES: ['SMALL', 'BIG', 'KIN', 'SHELL', 'WALL', ...LINES, 'TURNED'], REST: ['SMALL', 'BIG', 'KIN', 'SHELL', 'FINS', 'INKED', 'PAPER', 'GONE', 'BRAID', 'GLASS', 'GRAIN', 'POWDER', 'MOULD', 'GROUND']};
/** The program a surface belongs to: its name, what is defined in it, the answers in its text (is_...), and the numbers of this one surface. */
function family({WEAR, ...defs}, quick) {
  const names = Object.keys(defs), lines = LINES.some(k => defs[k]), all = quick && QUICK[lines || defs.TURNED ? 'LINES' : 'REST'], own = names.filter(k => all ? !all.includes(k) : ALONG.includes(k) || k !== 'SHELL' && !BITS.includes(k) && !PATS.includes(k)), many = !own.length; if (all && !many) return null;
  const open = all || (many ? BITS.filter(k => k !== 'SHELL' && !ALONG.includes(k)) : own.flatMap(k => NEAR[k] || [])), kept = all ? ['QUICK'] : many ? names.filter(k => k === 'SHELL') : names.filter(k => !open.includes(k));
  if (many || names.some(k => PATS.includes(k))) kept.push('PATTERN'); if (lines || defs.TURNED) kept.push('GROOVES'); if (many || WEAR) kept.push('WORN');
  const bit = (k, i) => `#define is_${k} ${open.includes(k) ? `((uHas&${1 << i}) != 0)` : !!defs[k]}\n`, pat = (k, i) => `#define is_${k} ${!many ? !!defs[k] : (all ? all.includes(k) : LINES.includes(k) === lines && k !== 'TURNED') ? `(uPat == ${i + 1})` : false}\n`;
  return {own, key: kept.sort().join(), kept: Object.fromEntries(kept.map(k => [k, 1])), ask: BITS.map(bit).join('') + PATS.map(pat).join('') + `#define is_WORN ${many ? '(uWorn > 0.)' : true}\n`, has: BITS.reduce((n, k, i) => defs[k] ? n | 1 << i : n, 0), pat: PATS.findIndex(k => defs[k]) + 1, worn: +WEAR || 0};
}

/** Adds the baked light and the surface pattern to a standard material. */
let BEGIN = null, MAPS = null;      // the lamps' part of the shader text: the same for all materials, so it is put together once
export function patch(m, options) {
  let {defs = {}, shade = {value: 1}, inner = {value: 1}, glow = 1, bake = null, gone = null, free = {value: 0}, emit = [0, 0, 0], surf = [1, 0, 0, 0], kin = null, rail = null, wall = null} = options;
  if (gone) defs = {...defs, GONE: 1}; if (wall) defs = {...defs, WALL: 1};
  if (phone) return lean(m, shared, SOFT, {...options, defs});
  const its = family(defs), base = m.defines; let key, ask; const wear = f => { ({key, ask} = f); m.defines = {...base, ...f.kept}; }, {has, pat, worn} = its; wear(its); m.customProgramCacheKey = () => 'dev' + key;
  const first = hasty && !options.free && m.type === 'MeshStandardMaterial' && m.side === THREE.FrontSide && family(defs, true);
  if (first) {      // one program is one only if three.js itself adds nothing to it either: so for now all of them have a picture (a white point), and none is what it calls opaque
    const {map, alphaTest, blending, blendSrc, blendDst} = m; wear(first); m.map ??= WHITE; m.alphaTest = 0; if (!m.transparent) { m.blending = THREE.CustomBlending; if (!alphaTest) { m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; } }
    if (its.own.every(k => k === 'TURNED')) { m.userData.own = {kind: [its.key, m.transparent, !!map, alphaTest].join(), twin: () => patch(new THREE.MeshStandardMaterial({map, alphaTest, transparent: m.transparent}), options)}; m.userData.settle = () => { delete m.userData.settle; wear(its); m.map = map; m.alphaTest = alphaTest; if (!m.transparent) Object.assign(m, {blending, blendSrc, blendDst}); m.needsUpdate = true; }; }
  }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, {uHas: {value: has}, uPat: {value: pat}, uWorn: {value: worn}, uKin: {value: kin || ALONE}, uShade: shade, uInner: inner, uGlowP: {value: glow}, uBake: {value: bake}, ...(gone ? {uGone: gone} : {}), uFree: free, uEmitK: {value: new THREE.Vector3(...emit)}, uSurf: {value: new THREE.Vector4(...surf)}, ...rail, ...wall}); m.userData.u = s.uniforms;
    if (TEXT[key]) { [s.vertexShader, s.fragmentShader] = TEXT[key]; return; }
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
${ask}      varying vec3 vPart; varying vec3 vSky; varying vec3 vGlow; uniform int uHas; uniform vec2 uPush; attribute vec2 aMove, aBake; attribute vec3 aSky, aGlow; float stroke = 0.;      // a shape without one of these gives zeros
      #if defined(FLEX) || defined(BRAID) || defined(TAPE) || defined(QUICK)
      varying vec2 vBake;
      #endif
      #ifdef RAIL
      varying vec3 vRail;
      #endif
      #if defined(LENS) || defined(COB)
      varying vec3 vLamp; uniform float uBulb[19]; uniform vec2 uBulbAt[19];
      #endif
      #if defined(WALL) || defined(QUICK)
      varying vec3 vWorld;
      #endif`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      if(is_MOVE) { stroke = mix(uPush.x, uPush.y, smoothstep(.20,.64,length(position.xy))); objectNormal.xy -= normalize(position.xy+1e-5)*aMove.y*stroke*objectNormal.z; }`).replace('#include <begin_vertex>', `#include <begin_vertex>
      if(is_MOVE) { float half_ = 4.*aMove.x*(1.-aMove.x); transformed.xy += normalize(position.xy+1e-5)*half_*stroke*.32; transformed.z -= half_*abs(stroke)*.25;      // the roll follows with its crest, and flattens as it is stretched
        transformed.z += aMove.x*stroke; }      // the middle goes first, the rim of the cone follows, the outside of the rubber stays
      #ifdef RAIL
      vRail = (instanceMatrix*vec4(position,1.)).xyz;
      #endif
      vPart = position; vSky = normal*.46+.5; vGlow = vec3(0.);
      #if defined(WALL) || defined(QUICK)
      vWorld = (modelMatrix*vec4(position,1.)).xyz;
      #endif
      if(is_SMALL) { vSky = aSky; vGlow = aGlow; }
      #if defined(FLEX) || defined(BRAID) || defined(TAPE) || defined(QUICK)
      vBake = aBake;
      #else
      if(is_BIG) vSky = vec3(aBake,0.);
      #endif
      #if defined(LENS) || defined(COB)
      vLamp = vec3(0.); for(int i = 0; i < 19; i++) if(distance(position.xy,uBulbAt[i]) < .14) vLamp = vec3(position.xy-uBulbAt[i],uBulb[i]);
      #endif`);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + ask + HEAD + '\n#ifdef GROOVES\n#define LEAN(n,l) across(n,l,geometryViewDir)\n#else\n#define LEAN(n,l) n\n#endif\n').replace('#include <envmap_physical_pars_fragment>', '#include <envmap_physical_pars_fragment>\n' + ROOM).replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + LAMP_PARS).replace('#include <roughnessmap_fragment>', SURFACE).replace('#include <metalnessmap_fragment>', METAL).replace('#include <normal_fragment_maps>', NORMAL);
    const begin = BEGIN ??= THREE.ShaderChunk.lights_fragment_begin
      .replace(/RectAreaLight rectAreaLight;[\s\S]*?#pragma unroll_loop_end/, () => LAMPS)
      .replace(/(getPointLightInfo\([^;]*;)/, '$1 directLight.color *= skySees(directLight.direction, .30);')
      .replace(/(getSpotLightInfo\([^;]*;)/, '$1 directLight.color *= skySees(directLight.direction, .40);');
    const maps = MAPS ??= THREE.ShaderChunk.lights_fragment_maps
      .replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/, 'iblIrradiance += roomSoft( mix(skyDir, geometryNormal, skyAmt) );')
      .replace(/radiance \+= getIBLRadiance\( geometryViewDir, geometryNormal, material.roughness \);/, `
        vec3 rd = reflect(-geometryViewDir, geometryNormal); float vis = openSees(rd, .25+material.roughness*.9);
        radiance += roomGloss( geometryViewDir, LEAN(geometryNormal, geometryViewDir), material.roughness )*mix(skyAmt*LEFT, 1., vis);
        if(uFree > .5){ vec3 rr = reflect(-geometryViewDir, geometryNormal); vec2 at_ = -vViewPosition.xy/vViewPosition.z; float b = rr.y*.8+rr.x*.4+at_.y*3.4+at_.x*2.1; radiance *= mix(1., .56+.70*smoothstep(-.30,.38,b)*(1.-.45*smoothstep(.55,1.05,b)), metalnessFactor); }      // a part by itself on a page: a large soft lamp above and a dark floor below, so that metal looks like metal
        if(is_KIN && uFree < .5){      // the part before and the part behind: their mirror image where the room is hidden, and their colour on what faces them
          vec3 axis = normalize(normalMatrix*vec3(0.,0.,1.)); vec3 lp = vec3(dot(rd,normalize(normalMatrix*vec3(1.,0.,0.))),dot(rd,normalize(normalMatrix*vec3(0.,1.,0.))),dot(rd,axis)); float up = step(0.,lp.z), nz = dot(geometryNormal,axis);
          for(int i = 0; i < 2; i++){ vec4 mid = uKin[i*2], rim = uKin[i*2+1]; if(mid.w <= 0.) continue; float s = i == 0 ? 1. : -1., gap = max(mid.w-s*vPart.z,.03), open_ = smoothstep(.05,1.1,mid.w); vec3 E = textureLod(envMap, i == 0 ? uKin[5].xy : uKin[5].zw, 0.).rgb*envMapIntensity*mix(.25,.9,open_);
            float blur = .06+material.roughness*gap*.9; vec2 h = vPart.xy+lp.xy/max(abs(lp.z),.05)*gap; float in_ = smoothstep(.96+blur,.96-blur,max(abs(h.x),abs(h.y)))*step(0.,s*lp.z); vec3 c = mix(rim.rgb,mid.rgb,smoothstep(.70+blur,.70-blur,length(h)));
            radiance = mix(radiance, max(radiance*.30,c*E*2.0), in_*(1.-.40*vis)*(1.-material.roughness*.45));
            iblIrradiance += mix(rim.rgb,mid.rgb,.62)*E*PI*max(0.,s*nz)*.85/(1.+gap*gap*1.4)*smoothstep(1.02,.80,max(abs(vPart.x),abs(vPart.y))); }
          float far_ = length(vPart.xy), k = smoothstep(uKin[4].w-.02,uKin[4].w+.05,far_)*exp(-max(0.,far_-uKin[4].w)*3.2)*smoothstep(-.1,.75,dot(lp.xy,-vPart.xy)/max(far_,1e-3))*step(-.20,vPart.z); if(uKin[4].w > 0.){ radiance += uKin[4].rgb*k*(1.-material.roughness*.5); iblIrradiance += uKin[4].rgb*k*.5; } }      // a ring or a plate around something that shines carries its colour
        #ifdef RAIL
        {      // a rod mirrors the part it runs towards, as it is lit now: the red speaker, the lamps, the board
          vec3 lp = vec3(dot(rd,normalize(normalMatrix*vec3(1.,0.,0.))),dot(rd,normalize(normalMatrix*vec3(0.,1.,0.))),dot(rd,normalize(normalMatrix*vec3(0.,0.,1.)))); float s = lp.z > 0. ? 1. : -1., gap = 1e3; int at = -1; for(int i = 0; i < 7; i++){ float g = (uRailZ[i]-vRail.z)*s; if(g > .03 && g < gap){ gap = g; at = i; } }
          if(at >= 0){ vec2 h = vRail.xy+lp.xy/max(abs(lp.z),.04)*gap; float blur = .05+material.roughness*gap*.6, in_ = smoothstep(.97+blur,.97-blur,max(abs(h.x),abs(h.y)))*smoothstep(3.2,.4,gap), r = length(h), mid = smoothstep(.68+blur,.68-blur,r); int c = at*4+(s > 0. ? 2 : 0);
            vec3 seen = mix(uRailC[c+1],uRailC[c],mid)*roomSoft(-s*(normalMatrix*vec3(0.,0.,1.)))*RECIPROCAL_PI*1.9; if(at == 4 && s < 0.) seen += uRailG*smoothstep(.66+blur,.66-blur,r); radiance = mix(radiance,seen,in_*.92); } }
        #endif`);
    // light that bounces between the parts: closed places are a little brighter than their opening alone, more so on bright material
    f = f.replace('#include <lights_fragment_begin>', begin).replace('#include <lights_fragment_maps>', maps).replace('#include <aomap_fragment>', `
      { vec3 al = mix(diffuseColor.rgb, vec3(.6), metalnessFactor*.5); vec3 ao = skyAmt/(1.-al*(1.-skyAmt)*.85); reflectedLight.indirectDiffuse *= ao; }
      #ifdef FLEX
      reflectedLight.indirectDiffuse *= 2.2; reflectedLight.indirectDiffuse += diffuseColor.rgb*uBounce;      // the lit floor shines back on a ribbon in the dark
      #endif
      #ifdef TAPE
      reflectedLight.indirectDiffuse *= 1.5; reflectedLight.indirectDiffuse += diffuseColor.rgb*uBounce*skyAmt;
      #endif
`)
      .replace('#include <opaque_fragment>', `
      #ifdef BOARD
      { float wire = texture(uWire, vPart.xy/1.84+.5).r; for(int i=0;i<3;i++){ float r = distance(vPart.xy,uPulse[i].xy)-uPulse[i].z; float k = uPulse[i].w*wire*(exp(-r*r*60.)*3.4+step(r,0.)*exp(r*2.2)*1.3); outgoingLight = mix(outgoingLight,vec3(1.,.20,.0),clamp(k,0.,1.)*(1.-uNight))+vec3(1.,.50,.14)*k*mix(.12,1.,uNight); } }      // a press sends light along the wires, and only there
      #endif
      if(uFree > .5){ float l = max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); outgoingLight /= metalnessFactor > .5 ? 1.+max(0.,l-mix(.34,.16,uNight))*mix(1.7,3.8,uNight) : 1.+max(0.,l-.8)*.8; float e = 1.-abs(dot(normalize(vViewPosition),normal)); outgoingLight *= 1.-(1.-uNight)*(.10+.42*e*e); outgoingLight += mix(vec3(0.),vec3(.50,.56,.62),uNight)*e*e*e*.10; }      // loose pieces stand close to the lamps: no burnt-out metal, and a thin edge of light in the dark
      else if(metalnessFactor > .5){ vec3 r = max(outgoingLight-totalEmissiveRadiance,0.); float l = max(r.r,max(r.g,r.b)), k = mix(1.25,.42,uNight), o = max(l-k,0.); outgoingLight = totalEmissiveRadiance+r*(min(l,k)+o/(1.+o/k))/max(l,1e-4); }      // a lamp's reflection in metal stays below what glows: only real lights have a halo, and the brushing stays visible in the bright places
      outgoingLight += inner*uNight*uGlowK*uGlowP+uEmitK
      #ifdef COB
      *vLamp.z*mix(.10, (.45+1.1*exp(-dot(vLamp.xy,vLamp.xy)*2600.))*mx, tr)
      #endif
      ;
      #ifdef DISH
      { vec3 at = vec3(9.); for(int i = 0; i < 19; i++){ vec2 d = vPart.xy-uBulbAt[i]; if(dot(d,d) < dot(at.xy,at.xy)) at = vec3(d,uBulb[i]); } vec3 nd = normalize(normal*normalMatrix), eye = normalize(vViewPosition*normalMatrix), go = reflect(-eye,nd), to = normalize(vec3(-at.xy,-.012-vPart.z+.022));
        outgoingLight += vec3(1.,.93,.80)*at.z*step(length(at.xy),.12)*(.075*max(dot(nd,to),0.)+1.5*pow(max(dot(go,to),0.),14.))*mix(.6,1.,uNight)+vec3(.80,.82,.84)*(.025+.12*pow(max(nd.y*.5+.5,0.),3.))*uNight*step(length(at.xy),.12); }      // the mirror of an opened lamp shows its own chip, and a little of the room
      #endif
      if(is_SPILL) { vec3 nd = normalize(normal*normalMatrix); if(nd.z > .2){ float s = 0.; for(int i = 0; i < 19; i++){ vec2 d = uBulbAt[i]-vPart.xy; float l = length(d); s += uBulb[i]*exp(-max(l-.100,0.)*20.)*max(.45+dot(nd.xy,d/max(l,1e-4))*2.4,.05); } outgoingLight += (diffuseColor.rgb*1.6+.012)*vec3(1.,.88,.70)*s*mix(.45,1.,uNight); } }      // the lamps light the plate around them
      if(is_LETTER && uFree > .5) outgoingLight *= mix(1.15,mix(.38,.13,uNight),smoothstep(.13,.20,max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))));      // printed letters: dark on bright metal, light on dark metal
      if(metalnessFactor > .5 && uFree < .5) { vec3 m = diffuseColor.rgb; float tint = max(m.r,max(m.g,m.b))-min(m.r,min(m.g,m.b)); outgoingLight += m*uNight*(.4+.6*skyAmt)*(.030+.30*tint+.045*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.)); }      // the dark studio is not black: metal keeps its colour
      if(is_SHELL && uCharge > 0.){ float d = skin(); outgoingLight += vec3(1.,.30,.045)*uCharge*(.8+10.*smoothstep(.008,-.02,d))*(.42+1.0*exp(-pow(min(abs(vPart.x),abs(vPart.y)),2.)*3.2-pow((vPart.z+1.05)/.62,2.)*1.3))*smoothstep(.0096,.006,d)*step(-1.70,vPart.z)*mix(.8,1.,uNight); }      // charging: the walls of the slots and what lies behind them glow
      outgoingLight = min(outgoingLight, vec3(24.));
      #include <opaque_fragment>`);
    f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= clamp(skyAmt*1.25,0.,1.);\n#endif\nif(is_FINS || is_SHELL) { vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition); float aa = dot(px,px), bb = dot(py,py), ab = dot(px,py), dot_ = sqrt(max((aa+bb)*.5-sqrt((aa-bb)*(aa-bb)*.25+ab*ab),1e-12)); vec3 along = normalize(normalMatrix*vec3(0.,0.,1.)); float apart = .034*length(cross(along,normalize(vViewPosition)))/dot_, calm = (1.-smoothstep(3.5,7.,apart))*smoothstep(-.95,-.75,dot(normalize(vNormal),along)); if(!is_FINS) { calm *= step(vPart.z,-1.921); material.specularColor *= 1.-.92*calm; material.diffuseColor *= 1.-.92*calm; } vec2 q = max(abs(vPart.xy)-.6,0.)*sign(vPart.xy); normal = normalize(mix(normal,normalize(normalMatrix*vec3(q+1e-5,0.)),calm)); material.roughness = mix(material.roughness,.55,calm); skyAmt = mix(skyAmt,.30,calm); skyCos = sqrt(1.-skyAmt); skyDir = normalize(mix(skyDir,normal,calm)); }\n{ vec3 nx = dFdx(normal), ny = dFdy(normal); float a2 = material.roughness*material.roughness; material.roughness = pow(a2*a2+min(.15*(dot(nx,nx)+dot(ny,ny)),.04),.25); }');      /* fine bumps smaller than a point of the screen make the metal a little duller instead of glittering (Tokuyoshi and Kaplanyan) */      /* fins at the back that stand less than about four points apart on the screen are drawn as one even surface: single faces broke up into dashes */      // the lacquer has nothing to mirror in a closed device
    s.fragmentShader = f.replace('#include <dithering_fragment>', `
      #if defined(WALL) || defined(QUICK)
      if(is_WALL) { gl_FragColor.rgb *= mix(.92,uWallDim*1.25,uWallNight); vec3 q = vWorld-uHeat.xyz; gl_FragColor.rgb *= 1.+uHeat.w*exp(-dot(q,q)*1.5)*mix(.5,3.,uWallNight); }
      #endif
      ${SOFT}
      #if defined(WALL) || defined(QUICK)
      if(is_WALL) gl_FragColor.a = 1.-smoothstep(0.,.8,uWallBare);
      #endif
      #ifndef LENS
      if(is_GLASS) gl_FragColor.a = .42;
      #endif`); TEXT[key] = [s.vertexShader, s.fragmentShader];
  };
  return m;
}

export function make(name, kind, {mark, bake, shade, night, inner, glow = 1, shell, gone, free, kin, rail, spill, wall}) {
  const [c, metal, rough, pat, ...s] = M[name], e = EMIT[name], m = new ((name === 'cloth' || name === 'pla') && !phone ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({metalness: metal, roughness: rough, envMapIntensity: 1}); if (name === 'cloth' && !phone) { m.clearcoat = .22; m.clearcoatRoughness = .36; m.specularIntensity = .5; } if (name === 'pla' && !phone) m.specularIntensity = .35;      // black plastic stays black in the bright studio
  m.color.setRGB(...c, THREE.LinearSRGBColorSpace);
  if (pat === 'FLEX' || free && name === 'tin') m.side = THREE.DoubleSide;
  if (free && name === 'alu') s[1] = .2;
  const defs = {[kind]: 1}; if (pat) defs[pat] = 1; if (name === 'ink') defs.INKED = 1; if (free && (name === 'ink' || name === 'print')) defs.LETTER = 1; if (name === 'rib') defs.FINS = 1; if (WORN[name]) defs.WEAR = WORN[name].toFixed(2); if (mark && name === 'chip') defs.MARKED = 1; if (kin) defs.KIN = 1; if (rail) defs.RAIL = 1; if (spill && !phone) defs.SPILL = 1; if (free && name === 'tin' && !phone) defs.DISH = 1; if (shell) defs.SHELL = 1; if (['edge', 'cloth', 'cap', 'trim', 'tube', 'spider'].includes(name)) defs.MOVE = 1; if (kind === 'PLAIN') delete defs.PLAIN;
  patch(m, {defs, shade, inner, glow, bake, gone, free, kin, rail, wall, surf: [...s, 0, 0, 0, 0].slice(0, 4), emit: e ? e[0].map(v => v * e[night ? 2 : 1]) : undefined});
  m.userData.emit = e; m.name = name; return m;
}
/** A plain surface for small things. set: as for MeshStandardMaterial or MeshPhysicalMaterial. */
export function simple(set) {
  if (!phone) return new (set.clearcoat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)(set);
  const {clearcoat, ...rest} = set; return lean(new THREE.MeshStandardMaterial(rest), shared, SOFT, {});
}
/** Lamp colours follow the light mode. power: 0 when the device is unplugged. */
export function setNight(mats, k, power = 1) { shared.uNight.value = k; for (const m of mats) if (m.name === 'print') m.color.setRGB(.10 + .42 * k, .105 + .43 * k, .112 + .44 * k, THREE.LinearSRGBColorSpace); /* engraved with a laser: darker than the bright metal by day, paler than the dark metal by night */ else if (m.userData.emit && m.userData.u) { const [c, a, b] = m.userData.emit; m.userData.u.uEmitK.value.set(...c).multiplyScalar((a + (b - a) * k) * power); } }

/** Clear glass: shows its reflections and dims what is behind. */
export function glass(lens, shade, free) {
  const m = new THREE.MeshStandardMaterial({color: 0x000000, roughness: lens ? .10 : .05, metalness: 0, transparent: true, depthWrite: false}); m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation;
  patch(m, {defs: {GLASS: 1, ...(lens ? {LENS: 1} : {})}, shade, free}); if (!lens && !phone) return m; const was = m.onBeforeCompile;
  m.onBeforeCompile = s => { was(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    #ifdef LENS
    float clear_ = 1.; if(uFree < .5) ${INSIDE}
    else {      // taken out of the device there is no reflector behind it: clear glass, dark where the rim turns away, with a bright line inside that edge
      float r = length(vLamp.xy), px = max(fwidth(r),1e-5), rim = smoothstep(.080,.1045,r), line = smoothstep(.0035+px,.0,abs(r-.0985)), side = dot(vLamp.xy/max(r,1e-4), vec2(.76,.65)); vec3 q = refract(-normalize(vViewPosition), normal, .667), back = getIBLRadiance(q,q,.12);
      clear_ = clamp(.10+.62*rim*rim+.10*(1.-smoothstep(.046,.050,r)),0.,.8); outgoingLight = outgoingLight*mix(.55,1.25,uNight)+back*(.05+.26*rim)*mix(.55,.8,uNight)+line*back*(.35+1.5*max(side,0.))*mix(1.,1.5,uNight); }
    #include <opaque_fragment>
    gl_FragColor.a = uFree < .5 ? 1. : clear_;
    #else
    #include <opaque_fragment>
    gl_FragColor.a = .42;
    #endif`); };
  if (!phone) m.customProgramCacheKey = () => 'glass'; return m;
}
