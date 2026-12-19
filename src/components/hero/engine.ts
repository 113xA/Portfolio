import { orbitals, rng, sampleOrbital, sampleText } from './shapes'

/**
 * The hero: one WebGL2 point cloud. It forms out of a spiral at load, breathes
 * like a probability field, jumps between orbitals on click and morphs into the
 * name, then the Axiom wordmark, as the page scrolls.
 */

const VS = `#version 300 es
in vec3 aA; in vec3 aA2; in vec3 aB; in vec3 aC; in vec4 aR;
uniform float uT, uJump, uIntro, uTime, uAsp, uSize, uPulse;
uniform vec2 uM, uRot;
out float vA;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
float ease(float x){return 1.-pow(1.-x,3.);}
void main(){
  float j = smoothstep(0.,1.,clamp(uJump*1.6-aR.z*.6,0.,1.));
  vec3 o = mix(aA, aA2, j);
  o += vec3(sin(o.y*3.1+uTime*.6+aR.w*6.), sin(o.z*2.7+uTime*.5+aR.x*6.), sin(o.x*3.3+uTime*.7+aR.y*6.))*.03;
  float d0 = length(o);
  float wave = uPulse*1.7;
  float hit = exp(-pow((d0-wave)*5.,2.))*exp(-uPulse*1.4);
  o += normalize(o+1e-5)*hit*.16;
  o = ry(uTime*.12+uRot.x*.7)*rx(.32+uRot.y*.45)*o;
  float e = ease(clamp(uIntro*1.5-aR.w*.5,0.,1.));
  vec3 dir = normalize(aR.xyz-.5+1e-4);
  vec3 start = ry((1.-e)*7.)*(dir*(2.2+aR.w*2.6));
  o = mix(start, o, e);
  float t1 = clamp(uT,0.,1.), t2 = clamp(uT-1.,0.,1.);
  float s1 = smoothstep(0.,1.,clamp(t1*1.7-aR.x*.7,0.,1.));
  float s2 = smoothstep(0.,1.,clamp(t2*1.7-aR.y*.7,0.,1.));
  vec3 p = mix(mix(o, aB, s1), aC, s2);
  float turb = sin(s1*3.1416)+sin(s2*3.1416);
  p += vec3(sin(uTime*.7+aR.y*40.), cos(uTime*.9+aR.z*40.), sin(uTime*.5+aR.w*40.))*.3*turb*(.3+aR.x);
  p.xy += .003*vec2(sin(uTime*1.3+aR.z*30.), cos(uTime*1.1+aR.w*30.));
  float persp = 2.2/(2.6-p.z);
  vec2 sp = p.xy*persp; sp.x /= uAsp;
  vec2 d = (sp-uM)*vec2(uAsp,1.); float l = length(d)+1e-4;
  float f = exp(-l*l*16.);
  sp += (d/l*.05 + vec2(-d.y,d.x)/l*.07)/vec2(uAsp,1.)*f;
  gl_Position = vec4(sp,0.,1.);
  gl_PointSize = uSize*(.5+aR.w*.9)*persp*(1.+hit*1.5);
  vA = (.22+.78*smoothstep(-1.2,1.,p.z))*(.45+.55*aR.z)*(1.+hit*2.);
}`

const FS = `#version 300 es
precision mediump float;
in float vA; uniform vec3 uC; uniform float uGain; out vec4 o;
void main(){vec2 q=gl_PointCoord-.5; float d=dot(q,q); if(d>.25) discard; o=vec4(uC, min(1., vA*uGain*exp(-d*7.)));}`

export type HeroOptions = {
  canvas: HTMLCanvasElement
  font: string
  reducedMotion: boolean
  onOrbital?: (label: string) => void
}

export type Hero = {
  setProgress: (p: number) => void
  setPointer: (x: number, y: number) => void
  jump: () => void
  setVisible: (v: boolean) => void
  setInk: (dark: boolean) => void
  destroy: () => void
}

function pickCount() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const small = innerWidth < 760
  const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4 || nav.connection?.saveData
  if (weak) return small ? 9000 : 16000
  return small ? 16000 : 42000
}

