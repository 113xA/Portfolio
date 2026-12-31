// The air of the studio: a thin layer of smoke on the floor, the lamps' beams in it, short puffs out of the device, and a few sparks. And the soft dark places where parts come close to each other.
// Everything here is read from the depth of the finished picture, in small pictures of their own, so it costs little and the scene does not have to be drawn again when only the smoke moves.
import * as THREE from './lib/three.module.min.js';
const {min, max, exp, abs, hypot, random, sin, cos} = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const AIR = {ao: 1, reach: .50, smoke: [.48, .64], beam: [.0012, .13], puff: 1};      // strength of the dark corners, how far they reach; smoke and beams: [by day, by night]
const PUFFS = 8, SPARKS = 16;

export function createAir({pass, full, noise, shadow, pool, floorZ, coarse, scene, float}) {
  const px = {type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false}, near = {...px, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter}, rt = (o = near) => new THREE.WebGLRenderTarget(4, 4, o), dark = [rt(), rt()], mist = [rt(), rt()];
  const DEPTH = 'uniform highp sampler2D D; uniform vec2 nf; float far(float d){ return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }', IGN = 'float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }';
  const cam_ = {D: {value: null}, nf: {value: new THREE.Vector2(.3, 160)}, iP: {value: new THREE.Matrix4()}, iV: {value: new THREE.Matrix4()}, P: {value: new THREE.Matrix4()}};

  // ---- dark corners. Around every point: how much of the room is taken by what stands close by
  // ray: from a place in the picture to its line of sight. WAY: where to look around the point, twelve places far and twelve near, on two spirals; worked out here once instead of for every point of the picture
  const aU = {...cam_, d: {value: new THREE.Vector2()}, R: {value: AIR.reach}, ray: {value: new THREE.Vector4()}}, N = coarse ? 7 : 12, TURNS = coarse ? 3 : 5, WAY = Array.from({length: N}, (_, i) => { const f = (i + .5) / N, w = f * TURNS * 6.28318, a = lerp(.04, 1, f * f), b = .26 * lerp(.12, 1, f); return `vec4(${[cos(w) * a, sin(w) * a, cos(w + 2.4) * b, sin(w + 2.4) * b].map(x => x.toFixed(7))})`; });
  // the surroundings are read from a copy of the depth at half its size: spread over the full one, the reads take twice as long as all the sums. Without `float` (whether the chip can write such a picture) it is the full one
  const flat = rt({...near, type: THREE.FloatType, format: THREE.RedFormat}), flatM = full(cam_, `${DEPTH} void main(){ gl_FragColor = vec4(far(texelFetch(D,ivec2(gl_FragCoord.xy)*2+1,0).r)); }`); aU.Z = {value: flat.texture}; aU.hs = {value: new THREE.Vector2()};
  const aoM = full(aU, `${DEPTH} ${IGN} uniform highp sampler2D Z; uniform vec2 hs; uniform mat4 P; uniform vec4 ray; uniform vec2 d; uniform float R; const vec4 WAY[${N}] = vec4[${N}](${WAY});
    vec3 at(vec2 q){ return vec3(q*ray.xy+ray.zw,-1.)*far(textureLod(D,q,0.).r); }
    vec3 by(vec2 q){ ${float ? 'vec2 i = floor(q*hs); return vec3((i*2.+1.5)*d*ray.xy+ray.zw,-1.)*texelFetch(Z,ivec2(clamp(i,vec2(0.),hs-1.)),0).r' : 'return at(q)'}; }
    void main(){ float z0 = texture2D(D,v).r; if(z0 >= 1.){ gl_FragColor = vec4(1.,999.,0.,1.); return; } vec3 p = at(v);
      vec3 l = p-at(v-vec2(d.x,0.)), r = at(v+vec2(d.x,0.))-p, b = p-at(v-vec2(0.,d.y)), t = at(v+vec2(0.,d.y))-p, n = normalize(cross(abs(l.z)<abs(r.z) ? l : r, abs(b.z)<abs(t.z) ? b : t));
      float a = ign(gl_FragCoord.xy)*6.28318, sum = 0., fineSum = 0., k = R*P[1][1]*.5/-p.z, asp = d.x/d.y; k = min(k,.22); vec2 cs = vec2(cos(a),sin(a))*k; mat2 turn = mat2(cs.x*asp,cs.y,-cs.y*asp,cs.x);
      for(int i = 0; i < ${N}; i++){ vec3 s = by(v+turn*WAY[i].xy)-p; float vv = dot(s,s), vn = dot(s,n)+p.z*.0012; float w2 = max(0.,1.-vv/(R*R)); sum += w2*w2*max(0.,vn-.004)/sqrt(vv+1e-5);
        s = by(v+turn*WAY[i].zw)-p; vv = dot(s,s); w2 = max(0.,1.-vv/(R*R*.068)); fineSum += w2*max(0.,dot(s,n)+p.z*.0008-.002)/sqrt(vv+1e-6); }
      gl_FragColor = vec4(clamp(1.-sum*${(2.4 / N).toFixed(6)},0.,1.)*clamp(1.-fineSum*${(2.1 / N).toFixed(6)},.25,1.),-p.z,0.,1.); }`);
  const sU = {t: {value: null}, d: {value: new THREE.Vector2()}};      // takes the grain out again, but never across the edge of an object
  const smooth = full(sU, 'uniform sampler2D t; uniform vec2 d; void main(){ vec4 c = texture2D(t,v); float n = 0., s = 0.; for(int x=-2;x<2;x++) for(int y=-2;y<2;y++){ vec4 q = texture2D(t,v+(vec2(x,y)+.5)*d); float w = exp(-abs(q.g-c.g)*14./max(1.,c.g*.12))+1e-4; s += q.r*w; n += w; } gl_FragColor = vec4(s/n,c.g,0.,1.); }');
  const soft4 = full(sU, 'uniform sampler2D t; uniform vec2 d; void main(){ vec4 s = vec4(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) s += texture2D(t,v+vec2(x,y)*d*1.3)*(x==0?2.:1.)*(y==0?2.:1.); gl_FragColor = s/16.; }');

  // ---- smoke
  const puffs = Array.from({length: PUFFS}, () => ({p: new THREE.Vector3(), v: new THREE.Vector3(), r: .1, r1: 1, a: 0, t: 9, life: 1})); let next = 0;
  const m = {...cam_, N3: {value: noise}, SH: {value: shadow}, FG: {value: pool}, L: {value: []}, A: {value: []}, C: {value: [0, 1, 2, 3].map(() => new THREE.Vector3())}, night: {value: 0}, open: {value: 0}, T: {value: 0}, k: {value: 0}, beam: {value: 0}, NF: {value: 0}, NB: {value: 0}, dev: {value: new THREE.Vector4()}, wave: {value: new THREE.Vector2(.9, 0)}, B: {value: puffs.map(() => new THREE.Vector4())}, K: {value: new Float32Array(PUFFS)}, amb: {value: new THREE.Vector3()}};
  const mistM = full(m, `${DEPTH} ${IGN} uniform highp sampler3D N3; uniform sampler2D SH, FG; uniform mat4 iP, iV; uniform vec3 L[4], A[4], C[4], amb; uniform float night, open, T, k, beam, K[${PUFFS}]; uniform int NF, NB; uniform vec4 dev, B[${PUFFS}]; uniform vec2 wave;
    const float F = ${floorZ.toFixed(3)};
    float n(vec3 p){ return textureLod(N3,p/16.,0.).r; }
    float shade(vec3 p){ vec3 l = L[0]; vec2 q = p.xy+(l.xy-p.xy)*max(0.,-p.z)/(l.z-min(p.z,0.)); return 1.-.85*textureLod(SH,(q-vec2(-3.,-4.))/vec2(16.,8.),0.).r*step(p.z,.4); }
    float axis(vec2 p){ vec2 a = dev.xy-dev.zw, b = dev.zw*2., q = p-a; return length(q-b*clamp(dot(q,b)/max(dot(b,b),1e-4),0.,1.)); }      // distance on the floor from the line under the device
    float layer(vec3 p){      // thin and uneven; it runs away from under the device when that opens, and comes back
      float h = p.z-F, far_ = length((p.xy-dev.xy)*vec2(.62,1.)), edge = smoothstep(9.,2.5,far_); if(h > 1.25 || edge <= 0.) return 0.;
      float s = axis(p.xy), low = n(vec3(p.xy*.42+vec2(T*.32,-T*.12),T*.10)); float top = .10+.95*low*low*(1.+wave.y*1.6*exp(-((s-wave.x)/.55*(s-wave.x)/.55)));
      float d = smoothstep(top,top*.12,h); if(d <= 0.) return 0.; vec3 q = p*vec3(1.15,1.15,1.9)+vec3(T*.55,-T*.22,-T*.10); q.xy += (n(p*.8+vec3(0.,0.,T*.3))-.5)*1.7;
      float f = n(q)*.56+n(q*2.35+4.)*.29+n(q*5.3+9.)*.15; d *= smoothstep(.34,.74,f+.10*exp(-h*7.));
      return d*edge*(1.-.9*smoothstep(wave.x,wave.x*.35,s)*smoothstep(.95,2.2,wave.x))*(1.+wave.y*2.2*exp(-((s-wave.x)/.5*(s-wave.x)/.5))); }
    vec3 lamps(vec3 p){ vec3 c = amb; for(int i = 0; i < 3; i++){ vec3 l = L[i]-p; c += C[i]/(4.+dot(l,l))*(i == 0 ? shade(p) : 1.); } vec2 g = vec2((p.x+5.)/20.,(p.y+6.)/12.); vec3 b = textureLod(FG,vec2(g.x,1.-g.y),0.).rgb; return c+b*b*b*night*open*.9*exp(-(p.z-F)*1.2); }
    void main(){
      float z = texture2D(D,v).r; vec4 e = iP*vec4(v*2.-1.,1.,1.), w = iP*vec4(vec3(v,z)*2.-1.,1.); vec3 ro = iV[3].xyz, rd = normalize(mat3(iV)*(e.xyz/e.w)); float end = length(w.xyz/w.w), j = ign(gl_FragCoord.xy); if(z >= 1.) end = 60.; vec3 S = vec3(0.); float O = 0.;
      { float a = (F+1.25-ro.z)/rd.z, b = (F-ro.z)/rd.z, t0 = max(0.,min(a,b)), t1 = min(end,max(a,b)); if(rd.z > 0. && ro.z > F+1.25) t1 = 0.; t1 = min(t1,t0+11.);
        if(t1 > t0){ float dt = (t1-t0)/float(NF); for(int i = 0; i < NF; i++){ vec3 p = ro+rd*(t0+(float(i)+j)*dt); float d = layer(p)*dt*.40*smoothstep(3.5,8.5,length(p-ro)); if(d > 0.){ S += lamps(p)*mix(1.,2.6,night)*d*exp(-O); O += d; } } } }
      if(beam > 0.){ vec3 c = vec3(dev.x,0.,.6); float tc = dot(c-ro,rd), q = dot(c-ro,c-ro)-tc*tc, r = 6.5; if(q < r*r){ float hw = sqrt(r*r-q), t0 = max(0.,tc-hw), t1 = min(end,tc+hw); if(t1 > t0){ float dt = (t1-t0)/float(NB);
        for(int i = 0; i < NB; i++){ vec3 p = ro+rd*(t0+(float(i)+j)*dt); float air = .35+1.3*smoothstep(.30,.72,n(p*.75+vec3(T*.25,0.,-T*.12))*.65+n(p*2.1-vec3(0.,T*.3,0.))*.35), fade = smoothstep(r,r*.45,length(p-c))*mix(.12,1.,smoothstep(-1.6,.6,dot(p-c,rd)));      // more behind the device than before it: its blacks stay black
         
          for(int l = 1; l < 3; l++){ vec3 g = p-L[l]; float s = length(g), cs = dot(g/s,A[l]), cone = smoothstep(.90,1.,cs); cone *= cone*smoothstep(1.5,6.5,s); if(cone > 0.){ S += C[l]/(8.+s*s)*cone*air*fade*beam*dt*exp(-O); } } } } } }
      { float G = 0.; vec3 at_ = vec3(0.), li = vec3(0.);      // puffs: together one body of smoke, torn into threads by the same air. One by one they would be balls of cotton
        for(int i = 0; i < ${PUFFS}; i++) if(K[i] > 0.){ vec3 c = B[i].xyz-ro; float r = B[i].w, tc = dot(c,rd), q = dot(c,c)-tc*tc; if(q < r*r*4. && tc > 0.){ vec3 p = ro+rd*tc; float g = K[i]*exp(-q/(r*r*.5))*smoothstep(-r*.7,r*.5,end-tc); G += g; at_ += p*g; li += vec3(clamp((p.z-B[i].z)/r,-1.,1.)*g); } }
        if(G > .004){ vec3 p = at_/G, w = p*vec3(1.9,1.9,1.1)+vec3(0.,0.,-T*.55); w += (vec3(n(p*1.7+vec3(0.,0.,-T*.4)),n(p*1.7+vec3(7.,3.,-T*.4)),n(p*1.7+vec3(3.,11.,-T*.4)))-.5)*1.5; float f = n(w)*.50+n(w*2.3+5.)*.31+n(w*5.1+9.)*.19; float d = G*smoothstep(.26,.86,f+.05*min(G,1.)); S += lamps(p)*mix(1.,2.4,night)*(.85+.3*li.x/G)*d*exp(-O); O += d; } }
      gl_FragColor = vec4(S*k,1.-(1.-exp(-O))*min(1.,k)); }`);
  const cx = new THREE.Vector3(), ax = new THREE.Vector3(); let T = random() * 60, quality = 1, W = 4, H = 4, waveR = .9, waveV = 0, push = 0;

  // ---- sparks: thin glowing lines, drawn along their way
  const sp = Array.from({length: SPARKS}, () => ({p: new THREE.Vector3(), v: new THREE.Vector3(), t: 9, life: 1})), sg = new THREE.BufferGeometry(), sP = new Float32Array(SPARKS * 12), sK = new Float32Array(SPARKS * 8); sg.setAttribute('position', new THREE.BufferAttribute(sP, 3).setUsage(THREE.DynamicDrawUsage)); sg.setAttribute('k', new THREE.BufferAttribute(sK, 2).setUsage(THREE.DynamicDrawUsage)); sg.setIndex(Array.from({length: SPARKS}, (_, i) => [0, 1, 2, 2, 1, 3].map(n => i * 4 + n)).flat());
  const sm = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: 'attribute vec2 k; varying vec2 q; void main(){ q = k; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; void main(){ float e = 1.-q.y*q.y; vec3 c = mix(vec3(1.,.30,.05),vec3(1.,.80,.50),q.x)*q.x*e*18.; gl_FragColor = vec4(c/(1.+max(c.r,max(c.g,c.b))),0.); }'}), sparks = new THREE.Mesh(sg, sm); sparks.frustumCulled = false; sparks.visible = false; sparks.renderOrder = 5; scene.add(sparks);
  const eye = new THREE.Vector3(), wide = new THREE.Vector3(), tail = new THREE.Vector3();
  function fly(dt, cam) {
    let live = false; eye.setFromMatrixPosition(cam.matrixWorld); sp.forEach((s, i) => {
      s.t += dt; const a = clamp(1 - s.t / s.life); if (a > 0) { live = true; s.v.z -= 9.8 * .55 * dt; s.v.multiplyScalar(exp(-dt * 1.1)); s.p.addScaledVector(s.v, dt); if (s.p.z < floorZ + .01) { s.p.z = floorZ + .01; s.v.z *= -.35; s.v.x *= .6; s.v.y *= .6; } }
      tail.copy(s.p).addScaledVector(s.v, -.055); wide.copy(s.v).cross(tail.clone().sub(eye)).normalize().multiplyScalar(a > 0 ? .0065 : 0); const q = a * a * (.75 + .25 * random());
      [[s.p, 1, q], [s.p, -1, q], [tail, .15, 0], [tail, -.15, 0]].forEach(([p, w, h], n) => { const o = (i * 4 + n) * 3; sP[o] = p.x + wide.x * w; sP[o + 1] = p.y + wide.y * w; sP[o + 2] = p.z + wide.z * w; sK[(i * 4 + n) * 2] = h; sK[(i * 4 + n) * 2 + 1] = w; }); }); sparks.visible = live; if (live) sg.attributes.position.needsUpdate = sg.attributes.k.needsUpdate = true; return live;
  }

  const me = {
    sparks, dark: dark[1], mist: mist[1], get on() { return m.k.value > .004; },
    size(w, h, depth) { W = w; H = h; cam_.D.value = depth; const s = !quality ? 7 : coarse ? 5 : quality > 1 ? 3 : 4; m.NF.value = !quality ? 7 : coarse ? 9 : quality > 1 ? 26 : 14; m.NB.value = !quality ? 4 : coarse ? 6 : quality > 1 ? 18 : 10; for (const r of [flat, ...dark]) r.setSize(max(2, w >> 1), max(2, h >> 1)); for (const r of mist) r.setSize(max(2, Math.round(w / s)), max(2, Math.round(h / s))); aU.d.value.set(1 / w, 1 / h); aU.hs.value.set(flat.width, flat.height); },
    grade(v) { if (v === quality) return false; quality = v; me.size(W, H, cam_.D.value); return true; },      // 0 for slower devices: a smaller picture and fewer steps through the air; 2 for Ultra
    puff(p, v, {r = .10, to = .7, a = .8, life = 1.6} = {}) { const s = puffs[next++ % PUFFS]; s.p.copy(p); s.v.copy(v); Object.assign(s, {r, r1: to, a, t: 0, life}); },
    spark(p, v, n, spread = .9) { for (let i = 0, k = 0; i < SPARKS && k < n; i++) { const s = sp[i]; if (s.t < s.life) continue; k++; s.p.copy(p); s.v.copy(v).multiplyScalar(.8 + 1.1 * random()).add(tail.set(random() - .5, random() - .5, random() - .5).multiplyScalar(spread * 2)); s.t = 0; s.life = .35 + .5 * random(); } },
    push(v) { push = max(push, v); },      // the device opens or closes: the air under it is pushed away
    // what moves by itself. Answers whether the scene has to be drawn again: only for sparks
    tick(dt, cam) {
      T += dt; { const to = .9 + 2.6 * min(1, push); waveV += ((to - waveR) * 7 - waveV * 4.2) * dt; waveR += waveV * dt; push *= exp(-dt * 1.3); } m.wave.value.set(max(.4, waveR), clamp(abs(waveV) * .55, 0, 1)); m.T.value = T % 1600;
      puffs.forEach((s, i) => { s.t += dt; const f = s.t / s.life; if (f < 1) { s.v.multiplyScalar(exp(-dt * 2.1)); s.v.z += dt * .10; s.p.addScaledVector(s.v, dt); } m.B.value[i].set(s.p.x, s.p.y, s.p.z, lerp(s.r, s.r1, 1 - (1 - clamp(f)) ** 2.4)); m.K.value[i] = f < 1 ? s.a * AIR.puff * lerp(.40, 1.1, m.night.value) * clamp(f / .08) * (1 - f) ** 1.6 : 0; });
      return fly(dt, cam);
    },
    // lights: the four lamps of the studio; k: how much smoke there is; dev: middle of the device and half its length, on the floor
    corners(cam) { cam_.iP.value.copy(cam.projectionMatrixInverse); cam_.P.value.copy(cam.projectionMatrix); cam_.iV.value.copy(cam.matrixWorld); cam_.nf.value.set(cam.near, cam.far); { const [x, , , , , y, , , a, b] = cam.projectionMatrix.elements; aU.ray.value.set(2 / x, 2 / y, (a - 1) / x, (b - 1) / y); } if (float) pass(flatM, flat); pass(aoM, dark[0]); sU.t.value = dark[0].texture; sU.d.value.set(1 / dark[0].width, 1 / dark[0].height); pass(smooth, dark[1]); },
    draw(cam, {lights, night, open, k, dev, visit}) {      // visit: at a part the lamps are turned up; the smoke must not follow them, or it would stand like milk before the part
      m.k.value = k; if (k <= .004) return; m.night.value = night; m.open.value = open; m.dev.value.copy(dev); m.beam.value = lerp(AIR.beam[0], AIR.beam[1], night) * lerp(1, .5, visit);
      m.L.value = lights.map(l => l.position); lights.forEach((l, i) => { const e = l.intensity * l.width * l.height; m.C.value[i].set(l.color.r * e, l.color.g * e, l.color.b * e).multiplyScalar(lerp(.36, .040 * lerp(1, .22, visit), night)); ax.set(0, 0, -1).applyQuaternion(l.quaternion); (m.A.value[i] ??= new THREE.Vector3()).copy(ax); }); m.amb.value.set(.94, .97, 1).multiplyScalar(lerp(.34, .006, night));
      pass(mistM, mist[0]); sU.t.value = mist[0].texture; sU.d.value.set(1 / mist[0].width, 1 / mist[0].height); pass(soft4, mist[1]);
    }};
  return me;
}
