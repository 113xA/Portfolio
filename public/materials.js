// Surfaces of the live device. Same numbers as the Blender file, on top of three.js' standard material.
// Every point knows which way it is open to the room (baked), so the studio lights can be hidden from it at any angle of the device.
import * as THREE from 'three';

// colour, metal, roughness, then: pattern, strength, wear, change of gloss
const M = {
  alu: [[.70, .71, .72], 1, .30, 'BRUSHED', .7, 1, .16], face: [[.70, .71, .72], 1, .28, 'TURNED', .4, 1, .16], alu2: [[.62, .635, .65], 1, .24, 'GRAIN', .5, 0, .08],
  dark: [[.035, .038, .042], .85, .40, 'POWDER', .9, .8, .16], steel: [[.72, .73, .74], 1, .12], titan: [[.50, .485, .465], 1, .25, 'POWDER', .55, .9, .16],
  rubber: [[.012, .012, .013], 0, .62], chip: [[.022, .023, .026], 0, .48], ceram: [[.46, .36, .25], 0, .4], tin: [[.82, .82, .80], 1, .22], gold: [[.95, .66, .30], 1, .22],
  copper: [[.93, .47, .26], 1, .22], rib: [[.03, .032, .036], .9, .36], red: [[.80, .012, .006], 0, .38, 'WEAVE', 1.6, .5, .08], redm: [[.85, .02, .012], 1, .26],
  btn: [[.85, .02, .012], .3, .3], lamp: [[1, 1, 1], 0, .4], dot: [[1, 1, 1], 0, .4], led: [[.9, .5, .2], 0, .4], ink: [[.02, .022, .025], 0, .5], print: [[.62, .64, .66], 0, .5],
  glow: [[.9, .9, .9], 0, .5], label: [[.03, .032, .036], 0, .30], cable: [[.015, .015, .017], 0, .42], pcb: [[.8, .8, .8], 0, .34, 'BOARD'], flex: [[.55, .17, .02], 0, .26, 'FLEX'], pla: [[.50, .50, .49], 0, .52, 'LAYERS', .8, 0, .05],
};
// light the material gives by itself: colour, by day, by night
const EMIT = {btn: [[1, .03, .01], .12, 5], lamp: [[1, .93, .82], 9, 16], dot: [[1, .60, .22], 7, 7], led: [[1, .52, .16], 3, 26], glow: [[1, .97, .92], .1, .1]};
// very bright points are pressed together before the edges are smoothed, and pulled apart again in the last pass
export const SOFT = 'gl_FragColor.rgb /= 1.+max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));';
export const shared = {uNoise: {value: null}, uNight: {value: 0}, uBounce: {value: 0}, uGlowK: {value: .34}, uPcb: {value: null}, uPcbN: {value: null}, uTune: {value: new THREE.Vector4(1, 1, 1, 1)}, uLens: {value: new THREE.Vector4(0, 0, 0, 0)}, uSlice: {value: new THREE.Vector4(0, 0, 0, 99)},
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

const HEAD = /* glsl */`
uniform highp sampler3D uNoise; uniform float uNight, uBounce, uGlowK, uShade, uInner, uGlowP, uGone, uCut, uFree; uniform vec3 uEmitK; uniform vec4 uSurf, uTune, uLens, uSlice; uniform highp mat3 normalMatrix;
varying vec3 vPart; varying vec3 vSky; varying vec3 vGlow; varying vec2 vBake;
#ifdef BIG
uniform sampler2D uBake;
#endif
#ifdef BOARD
uniform sampler2D uPcb, uPcbN; uniform vec4 uPulse[3];
#endif
#ifdef LENS
uniform float uBulb[19]; uniform vec2 uBulbAt[19];
#endif
float n3(vec3 p){ return texture(uNoise, p/16.).r; }
float fbm(vec3 p){ return n3(p)*.52+n3(p*2.03+3.1)*.27+n3(p*4.1+7.7)*.14+n3(p*8.3+1.3)*.07; }
vec3 bumped(vec3 n, float h){ vec3 x = dFdx(-vViewPosition), y = dFdy(-vViewPosition), a = cross(y,n), b = cross(n,x); float d = dot(x,a); return normalize(abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b)); }
vec3 skyDir; float skyAmt, skyCos;
// depth below the outer skin of the shell, a square of 2 with corners of .4
float skin(){ vec2 q = abs(vPart.xy)-.60; return length(max(q,0.))+min(max(q.x,q.y),0.)-.40; }
float deepIn(){
#ifdef SHELL
  #define LEFT .14
  return smoothstep(-.0005,-.006,skin())*step(-1.70,vPart.z);
#else
  #define LEFT .5
  return 0.;
#endif
}
void skyRead(vec3 s){ s = s*2.-1.; skyAmt = clamp(length(s)*1.02,0.,1.)*uShade; skyAmt *= mix(1., uInner, deepIn());
#ifdef SHELL
  skyAmt *= 1.-.985*step(vPart.z,-1.722)*step(-1.918,vPart.z)*step(skin(),.004);      // the body between the fins
#endif
  skyAmt = mix(skyAmt, .93, uFree); skyDir = normalize(normalMatrix*(s+1e-4)); skyCos = sqrt(1.-skyAmt); }
float skySees(vec3 d, float soft){ return smoothstep(skyCos-soft, skyCos+.02, dot(d, skyDir))*min(1., skyAmt*7.); }
`;
const SURFACE = /* glsl */`
float roughnessFactor = roughness, high = 0., mx = 0., mn = 0., tr = 0., rim_ = 0.; vec3 P = vPart;
if(uGone > 0.){ float g = smoothstep(.22,.78,n3(P*4.))*.62+fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.38; if(g < uGone*1.01) discard; }      // the rest of the device dissolves while a chapter is open
bool inside_ = uCut < .5 && uLens.z > 1. && distance(gl_FragCoord.xy,uLens.xy) < uLens.z;
#ifndef FLEX
if(!gl_FrontFacing && (!inside_ || uSlice.w > 90.)) discard;      // back faces only serve as the cut faces of a section
#endif
if(inside_ && dot(-vViewPosition,uSlice.xyz) > uSlice.w) discard;      // seen from the side, the lens shows a section through the middle of the parts
if(uCut > .5 && uLens.z > 1. && vViewPosition.z < uLens.w){ float d = distance(gl_FragCoord.xy,uLens.xy)-uLens.z, w = uLens.z*.012+1.; if(d < 0.) discard; rim_ = exp(-d*d/(w*w))+.10*exp(-d/(w*7.)); }      // the lens: looks through the near side of the shell
{
#if defined(BRUSHED) || defined(TURNED) || defined(POWDER) || defined(WEAVE) || defined(LAYERS)
  float fine = n3(P*210.), h;
  #if defined(BRUSHED)
    h = n3(P*vec3(75.,75.,.9))*.6+n3(P*vec3(150.,150.,1.8)+5.)*.4+fine*.25;
  #elif defined(TURNED)
    float r = length(P.xy); h = n3(vec3(r*85.,P.z*3.,.37))*.6+n3(vec3(r*170.,P.z*3.,3.7))*.4+fine*.2;
  #elif defined(LAYERS)
    float ly = P.z*620.; h = mix(.5+.5*sin(ly)+(n3(vec3(P.xy*3.,floor(ly/6.2832)*.37))-.5)*.5, .5, clamp(fwidth(ly)*.45,0.,1.));      // one line for every layer of the print
  #elif defined(WEAVE)
    float u = (P.x+P.y)*95., v = (P.x-P.y)*95., su = abs(sin(u)), sv = abs(sin(v)); float far = clamp(fwidth(u)*.38,0.,1.); h = mix(sin(u)*sin(v) > 0. ? sv : su, .63, far);
    diffuseColor.rgb *= mix(vec3(.42,.5,.5), vec3(1.12,1.6,1.6), h);
  #else
    h = n3(P*65.)*.6+fine*.4;
  #endif
  float s1 = smoothstep(.80,.86,n3(vec3(P.x*17.+P.y*5.,P.y*.5,P.z*.6))), s2 = smoothstep(.80,.86,n3(vec3(P.x*.4,P.y*14.+P.z*6.,P.z*.5+3.))), scr = max(s1,s2)*smoothstep(.012,.002,fwidth(P.x)+fwidth(P.y)+fwidth(P.z));
  float smudge = smoothstep(.42,.66,fbm(P*2.6));
  roughnessFactor = roughness-.08+smudge*uSurf.z*uSurf.y+h*.16*uSurf.x-scr*.10*uSurf.y+uTune.x*.04;
  high = (h-.8*scr*uSurf.y)*.0012*uSurf.x*(1.-.72*uFree);
#elif defined(GRAIN)
  roughnessFactor = roughness+(fbm(P*3.1)-.4)*uSurf.z;
#elif defined(BOARD)
  vec2 bu = P.xy/1.84+.5; vec3 bc = texture(uPcb, bu).rgb; diffuseColor.rgb = bc; mx = max(bc.r,max(bc.g,bc.b)), mn = min(bc.r,min(bc.g,bc.b));
#elif defined(FLEX)
  float fx = vBake.x*15., fw = fwidth(fx); tr = mix(smoothstep(.52-fw,.52+fw,fract(fx)), .48, clamp(fw,0.,1.)); diffuseColor.rgb = mix(vec3(.50,.15,.018), vec3(.93,.42,.12), tr);
#endif
}
`;
const METAL = /* glsl */`
float metalnessFactor = metalness;
#ifdef BOARD
metalnessFactor = smoothstep(.30,.40,(mx-mn)/max(mx,.001));
#endif
#ifdef FLEX
metalnessFactor = tr*.85;
#endif
`;
const NORMAL = /* glsl */`
#ifdef FLEX
if(dot(normal, vViewPosition) < 0.) normal = -normal;
#endif
#ifdef BOARD
{ vec3 t = texture(uPcbN, P.xy/1.84+.5).xyz*2.-1.; if(abs(dot(normal, normalize(normalMatrix*vec3(0,0,1))))>.9) normal = normalize(normal+normalMatrix*vec3(t.xy*.45,0.)); }
#else
if(high != 0.) normal = bumped(normal, high);
#endif
#ifdef BIG
skyRead(texture(uBake, vec2(vBake.x*.5, 1.-vBake.y)).rgb); vec3 inner = pow(texture(uBake, vec2(vBake.x*.5+.5, 1.-vBake.y)).rgb, vec3(3.))*8.;
#else
skyRead(vSky); vec3 inner = pow(vGlow, vec3(3.))*8.;
#endif
if(uFree > 0.) skyDir = normalize(mix(skyDir, normal, uFree*.8));
#ifdef FLEX
skyAmt = .9; skyCos = .2; skyDir = normalize(normalMatrix*vec3(sign(vPart.x),.0,0.));      // between two parts, open to the side
#endif
#ifdef SHELL
{ float d = skin(); inner += vec3(1.,.72,.42)*(1.8+8.4*uInner)*smoothstep(-.002,-.014,d)*step(-.047,d)*step(vPart.z,-.3)*step(-1.70,vPart.z); }
#endif
`;

/** Adds the baked light and the surface pattern to a standard material. */
export function patch(m, {defs = {}, shade = {value: 1}, inner = {value: 1}, glow = 1, bake = null, gone = {value: 0}, free = {value: 0}, cut = 0, emit = [0, 0, 0], surf = [1, 0, 0, 0]}) {
  m.defines = {...m.defines, ...defs}; m.customProgramCacheKey = () => 'dev' + JSON.stringify(defs);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, {uShade: shade, uInner: inner, uGlowP: {value: glow}, uBake: {value: bake}, uGone: gone, uFree: free, uCut: {value: cut}, uEmitK: {value: new THREE.Vector3(...emit)}, uSurf: {value: new THREE.Vector4(...surf)}});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vPart; varying vec3 vSky; varying vec3 vGlow; varying vec2 vBake;
      #ifdef SMALL
      attribute vec3 aSky; attribute vec3 aGlow;
      #endif
      #if defined(BIG) || defined(FLEX)
      attribute vec2 aBake;
      #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vPart = position; vBake = vec2(0.); vSky = normal*.46+.5; vGlow = vec3(0.);
      #ifdef SMALL
      vSky = aSky; vGlow = aGlow;
      #endif
      #if defined(BIG) || defined(FLEX)
      vBake = aBake;
      #endif`);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <roughnessmap_fragment>', SURFACE).replace('#include <metalnessmap_fragment>', METAL).replace('#include <normal_fragment_maps>', NORMAL);
    const begin = THREE.ShaderChunk.lights_fragment_begin
      .replace(/RE_Direct_RectArea\( rectAreaLight/, 'rectAreaLight.color *= skySees(normalize(rectAreaLight.position-geometryPosition), .45);\n\t\tRE_Direct_RectArea( rectAreaLight')
      .replace(/(getPointLightInfo\([^;]*;)/, '$1 directLight.color *= skySees(directLight.direction, .30);')
      .replace(/(getSpotLightInfo\([^;]*;)/, '$1 directLight.color *= skySees(directLight.direction, .40);');
    const maps = THREE.ShaderChunk.lights_fragment_maps
      .replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/, 'iblIrradiance += getIBLIrradiance( normalize(mix(skyDir, geometryNormal, skyAmt)) );')
      .replace(/radiance \+= getIBLRadiance\( geometryViewDir, geometryNormal, material.roughness \);/, `
        vec3 rd = reflect(-geometryViewDir, geometryNormal); float vis = skySees(rd, .25+material.roughness*.9);
        radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness )*mix(skyAmt*LEFT, 1., vis);`);
    // light that bounces between the parts: closed places are a little brighter than their opening alone, more so on bright material
    f = f.replace('#include <lights_fragment_begin>', begin).replace('#include <lights_fragment_maps>', maps).replace('#include <aomap_fragment>', `
      { vec3 al = mix(diffuseColor.rgb, vec3(.6), metalnessFactor*.5); vec3 ao = skyAmt/(1.-al*(1.-skyAmt)*.85); reflectedLight.indirectDiffuse *= ao; }
      #ifdef FLEX
      reflectedLight.indirectDiffuse *= 2.2; reflectedLight.indirectDiffuse += diffuseColor.rgb*uBounce;      // the lit floor shines back on a ribbon in the dark
      #endif
`)
      .replace('#include <opaque_fragment>', `
      #ifdef BOARD
      { vec2 e = texture(uPcbN, vPart.xy/1.84+.5).xy*2.-1.; float line = smoothstep(.05,.35,length(e)); for(int i=0;i<3;i++){ float r = distance(vPart.xy,uPulse[i].xy)-uPulse[i].z; outgoingLight += vec3(1.,.56,.20)*uPulse[i].w*(exp(-r*r*90.)*(.10+2.6*line)+step(r,0.)*exp(r*2.6)*.55*line); } }
      #endif
      if(uFree > .5){ float l = max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); outgoingLight /= metalnessFactor > .5 ? 1.+max(0.,l-.16)*mix(1.2,3.8,uNight) : 1.+max(0.,l-.8)*.8; float e = 1.-abs(dot(normalize(vViewPosition),normal)); outgoingLight *= 1.-(1.-uNight)*(.10+.42*e*e); outgoingLight += mix(vec3(0.),vec3(.50,.56,.62),uNight)*e*e*e*.10; }      // loose pieces stand close to the lamps: no burnt-out metal, and a thin edge of light in the dark
      outgoingLight += inner*uNight*uGlowK*uGlowP+uEmitK+vec3(1.,.56,.22)*rim_*1.9; if(uCut > .5 && uLens.z > 1. && distance(gl_FragCoord.xy,uLens.xy) < uLens.z) outgoingLight = outgoingLight*2.8+(diffuseColor.rgb+.05)*vec3(1.,.72,.46)*.17; if(inside_) { outgoingLight = outgoingLight*mix(1.7,3.4,uNight)+diffuseColor.rgb*vec3(1.,.74,.48)*.10; if(!gl_FrontFacing && uSlice.w < 90.) outgoingLight = mix(vec3(.95,.40,.10),diffuseColor.rgb*1.6,.35)*(.34+.30*step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/7.))); } outgoingLight = min(outgoingLight, vec3(24.));
      #include <opaque_fragment>`);
    s.fragmentShader = f.replace('#include <dithering_fragment>', SOFT); m.userData.u = s.uniforms;
  };
  return m;
}

export function make(name, kind, {bake, shade, night, inner, glow = 1, shell, gone, free, cut}) {
  const [c, metal, rough, pat, ...s] = M[name], e = EMIT[name], m = new THREE.MeshStandardMaterial({metalness: metal, roughness: rough, envMapIntensity: 1}); m.color.setRGB(...c, THREE.LinearSRGBColorSpace);
  if (!cut) m.side = THREE.DoubleSide;
  if (free && name === 'alu') s[1] = .2;
  const defs = {[kind]: 1}; if (pat) defs[pat] = 1; if (shell) defs.SHELL = 1; if (kind === 'PLAIN') delete defs.PLAIN;
  patch(m, {defs, shade, inner, glow, bake, gone, free, cut, surf: [...s, 0, 0, 0, 0].slice(0, 4), emit: e ? e[0].map(v => v * e[night ? 2 : 1]) : undefined});
  m.userData.emit = e; m.name = name; return m;
}
/** Lamp colours follow the light mode. */
export function setNight(mats, k) { shared.uNight.value = k; for (const m of mats) if (m.userData.emit && m.userData.u) { const [c, a, b] = m.userData.emit; m.userData.u.uEmitK.value.set(...c).multiplyScalar(a + (b - a) * k); } }

/** Clear glass: shows its reflections and dims what is behind. */
export function glass(lens, shade, gone, cut, free) {
  const m = new THREE.MeshStandardMaterial({color: 0x000000, roughness: lens ? .04 : .05, metalness: 0, transparent: true, depthWrite: false}); m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation;
  patch(m, {defs: {GLASS: 1, ...(lens ? {LENS: 1} : {})}, shade, gone, cut, free}); const was = m.onBeforeCompile;
  m.onBeforeCompile = s => { was(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    #ifdef LENS
    float lampOn = 0., core = 0.;
    { vec3 v = normalize(vViewPosition), q = refract(-v, normal, .667); float rim = pow(1.-abs(dot(v,normal)),2.); outgoingLight += getIBLRadiance(-q, -q, .25)*(.30+.5*rim)*mix(.25,1.,skyAmt);
      for(int i=0;i<19;i++){ float r = distance(vPart.xy,uBulbAt[i]); if(r < .14){ lampOn = uBulb[i]; core = exp(-r*r*420.); } } outgoingLight = outgoingLight*(1.+3.*lampOn)+lampOn*(vec3(1.,.70,.40)*.34+vec3(1.,.84,.62)*core*9.); }
    #include <opaque_fragment>
    gl_FragColor.a = .28+.5*lampOn*core;
    #else
    #include <opaque_fragment>
    gl_FragColor.a = .42;
    #endif`); };
  m.customProgramCacheKey = () => 'glass' + lens; return m;
}
