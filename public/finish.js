// The last step of every picture: close places get darker, smoke is laid in (both from air.js), bright places glow (bloom), the studio behind the objects gets haze, the X-ray is laid over the closed device, then Blender's colour look.
// The scene writes 1 into the alpha channel where an object is and 0 where only the studio is, so both can be treated apart.
import * as THREE from './lib/three.module.min.js';
export const FINISH = {bloom: [.075, .115], from: [2.2, 1.25], haze: [.05, .028], vignette: [.14, .72]};      // [by day, by night]

export function createFinish(pass, full, look, noise) {
  const mix = (a, k) => a[0] + (a[1] - a[0]) * k, L = 6, down = [], up = [], u = {t: {value: null}, d: {value: new THREE.Vector2()}, from: {value: 1}}, a = {t: {value: null}, low: {value: null}, d: {value: new THREE.Vector2()}};
  const UNPACK = 'vec3 un(vec3 h){ return h/max(1.-max(h.r,max(h.g,h.b)),.02); }';
  const first = full(u, `uniform sampler2D t; uniform vec2 d; uniform float from; ${UNPACK}
    void main(){ vec3 s = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(i==0||i==2 ? -1. : 1., i<2 ? -1. : 1.); s += texture2D(t,v+o*d).rgb; } s = un(s*.25); float m = max(s.r,max(s.g,s.b)); gl_FragColor = vec4(min(s*max(m-from,0.)/max(m,1e-4),vec3(12.)),1.); }`);
  const less = full(u, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 s = texture2D(t,v).rgb*4.; s += texture2D(t,v+d).rgb+texture2D(t,v-d).rgb+texture2D(t,v+vec2(d.x,-d.y)).rgb+texture2D(t,v+vec2(-d.x,d.y)).rgb; gl_FragColor = vec4(s/8.,1.); }');
  const more = full(a, 'uniform sampler2D t, low; uniform vec2 d; void main(){ vec3 s = vec3(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) s += texture2D(low,v+vec2(x,y)*d).rgb*(x==0 ? 2. : 1.)*(y==0 ? 2. : 1.); gl_FragColor = vec4(texture2D(t,v).rgb+s*(.72/16.),1.); }');
  look.wrapS = look.wrapT = THREE.ClampToEdgeWrapping;
  const f = {t: {value: null}, B: {value: null}, L: {value: look}, N: {value: noise}, night: {value: 0}, bloom: {value: 0}, haze: {value: 0}, dark: {value: 0}, X: {value: null}, I: {value: null}, xd: {value: new THREE.Vector2()}, ray: {value: new THREE.Vector4(.5, .5, .3, 0)}, drift: {value: 0}, asp: {value: 1}, at: {value: new THREE.Vector2(.5, .5)}, tint: {value: new THREE.Color(1, 1, 1)}, D: {value: null}, AO: {value: null}, M: {value: null}, md: {value: new THREE.Vector4()}, nf: {value: new THREE.Vector2(.3, 160)}, ao: {value: 0}, mk: {value: 0}, mild: {value: 0}, K: {value: null}, F: {value: null}, Z: {value: null}, rest: {value: 0}};      // F: the full-size picture of a device at rest, with its distances in Z. K: the small one of the same moment. rest: how much of F shows. What has changed since then, a lamp that blinks, is the difference between t and K
  const last = full(f, `uniform sampler2D t, B, L, X, I, AO, M; uniform highp sampler2D D; uniform vec4 md; uniform vec2 xd, nf; uniform sampler2D K, F, Z; uniform float ao, mk, mild, rest; uniform vec4 ray; uniform highp sampler3D N; uniform float night, bloom, haze, dark, drift, asp; uniform vec2 at; uniform vec3 tint; ${UNPACK}
    vec3 grade(vec3 c){ vec3 x = clamp((log2(max(c,vec3(1e-6))/.18)+10.)/16.5,0.,1.)*32.; float b = min(floor(x.b),31.), f = x.b-b; vec2 p = vec2((x.r+.5)/1089., (x.g+.5)/33.); return mix(texture2D(L,p+vec2(b*33./1089.,0.)).rgb, texture2D(L,p+vec2((b+1.)*33./1089.,0.)).rgb, f); }
    float far(float d){ return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
    // the small pictures are read so that nothing runs over the edge of an object
    float corner(float z){ vec4 q = vec4(0.); vec2 d = md.xy; float s = 0., w = 0.; for(int i=0;i<4;i++){ vec2 g = texture2D(AO,v+(vec2(i&1,i>>1)-.5)*d).rg; float k = exp(-abs(g.g-z)*22./max(1.,z*.12))+1e-3; s += g.r*k; w += k; } return s/w; }
    vec4 smoke(float z){ vec4 s = vec4(0.); float w = 0.; vec2 g = v/md.zw-.5, b = floor(g), f = g-b; for(int i=0;i<4;i++){ vec2 o = vec2(i&1,i>>1), c = (b+o+.5)*md.zw; float k = (i&1)==0 ? 1.-f.x : f.x; k *= (i>>1)==0 ? 1.-f.y : f.y; k = (k+.02)*(exp(-abs(far(texture2D(D,c).r)-z)*2.2/max(1.,z*.12))+2e-3); s += texture2D(M,c)*k; w += k; } return s/w; }
    float n(vec3 p){ return texture(N,p/16.).r; }
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    // the colours of a film: deeper blacks, shadows a little blue-green, light on the device a little orange. The grey of the studio stays grey, so that the text on it reads as before
    vec3 film(vec3 c, float on){ float l = dot(c,vec3(.2126,.7152,.0722)); c = mix(vec3(l),c,1.+.12*on); c = mix(c,c*c*(3.-2.*c),mix(.20,.32,on)); float dark_ = (1.-smoothstep(.02,.42,l))*smoothstep(0.,.05,l), light_ = smoothstep(.42,.86,l); return clamp(c+vec3(-.030,.009,.028)*dark_*mix(.8,1.,on)+vec3(.026,.006,-.026)*light_*on+vec3(-.004,0.,.005)*light_*(1.-on),0.,1.); }
    void main(){ vec4 s = texture2D(t,v); if(rest > 0.){ vec4 F_ = texture2D(F,v); s = clamp(clamp(s+rest*(F_-texture2D(K,v)),min(s,F_),max(s,F_)),0.,1.); }      /* never darker or brighter than both: a lamp that fades would leave a black ring */ float soft = mild*(1.-rest); if(soft > 0.){ vec2 o = .5/vec2(textureSize(t,0)), q = vec2(o.x,-o.y); s.rgb = mix(s.rgb,(texture2D(t,v+o).rgb+texture2D(t,v-o).rgb+texture2D(t,v+q).rgb+texture2D(t,v-q).rgb)*.25,soft); }      /* phones in motion: a little softer, so that fine metal does not flicker and edges show no steps */ vec3 h = un(s.rgb); float bg = 1.-clamp(s.a,0.,1.), solid = 1.-bg, m = 0., edge = 9.; if(ray.w > 0.){ edge = length((v-ray.xy)*vec2(asp,1.))-ray.z; m = ray.w*(1.-smoothstep(-.003,0.,edge)); if(m > .001){ vec4 i = texture2D(I,v); h = mix(h,un(i.rgb)*mix(1.,mix(1.06,1.25,night),clamp(i.a,0.,1.)*solid),m); bg = mix(bg,1.-clamp(i.a,0.,1.),m); } } vec2 p = (v-at)*vec2(asp,1.);
      float air = n(vec3(p*2.1+vec2(drift,0.),drift*.6))*.55+n(vec3(p*4.7-vec2(drift*1.6,3.),5.+drift))*.3+n(vec3(p*9.5+7.,drift*2.))*.15, pool = exp(-dot(p,p)*2.4);
      float zz = ao > 0. || mk > 0. ? (rest > 0. ? texture2D(Z,v).r : far(texture2D(D,v).r)) : 1.; if(ao > 0.){ float o = corner(zz); o *= mix(1.,o,.7); float lum = max(h.r,max(h.g,h.b)); o = mix(1.,o,ao*(1.-m*solid)*(1.-smoothstep(1.2,4.,lum))); h *= mix(vec3(o),pow(vec3(o),vec3(.82,.94,1.)),.6); }      // what shines by itself keeps its light
      h *= 1.-bg*dark*(1.-pool); h += bg*haze*tint*mix(air-.5, (.18+pool)*(.42+air*.55), night);      // by day the haze only moves the light about, by night it is lit by the lamps
      if(mk > 0.){ vec4 s = smoke(zz); h = h*s.a+s.rgb; }
      if(m > .001){      // the X-ray: the case is clear glass, only its edges and a thin blue sheen lie over the real parts. The circle opens from the finger
        vec4 x = texture2D(X,v), dx = texture2D(X,v+vec2(xd.x,0.))-texture2D(X,v-vec2(xd.x,0.)), dy = texture2D(X,v+vec2(0.,xd.y))-texture2D(X,v-vec2(0.,xd.y));
        float line = min(length(vec2(dx.a,dy.a))/(.22+x.a),1.4), sheen = 1.-exp(-x.a*.8);
        vec3 lit = h*(1.-.25*sheen)+vec3(.30,.62,1.)*(line*.22+sheen*.05), ink = mix(mix(h,vec3(.50,.66,.80),sheen*.62),vec3(1.),sheen*sheen*.30)*(1.-line*vec3(.80,.62,.46)), film = mix(ink,lit,night);
        film = mix(film,mix(vec3(.10,.30,.62),vec3(.55,1.05,1.7),night),exp(-edge*edge/2.2e-5)*.85*solid); h = mix(h,film,m);
      }
      h += texture2D(B,v).rgb*bloom*(1.-.6*m*solid); vec3 c = film(grade(max(h,0.)),solid);
      c += (hash(gl_FragCoord.xy)+hash(gl_FragCoord.yx+71.7)-1.)/255.;      // less than one step of brightness: nothing to see, but no bands in soft gradients
      gl_FragColor = vec4(c,1.); }`);
  // The last touch. Steps along an edge are smoothed in the direction of the edge (after FXAA by Timothy Lottes), beyond the four points per pixel the scene has already. What is fine but no edge gets back a little of the contrast that it loses when a phone draws the moving picture smaller than its screen
  const g = {t: {value: null}, d: {value: new THREE.Vector2()}, crisp: {value: 0}}, grow = full(g, `uniform sampler2D t; uniform vec2 d; uniform float crisp;
    float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
    void main(){ vec3 c = texture2D(t,v).rgb, a = texture2D(t,v+vec2(-d.x,d.y)*.75).rgb, b = texture2D(t,v+d*.75).rgb, e = texture2D(t,v-d*.75).rgb, f = texture2D(t,v+vec2(d.x,-d.y)*.75).rgb;
      float C = lum(c), A = lum(a), B = lum(b), E = lum(e), F = lum(f), lo = min(C,min(min(A,B),min(E,F))), hi = max(C,max(max(A,B),max(E,F))), range = hi-lo, step_ = smoothstep(.04,.12,range-hi*.06);
      vec3 fine = clamp(c+(c-(a+b+e+f)*.25)*crisp,min(c,min(min(a,b),min(e,f))),max(c,max(max(a,b),max(e,f))));
      if(step_ > 0.){ vec2 w = vec2(E+F-A-B,A+E-B-F); step_ *= smoothstep(.7,1.5,length(w)/range);      /* a dot, a thin line or a letter has no side that is brighter: it stays as it is */ w = clamp(w/(min(abs(w.x),abs(w.y))+max((A+B+E+F)*.03,.0078)),-3.,3.)*d;
        vec3 p = .5*(texture2D(t,v-w/6.).rgb+texture2D(t,v+w/6.).rgb), q = p*.5+.25*(texture2D(t,v-w*.5).rgb+texture2D(t,v+w*.5).rgb); float Q = lum(q); fine = mix(fine,Q < lo || Q > hi ? p : q,step_); }
      gl_FragColor = vec4(fine,1.); }`); let mid = null, whole = null, whole_ = [0, 0]; const target = (w, h) => new THREE.WebGLRenderTarget(w, h, {depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false}), smooth = to => { g.crisp.value = to === mid && whole_[0] > to.width ? .3 : 0; pass(last, to); g.t.value = to.texture; g.d.value.set(1 / to.width, 1 / to.height); pass(grow, null); };
  return {
    f, grow(w, h, W, H) { mid?.dispose(); whole?.dispose(); whole = null; mid = target(w, h); whole_ = [W, H]; },      // w, h: the picture. W, H: the screen
    size(w, h, rt) { for (const r of [...down, ...up]) r.dispose(); down.length = up.length = 0; for (let i = 0, k = 4; i < L; i++, k *= 2) { const o = {type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false}, a = Math.max(2, Math.round(w / k)), b = Math.max(2, Math.round(h / k)); down.push(new THREE.WebGLRenderTarget(a, b, o)); if (i < L - 1) up.push(new THREE.WebGLRenderTarget(a, b, o)); } f.t.value = rt.texture; f.D.value = rt.depthTexture; f.asp.value = w / h; },
    glow: 1,      // how much of the glow is left (slow devices give it up)
    draw(night, time, again = false) {      // again: the scene is the same as before, only the air has moved
      if (!again && this.glow > 0) {
      u.from.value = mix(FINISH.from, night); u.t.value = f.t.value; u.d.value.set(.25 / down[0].width, .25 / down[0].height); pass(first, down[0]);
      for (let i = 1; i < L; i++) { u.t.value = down[i - 1].texture; u.d.value.set(1 / down[i - 1].width, 1 / down[i - 1].height); pass(less, down[i]); }
      for (let i = L - 2; i >= 0; i--) { a.t.value = down[i].texture; const low = i === L - 2 ? down[L - 1] : up[i + 1]; a.low.value = low.texture; a.d.value.set(1 / low.width, 1 / low.height); pass(more, up[i]); }
      }
      f.B.value = up[0].texture; f.night.value = night; f.bloom.value = mix(FINISH.bloom, night) * this.glow; f.haze.value = mix(FINISH.haze, night); f.dark.value = mix(FINISH.vignette, night); f.drift.value = time * .035 % 160; const soft = mid && (this.glow > 0 || whole_[0] > mid.width); if (soft && !f.rest.value) smooth(mid); else if (soft) smooth(whole ??= target(...whole_)); else pass(last, null);
    }};
}
