// The surfaces of the device on phones: one small shader for all of them, instead of one large one for each. What tells the materials apart are numbers, not text, so the phone has to build it only a few times.
// The light is the same picture of the room and the same baked openings as in materials.js; left out are the finest scratches and grains, which a phone cannot show.
import * as THREE from './lib/three.module.min.js';
import {PRISM, INSIDE} from './lens.js?v=04cbe981c5';

const PATTERN = {BRUSHED: 1, TURNED: 2, BRAID: 3, TAPE: 4, FLEX: 5, CLOTH: 6, WEAVE: 7, LATHED: 2, POWDER: 8, MOULD: 8, ROLL: 8};
const blank = (() => { const t = new THREE.DataTexture(new Uint8Array([200, 200, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();

const VERTEX_HEAD = /* glsl */`#include <common>
varying vec3 vPart, vSky, vGlow; varying vec2 vBake; attribute vec3 aSky, aGlow; attribute vec2 aBake, aMove; uniform vec2 uPush; uniform vec4 uKind; float stroke;
#if defined(LENS) || defined(COB)
varying vec3 vLamp; uniform float uBulb[19]; uniform vec2 uBulbAt[19];
#endif
`;

const FRAGMENT = /* glsl */`
#define STANDARD
uniform vec3 diffuse, emissive; uniform float roughness, metalness, opacity; varying vec3 vViewPosition;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <normal_pars_fragment>
varying vec3 vPart, vSky, vGlow; varying vec2 vBake; uniform highp mat3 normalMatrix; uniform highp sampler3D uNoise; uniform sampler2D uWear, uBake;
uniform float uCharge, uNight, uBounce, uGlowK, uShade, uInner, uGlowP, uFree; uniform vec3 uEmitK; uniform vec4 uSurf, uTune, uKin[4];
uniform vec4 uKind;      // 0: ways of baking (0 none, 1 in the points, 2 in a picture), 1: pattern, 2: wear, 3: 1 the shell, 2 moves, 3 has no neighbours
#ifdef BOARD
uniform sampler2D uPcb, uPcbN, uWire; uniform vec4 uPulse[3];
#endif
#if defined(LENS) || defined(COB)
varying vec3 vLamp; vec3 lampN = vec3(0.);
#endif
uniform sampler2D uGrain;
#ifdef GONE
uniform float uGone;
#endif
#if NUM_SPOT_LIGHTS > 0
struct SpotLight { vec3 position; vec3 direction; vec3 color; float distance; float decay; float coneCos; float penumbraCos; }; uniform SpotLight spotLights[NUM_SPOT_LIGHTS];
#endif
vec2 threads(vec2 q){ vec2 s = mod(floor(q),2.)*2.-1., f = fract(q)-.5, a = sqrt(1.-3.4*f*f)*.62; return vec2(a.x+s.x*sin(PI*q.y)*.38, a.y-s.y*sin(PI*q.x)*.38); }
float cloth(vec2 q){ vec2 t = threads(q); return max(t.x,t.y); }
void main() {
  vec4 diffuseColor = vec4(diffuse, opacity);
  #include <map_fragment>
  #include <color_fragment>
  vec3 P = vPart; float rough = roughness, metal = metalness, pat = uKind.y; vec3 totalEmissiveRadiance = emissive;
  #ifdef GONE      /* only what really dissolves: with a discard in it the chip of a phone cannot leave out hidden points */
  if(uGone > 0.){ float g = smoothstep(.22,.78,texture(uNoise,P*.25).r)*.62+fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.38; if(g < uGone*1.01) discard; }
  #endif
  #include <normal_fragment_begin>
  vec3 eye = normalize(vViewPosition), axis = normalize(normalMatrix*vec3(0.,0.,1.)), groove = vec3(0.), emitK = uEmitK; float grooved = 0.;
  #ifdef LENS
  ${PRISM}
  #endif
  #ifdef COB
  { float r = length(vLamp.xy), px = fwidth(r), on = smoothstep(.0262+px,.0262-px,r); vec2 q = abs(fract(vLamp.xy/.0074+.5)-.5), w = fwidth(vLamp.xy/.0074); float dies = mix(1.,smoothstep(.50,.36,max(q.x,q.y)),.30*(1.-smoothstep(.25,.6,max(w.x,w.y)))); diffuseColor.rgb = mix(diffuseColor.rgb*mix(1.,.55,smoothstep(.0300,.0268,r)),vec3(.80,.47,.035)*dies,on); emitK *= vLamp.z*mix(.10,(.45+1.1*exp(-r*r*2600.))*dies,on); }
  #endif
  #ifdef BOARD
  { vec2 bu = P.xy/1.84+.5; vec3 c = texture(uPcb,bu).rgb, t = texture(uPcbN,bu).xyz*2.-1.; float mx = max(c.r,max(c.g,c.b)), mn = min(c.r,min(c.g,c.b)); diffuseColor.rgb = c; metal = smoothstep(.30,.40,(mx-mn)/max(mx,.001)); if(abs(dot(normal,axis)) > .9) normal = normalize(normal+normalMatrix*vec3(t.xy*.45,0.)); }
  #else
  vec3 upIn = normal*normalMatrix, on = abs(upIn);
  if(uKind.z > 0.){      // wear: one picture, from the side the point faces
    vec2 at_ = on.z > max(on.x,on.y) ? P.xy : on.x > on.y ? P.zy : P.zx; vec4 w = texture(uWear, at_*.83+.37); float keep = 1.-.55*uFree, scuff = clamp(w.r*.75,0.,1.)*uKind.z*keep, smear = smoothstep(.05,.95,w.b)-.45, dust = smoothstep(.30,.98,upIn.x)*.62*uKind.z*(1.-.75*uFree)*smoothstep(.05,.70,w.g)*.45;
    rough += smear*uSurf.z*.35+scuff*.18; diffuseColor.rgb *= 1.-.20*scuff*metal; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34,.325,.30), dust); rough = mix(rough,1.,dust); metal *= 1.-dust;
  }
  if(pat == 1. || pat == 2.){      // brushed along the body, or turned around the middle
    vec2 q = pat == 1. ? vec2(P.z*.0055, (on.x > on.y ? P.y : P.x)*2.1) : vec2(.3, length(P.xy)*2.1); float far = smoothstep(.02,.004,fwidth(q.y)), b = (texture(uWear,q).a-.5)*far; rough += .05+b*.22; diffuseColor.rgb *= 1.+b*.16;
    groove = pat == 1. ? axis : normalMatrix*vec3(-P.y,P.x,0.); float gv = length(groove); vec3 g0 = groove-normal*dot(groove,normal); float gl = length(g0); grooved = .48*smoothstep(.5,.9,gl/max(gv,1e-4))*(1.-.5*uFree)*min(1.,uSurf.x*2.2); if(pat == 2.) grooved *= smoothstep(.02,.12,length(P.xy)); groove = g0/max(gl,1e-4);
  } else if(pat == 3.){ float u = vBake.x*87.96, v = pow(max(vBake.y,0.),1.35)*3300., a = sin(u+v), b = sin(u-v), far = clamp(max(fwidth(v),fwidth(u))*.40,0.,1.), s = sin(u*.5)*sin(v*.5), h = mix(max(abs(a)*step(0.,s),abs(b)*step(s,0.)),.62,far); diffuseColor.rgb *= mix(.45,1.35,h); rough += .12*(1.-h); }
  else if(pat == 4.){ float e = vBake.y, fx = vBake.x*15., fw = fwidth(fx), st = smoothstep(.112,.106,e), rim = step(1.5,vBake.x), tr = mix(smoothstep(.50-fw,.50+fw,abs(fract(fx)-.5)*2.),.48,clamp(fw*.9,0.,1.))*(1.-rim)*step(.02,vBake.x)*step(vBake.x,.98); diffuseColor.rgb = mix(vec3(.30,.066,.005),vec3(.80,.27,.055),tr); if(rim > .5){ float y = vBake.x-2.; diffuseColor.rgb = mix(vec3(.62,.24,.045),vec3(.95,.52,.20),smoothstep(.30,.42,y)*smoothstep(.70,.58,y)); } diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.012,.055,.24),st); rough += st*.14; metal = tr*(1.-st)*.85; }
  else if(pat == 5.){ float fx = vBake.x*15., fw = fwidth(fx), tr = mix(smoothstep(.52-fw,.52+fw,fract(fx)),.48,clamp(fw,0.,1.)); diffuseColor.rgb = mix(vec3(.50,.15,.018),vec3(.93,.42,.12),tr); metal = tr*.85; if(dot(normal,vViewPosition) < 0.) normal = -normal; }
  else if(pat == 6.){ vec2 q = mat2(.7071,.7071,-.7071,.7071)*P.xy*uSurf.y; float w = max(fwidth(q.x),fwidth(q.y)), e = max(.05,w*.5), seen = 1.-smoothstep(.30,.95,w), warp = .5;
    if(seen > 0.){ vec2 slope = mat2(.7071,-.7071,.7071,.7071)*vec2(cloth(q+vec2(e,0.))-cloth(q-vec2(e,0.)),cloth(q+vec2(0.,e))-cloth(q-vec2(0.,e)))/(2.*e)*seen; vec2 t = threads(q); warp = mix(.5,smoothstep(-.10,.10,t.x-t.y),seen); diffuseColor.rgb *= mix(1.,mix(.74,1.08,smoothstep(.10,.80,max(t.x,t.y))),seen); vec3 g = normalMatrix*vec3(slope*mix(.24,.17,uFree)*uSurf.x,0.); normal = normalize(normal-(g-normal*dot(g,normal))); }
    vec3 a = normalize(normalMatrix*vec3(.7071,.7071,0.)), b = normalize(normalMatrix*vec3(-.7071,.7071,0.)); float sa = 1.-pow(dot(a,eye),2.), sb = 1.-pow(dot(b,eye),2.); diffuseColor.rgb *= mix(1.,mix(sa*.86,sb*1.16,warp)*1.12,uSurf.x*.85); rough += (1.-seen)*.10; }
  else if(pat == 7.){ float u = (P.x+P.y)*95., v = (P.x-P.y)*95., h = mix(sin(u)*sin(v) > 0. ? abs(sin(v)) : abs(sin(u)),.63,clamp(fwidth(u)*.38,0.,1.)); diffuseColor.rgb *= mix(vec3(.42,.5,.5),vec3(1.12,1.6,1.6),h); }
  else if(pat == 8.){ int ax = on.z > max(on.x,on.y) ? 2 : on.x > on.y ? 0 : 1; vec4 g = texture(uGrain, (ax == 2 ? P.xy : ax == 0 ? P.zy : P.zx)*4.3+.13*float(ax)); vec2 l = (g.xy*2.-1.)*uSurf.x*.17; rough += (g.z-.5)*.14*uSurf.x; diffuseColor.rgb *= 1.+(g.z-.5)*.16; vec3 b = normalMatrix*(ax == 2 ? vec3(l,0.) : ax == 0 ? vec3(0.,l.y,l.x) : vec3(l.y,0.,l.x)); normal = normalize(normal-(b-normal*dot(b,normal))); }
  #endif
  // how far this point is open to the room, and to which side: baked
  vec3 sky = vSky, glowIn = vGlow; if(uKind.x == 2.){ vec2 q = vec2(vBake.x*.5,1.-vBake.y), e = 1.1/vec2(textureSize(uBake,0)); sky = (texture(uBake,q+e*vec2(1.,.4)).rgb+texture(uBake,q-e*vec2(1.,.4)).rgb)*.5; if(uNight > 0.) glowIn = texture(uBake,q+vec2(.5,0.)).rgb; }
  sky = clamp(sky,0.,1.)*2.-1.; glowIn = clamp(glowIn,0.,1.); vec3 inner = glowIn*glowIn*glowIn*8.; float open = clamp(length(sky)*1.02,0.,1.)*uShade, left = .5;
  if(uKind.w == 1.){ vec2 q = abs(P.xy)-.60; float d = length(max(q,0.))+min(max(q.x,q.y),0.)-.40; left = .14; open *= mix(1.,uInner,smoothstep(-.0005,-.006,d)*step(-1.70,P.z)); open *= 1.-.985*step(P.z,-1.722)*step(-1.918,P.z)*step(d,.004); inner += vec3(1.,.72,.42)*(1.8+8.4*uInner)*smoothstep(-.002,-.014,d)*step(-.047,d)*step(P.z,-.3)*step(-1.70,P.z); }
  float skyAmt = mix(open,.93,uFree); vec3 skyDir = normalize(normalMatrix*(sky+1e-4)); if(uFree > 0.) skyDir = normalize(mix(skyDir,normal,uFree*.8));
  if(pat == 5.){ skyAmt = .9; skyDir = normalize(normalMatrix*vec3(sign(P.x),0.,1e-3)); } else if(pat == 4.){ skyAmt = .92*(.22+.78*smoothstep(0.,.26,vBake.y)); skyDir = normalize(normalMatrix*vec3(sign(P.x)*.55,0.,0.)+normal*.65); }
  float skyCos = pat == 5. ? .2 : sqrt(max(0.,1.-skyAmt)); rough = clamp(rough+uTune.x*.04,.05,1.);
  // the light of the room
  vec3 lean = normal; if(grooved > 0.){ vec3 h = eye-groove*dot(eye,groove); h = normalize(h); lean = normalize(mix(normal,h,grooved*smoothstep(0.,.5,dot(h,normal)))); }
  vec3 rd = reflect(-eye,normal), irr = getIBLIrradiance(normalize(mix(skyDir,normal,skyAmt))), rad = getIBLRadiance(eye,lean,rough); float soft_ = .25+rough*.9, vis = mix(smoothstep(skyCos-soft_,skyCos+.02,dot(rd,skyDir))*min(1.,skyAmt*7.),1.,smoothstep(.62,.86,skyAmt)); rad *= mix(skyAmt*left,1.,vis);
  if(uKind.w < 3. && uFree < .5){      // the part before and the part behind show in this one
    vec3 lp = rd*normalMatrix; float nz = dot(normal,axis), s = lp.z >= 0. ? 1. : -1.; vec3 E = irr*RECIPROCAL_PI;
    for(int i = 0; i < 2; i++){ vec4 mid = uKin[i*2]; if(mid.w <= 0.) continue; vec3 rim = uKin[i*2+1].rgb; float side = i == 0 ? 1. : -1., gap = max(mid.w-side*P.z,.03); vec3 e = E*mix(.25,.9,smoothstep(.05,1.1,mid.w));
      if(side == s){ float blur = .06+rough*gap*.9; vec2 h = P.xy+lp.xy/max(abs(lp.z),.05)*gap; float in_ = smoothstep(.96+blur,.96-blur,max(abs(h.x),abs(h.y))); rad = mix(rad,max(rad*.35,mix(rim,mid.rgb,smoothstep(.70+blur,.70-blur,length(h)))*e*1.5),in_*(1.-.55*vis)*(1.-rough*.45)); }
      irr += mix(rim,mid.rgb,.62)*e*PI*max(0.,side*nz)*.85/(1.+gap*gap*1.4)*smoothstep(1.02,.80,max(abs(P.x),abs(P.y))); } }
  float nv = clamp(dot(normal,eye),0.,1.); vec4 r_ = rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a004 = min(r_.x*r_.x,exp2(-9.28*nv))*r_.x+r_.y; vec2 fab = vec2(-1.04,1.04)*a004+r_.zw;
  vec3 f0 = mix(vec3(.04),diffuseColor.rgb,metal), base = diffuseColor.rgb*(1.-metal), once = f0*fab.x+fab.y; float ems = 1.-fab.x-fab.y; vec3 avg = f0+(1.-f0)*.047619, more = once*avg/(1.-ems*avg)*ems, irrN = irr*RECIPROCAL_PI;
  vec3 al = mix(diffuseColor.rgb,vec3(.6),metal*.5), ao = skyAmt/(1.-al*(1.-skyAmt)*.85), low = base*(1.-(once+more))*irrN*ao; if(pat == 5.) low = low*2.2+diffuseColor.rgb*uBounce; else if(pat == 4.) low = low*1.5+diffuseColor.rgb*uBounce*skyAmt;
  vec3 outgoingLight = low+rad*once+more*irrN+totalEmissiveRadiance;
  #if NUM_SPOT_LIGHTS > 0
  if(spotLights[0].color.r > 0.){ vec3 l = spotLights[0].position+vViewPosition; float d2 = max(dot(l,l),.01); l *= inversesqrt(d2); float c = smoothstep(spotLights[0].coneCos,spotLights[0].penumbraCos,dot(l,spotLights[0].direction)), n = max(0.,dot(normal,l)); vec3 h = normalize(l+eye); float p = 2./(rough*rough*rough*rough+.002); outgoingLight += spotLights[0].color*c/d2*n*(base*RECIPROCAL_PI+f0*pow(max(0.,dot(normal,h)),p)*(p+8.)*.04)*skyAmt; }
  #endif
  #ifdef BOARD
  { float wire = texture(uWire,P.xy/1.84+.5).r; for(int i = 0; i < 3; i++){ float r = distance(P.xy,uPulse[i].xy)-uPulse[i].z; float k = uPulse[i].w*wire*(exp(-r*r*60.)*3.4+step(r,0.)*exp(r*2.2)*1.3); outgoingLight = mix(outgoingLight,vec3(1.,.20,.0),clamp(k,0.,1.)*(1.-uNight))+vec3(1.,.50,.14)*k*mix(.12,1.,uNight); } }
  #endif
  if(uFree > .5){ float l = max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); outgoingLight /= metal > .5 ? 1.+max(0.,l-.16)*mix(1.2,3.8,uNight) : 1.+max(0.,l-.8)*.8; float e = 1.-nv; outgoingLight *= 1.-(1.-uNight)*(.10+.42*e*e); outgoingLight += mix(vec3(0.),vec3(.50,.56,.62),uNight)*e*e*e*.10; }
  else if(metal > .5){ vec3 r = max(outgoingLight-totalEmissiveRadiance,0.); float l = max(r.r,max(r.g,r.b)), k = mix(1.25,.42,uNight), o = max(l-k,0.); outgoingLight = totalEmissiveRadiance+r*(min(l,k)+o/(1.+o/k))/max(l,1e-4); }
  outgoingLight = min(outgoingLight+inner*uNight*uGlowK*uGlowP+emitK, vec3(24.));
  if(uCharge > 0. && uKind.w == 1.){ vec2 q = abs(P.xy)-.60; float d = length(max(q,0.))+min(max(q.x,q.y),0.)-.40; outgoingLight += vec3(1.,.30,.045)*uCharge*((.8+9.*smoothstep(.008,-.02,d))*(.22+1.1*exp(-pow(min(abs(P.x),abs(P.y)),2.)*5.-pow((P.z+1.05)/.62,2.)*1.9))*smoothstep(.0096,.006,d)*step(-1.70,P.z)*mix(.8,1.,uNight)+(diffuseColor.rgb*.9+.01)/(1.+.45*uCharge)*pow(smoothstep(.75,-1.05,P.x),2.)*(.35+.65*exp(-pow((P.z+1.05)/.85,2.)))*smoothstep(.0,.6,1.-abs(normalize(normalMatrix*vec3(0.,0.,1.)).z)+.2)*step(.0,d)); } else if(uCharge > 0.) outgoingLight += vec3(1.,.12,.03)*max(diffuseColor.r-2.*diffuseColor.g,0.)*.42*uCharge*uNight;      /* the lit floor shines back on the lower half; red cables keep their colour in the dimmed room */
  #include <opaque_fragment>
  SOFT_
}`;

/** The same call as patch() in materials.js, for phones. */
export function lean(m, shared, SOFT, {defs = {}, shade = {value: 1}, inner = {value: 1}, glow = 1, bake = null, gone = null, free = {value: 0}, emit = [0, 0, 0], surf = [1, 0, 0, 0], kin = null, wall = null}) {
  const own = ['BOARD', 'GLASS', 'LENS', 'COB', 'GONE'].filter(k => defs[k]), kind = new THREE.Vector4(defs.BIG ? 2 : defs.SMALL ? 1 : 0, PATTERN[Object.keys(PATTERN).find(k => defs[k])] ?? 0, +(defs.WEAR ?? 0), defs.SHELL ? 1 : kin ? 2 : 3), none = Array.from({length: 4}, () => new THREE.Vector4());
  m.customProgramCacheKey = () => 'lean' + own.join() + (wall ? 'WALL' : ''); for (const k of own) m.defines[k] = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, {uShade: shade, uInner: inner, uGlowP: {value: glow}, uBake: {value: bake ?? blank}, ...(gone ? {uGone: gone} : {}), uFree: free, uEmitK: {value: new THREE.Vector3(...emit)}, uSurf: {value: new THREE.Vector4(...surf)}, uKin: {value: kin ?? none}, uKind: {value: kind}});
    s.vertexShader = s.vertexShader.replace('#include <common>', VERTEX_HEAD).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      stroke = mix(uPush.x, uPush.y, smoothstep(.20,.64,length(position.xy))); objectNormal.xy -= normalize(position.xy+1e-5)*aMove.y*stroke*objectNormal.z;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      { float half_ = 4.*aMove.x*(1.-aMove.x); transformed.xy += normalize(position.xy+1e-5)*half_*stroke*.32; transformed.z += aMove.x*stroke-half_*abs(stroke)*.25; }
      vPart = position; vBake = aBake; vSky = uKind.x == 1. ? aSky : normal*.46+.5; vGlow = aGlow;
      #if defined(LENS) || defined(COB)
      vLamp = vec3(0.); for(int i = 0; i < 19; i++) if(distance(position.xy,uBulbAt[i]) < .14) vLamp = vec3(position.xy-uBulbAt[i],uBulb[i]);
      #endif`);
    s.fragmentShader = FRAGMENT.replace('SOFT_', SOFT); m.userData.u = s.uniforms;
    if (wall) {      // the frames of the lights on the wall, as in materials.js: darker at night, warm under the pointer, gone with the studio
      Object.assign(s.uniforms, wall); s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vWorld;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvWorld = (modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uWallDim, uWallBare, uWallNight; uniform vec4 uHeat; varying vec3 vWorld;\nvoid main() {').replace(SOFT, `gl_FragColor.rgb *= mix(.92,uWallDim*1.25,uWallNight); { vec3 q = vWorld-uHeat.xyz; gl_FragColor.rgb *= 1.+uHeat.w*exp(-dot(q,q)*1.5)*mix(.5,3.,uWallNight); } ${SOFT} gl_FragColor.a = 1.-smoothstep(0.,.8,uWallBare);`);
    }
  };
  return m;
}
