// The last step of every picture: bright places glow (bloom), the studio behind the objects gets haze and film grain, then Blender's colour look.
// The scene writes 1 into the alpha channel where an object is and 0 where only the studio is, so both can be treated apart.
import * as THREE from 'three';
export const FINISH = {bloom: [.045, .13], from: [2.6, .8], haze: [.05, .028], grain: [.030, .042], onIt: .010, vignette: [.14, .72]};      // [by day, by night]

export function createFinish(pass, full, look, noise) {
  const mix = (a, k) => a[0] + (a[1] - a[0]) * k, L = 5, down = [], up = [], u = {t: {value: null}, d: {value: new THREE.Vector2()}, from: {value: 1}}, a = {t: {value: null}, low: {value: null}, d: {value: new THREE.Vector2()}};
  const UNPACK = 'vec3 un(vec3 h){ return h/max(1.-max(h.r,max(h.g,h.b)),.02); }';
  const first = full(u, `uniform sampler2D t; uniform vec2 d; uniform float from; ${UNPACK}
    void main(){ vec3 s = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(i==0||i==2 ? -1. : 1., i<2 ? -1. : 1.); s += texture2D(t,v+o*d).rgb; } s = un(s*.25); float m = max(s.r,max(s.g,s.b)); gl_FragColor = vec4(min(s*max(m-from,0.)/max(m,1e-4),vec3(12.)),1.); }`);
  const less = full(u, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 s = texture2D(t,v).rgb*4.; s += texture2D(t,v+d).rgb+texture2D(t,v-d).rgb+texture2D(t,v+vec2(d.x,-d.y)).rgb+texture2D(t,v+vec2(-d.x,d.y)).rgb; gl_FragColor = vec4(s/8.,1.); }');
  const more = full(a, 'uniform sampler2D t, low; uniform vec2 d; void main(){ vec3 s = vec3(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) s += texture2D(low,v+vec2(x,y)*d).rgb*(x==0 ? 2. : 1.)*(y==0 ? 2. : 1.); gl_FragColor = vec4(texture2D(t,v).rgb+s/16.,1.); }');
  look.wrapS = look.wrapT = THREE.ClampToEdgeWrapping;
  const f = {t: {value: null}, B: {value: null}, L: {value: look}, N: {value: noise}, night: {value: 0}, bloom: {value: 0}, haze: {value: 0}, grain: {value: 0}, onIt: {value: FINISH.onIt}, dark: {value: 0}, seed: {value: 0}, drift: {value: 0}, asp: {value: 1}, at: {value: new THREE.Vector2(.5, .5)}, tint: {value: new THREE.Color(1, 1, 1)}};
  const last = full(f, `uniform sampler2D t, B, L; uniform highp sampler3D N; uniform float night, bloom, haze, grain, onIt, dark, seed, drift, asp; uniform vec2 at; uniform vec3 tint; ${UNPACK}
    vec3 grade(vec3 c){ vec3 x = clamp((log2(max(c,vec3(1e-6))/.18)+10.)/16.5,0.,1.)*32.; float b = min(floor(x.b),31.), f = x.b-b; vec2 p = vec2((x.r+.5)/1089., (x.g+.5)/33.); return mix(texture2D(L,p+vec2(b*33./1089.,0.)).rgb, texture2D(L,p+vec2((b+1.)*33./1089.,0.)).rgb, f); }
    float n(vec3 p){ return texture(N,p/16.).r; }
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33+seed); return fract((q.x+q.y)*q.z); }
    void main(){ vec4 s = texture2D(t,v); vec3 h = un(s.rgb); float bg = 1.-clamp(s.a,0.,1.); vec2 p = (v-at)*vec2(asp,1.);
      float air = n(vec3(p*2.1+vec2(drift,0.),drift*.6))*.55+n(vec3(p*4.7-vec2(drift*1.6,3.),5.+drift))*.3+n(vec3(p*9.5+7.,drift*2.))*.15, pool = exp(-dot(p,p)*2.4);
      h *= 1.-bg*dark*(1.-pool); h += bg*haze*tint*mix(air-.5, (.18+pool)*(.42+air*.55), night);      // by day the haze only moves the light about, by night it is lit by the lamps
      h += texture2D(B,v).rgb*bloom; vec3 c = grade(max(h,0.));
      float g = hash(gl_FragCoord.xy)+hash(gl_FragCoord.yx+71.7)-1.; c += g*mix(onIt,grain,bg*smoothstep(1.,.35,dot(c,vec3(.33)))*.999);
      gl_FragColor = vec4(c,1.); }`);
  return {
    f, size(w, h, rt) { for (const r of [...down, ...up]) r.dispose(); down.length = up.length = 0; for (let i = 0, k = 4; i < L; i++, k *= 2) { const o = {type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false}, a = Math.max(2, Math.round(w / k)), b = Math.max(2, Math.round(h / k)); down.push(new THREE.WebGLRenderTarget(a, b, o)); if (i < L - 1) up.push(new THREE.WebGLRenderTarget(a, b, o)); } f.t.value = rt.texture; f.asp.value = w / h; },
    draw(night, time) {
      u.from.value = mix(FINISH.from, night); u.t.value = f.t.value; u.d.value.set(.25 / down[0].width, .25 / down[0].height); pass(first, down[0]);
      for (let i = 1; i < L; i++) { u.t.value = down[i - 1].texture; u.d.value.set(1 / down[i - 1].width, 1 / down[i - 1].height); pass(less, down[i]); }
      for (let i = L - 2; i >= 0; i--) { a.t.value = down[i].texture; const low = i === L - 2 ? down[L - 1] : up[i + 1]; a.low.value = low.texture; a.d.value.set(1 / low.width, 1 / low.height); pass(more, up[i]); }
      f.B.value = up[0].texture; f.night.value = night; f.bloom.value = mix(FINISH.bloom, night); f.haze.value = mix(FINISH.haze, night); f.grain.value = mix(FINISH.grain, night); f.dark.value = mix(FINISH.vignette, night); f.onIt.value = FINISH.onIt; f.seed.value = Math.floor(time * 24) % 97 * .37; f.drift.value = time * .035 % 160; pass(last, null);
    }};
}