export function createHero(opts: HeroOptions): Hero | null {
  const { canvas, reducedMotion } = opts
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' })
  if (!gl) return null

  const N = pickCount()
  let drawn = N
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const buffers: Record<string, WebGLBuffer> = {}
  const attr = (name: string, data: Float32Array, size: number) => {
    const b = buffers[name] ?? gl.createBuffer()!
    buffers[name] = b
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, name)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
  }

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 2)
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  resize()

  const shapes: Float32Array[] = [sampleOrbital(0, N)]
  let current = 0
  const textShapes = () => {
    const asp = canvas.width / canvas.height
    const width = Math.min(asp * 1.9, 3.3)
    attr('aB', sampleText(['Alexandre', 'Verrechia'], N, { font: opts.font, weight: 500, width }), 3)
    attr('aC', sampleText(['ΛXIØM'], N, { font: opts.font, weight: 700, width: width * 0.92, tracking: 0.14 }), 3)
  }
  attr('aA', shapes[0], 3)
  attr('aA2', shapes[0], 3)
  textShapes()
  const rand = rng(99)
  const R = new Float32Array(N * 4)
  for (let i = 0; i < R.length; i++) R[i] = rand()
  attr('aR', R, 4)

  // The other orbitals are sampled when the browser is idle.
  const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn) : setTimeout(fn, 200))
  for (let i = 1; i < orbitals.length; i++) idle(() => (shapes[i] = sampleOrbital(i, N)))

  const U = Object.fromEntries(
    ['uT', 'uJump', 'uIntro', 'uTime', 'uAsp', 'uSize', 'uPulse', 'uM', 'uRot', 'uC', 'uGain'].map((k) => [k, gl.getUniformLocation(prog, k)]),
  )

  let dark = true
  const blend = () => {
    gl.enable(gl.BLEND)
    if (dark) gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
    else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  }
  blend()

  let progress = 0
  let morph = 0
  let jump = 1
  let pulse = 9
  let intro = reducedMotion ? 1 : 0
  let pointer = { x: 9, y: 9 }
  const smooth = { x: 9, y: 9 }
  let visible = true
  let raf = 0
  let last = performance.now()
  const t0 = last
  let slow = 0

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (!visible || document.hidden) {
      last = now
      return
    }
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    // Lighten the cloud if the device cannot hold 45 fps for two seconds.
    if (dt > 1 / 45) slow += dt
    else slow = Math.max(0, slow - dt)
    if (slow > 2 && drawn > N / 3) {
      drawn = Math.floor(drawn / 2)
      slow = 0
    }
    const k = reducedMotion ? 1 : 1 - Math.pow(0.001, dt)
    morph += (progress * 2 - morph) * k
    intro = Math.min(1, intro + dt / 2.6)
    jump = Math.min(1, jump + dt / 1.6)
    pulse += dt
    smooth.x += (pointer.x - smooth.x) * Math.min(1, dt * 8)
    smooth.y += (pointer.y - smooth.y) * Math.min(1, dt * 8)
    const time = reducedMotion ? 0 : (now - t0) / 1000

    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(U.uT, morph)
    gl.uniform1f(U.uJump, jump)
    gl.uniform1f(U.uIntro, intro)
    gl.uniform1f(U.uTime, time)
    gl.uniform1f(U.uPulse, pulse)
    gl.uniform1f(U.uAsp, canvas.width / canvas.height)
    gl.uniform1f(U.uSize, (innerWidth < 760 ? 3.6 : 4.4) * Math.min(devicePixelRatio || 1, 2))
    gl.uniform2f(U.uM, smooth.x, smooth.y)
    const near = Math.abs(smooth.x) < 2
    gl.uniform2f(U.uRot, near ? smooth.x : 0, near ? smooth.y : 0)
    gl.uniform3f(U.uC, dark ? 1 : 0, dark ? 1 : 0, dark ? 1 : 0)
    gl.uniform1f(U.uGain, dark ? 0.8 : 1.1)
    gl.drawArrays(gl.POINTS, 0, drawn)
    if (reducedMotion && intro >= 1 && jump >= 1 && Math.abs(progress * 2 - morph) < 1e-3) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  const onResize = () => {
    resize()
    textShapes()
    wake()
  }
  addEventListener('resize', onResize)
  opts.onOrbital?.(orbitals[0].label)

  return {
    setProgress: (p) => {
      progress = Math.min(1, Math.max(0, p))
      wake()
    },
    setPointer: (x, y) => {
      pointer = { x, y }
    },
    jump: () => {
      if (morph > 0.3) return
      const next = (current + 1) % orbitals.length
      if (!shapes[next]) shapes[next] = sampleOrbital(next, N)
      attr('aA', shapes[current], 3)
      attr('aA2', shapes[next], 3)
      current = next
      jump = reducedMotion ? 1 : 0
      pulse = 0
      opts.onOrbital?.(orbitals[next].label)
      wake()
    },
    setVisible: (v) => {
      visible = v
    },
    setInk: (d) => {
      dark = d
      blend()
      wake()
    },
    destroy: () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', onResize)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
