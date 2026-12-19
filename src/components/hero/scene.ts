import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * The home scene, driven by scroll ("Monolithe tranché"). A black monolith is
 * built slice by slice at load. Scrolling cuts it apart like a scanner: the
 * slices spread and twist, a ring of light sweeps through them, dimension
 * lines and a floor grid draw in (Ingénieur). Further down the slices close up,
 * face the camera and beat like a loudspeaker membrane at 150 BPM (Axiom).
 * A click bursts the slices apart and they come back together.
 */

export type Scene = {
  /** Scroll progress through the home, 0 to 1. */
  setProgress: (p: number) => void
  setPointer: (x: number, y: number) => void
  jump: () => void
  setVisible: (visible: boolean) => void
  setInk: (dark: boolean) => void
  destroy: () => void
}

type Tier = 'high' | 'low'

function pickTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const small = matchMedia('(max-width: 760px)').matches
  const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4 || !!nav.connection?.saveData
  return small || weak ? 'low' : 'high'
}

// The monolith, in scene units.
const W = 1.3
const H = 2.9
const D = 0.34
// How far the slices spread apart for the scan.
const SPREAD = 0.36
const BPM = 150

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const VERTEX_HEAD = /* glsl */ `
  uniform float uIntro, uScan, uPulse, uBeat, uBeatT, uKick, uSliceH;
  attribute vec4 aSlice; // x: -1 bottom to 1 top, y: side it slides in from, z w: random
  varying float vY;

  // The loudspeaker: a cone push on the beat and a ripple running out from the centre.
  float membrane(vec2 q) {
    float r = length(q * vec2(1.0, 0.8));
    float cone = 0.26 * uBeat * (1.0 - smoothstep(0.0, 1.6, r));
    float ripple = 0.045 * exp(-uBeatT * 4.0) * cos(r * 11.0 - uBeatT * 34.0) * exp(-r * 0.45);
    return uPulse * (cone + ripple);
  }

  void sliceXform(vec3 pos, vec3 nor, out vec3 outPos, out vec3 outNor) {
    float s = aSlice.x;
    float k = s * 0.5 + 0.5;
    float arrive = smoothstep(k * 0.55, k * 0.55 + 0.45, uIntro);
    float away = 1.0 - arrive;
    // Each slice runs a little behind the one above it, so the cut ripples down.
    float sc = smoothstep(0.0, 1.0, clamp(uScan * 1.6 - (1.0 - k) * 0.6, 0.0, 1.0));
    float y = s * (${(H / 2).toFixed(3)} - uSliceH * 0.5) * (1.0 + ${SPREAD.toFixed(2)} * sc + uPulse * (0.035 + uBeat * 0.05));

    vec3 p = pos;
    vec2 q = vec2(p.x, y + p.y);
    float e = 0.01;
    float fx = (membrane(q + vec2(e, 0.0)) - membrane(q - vec2(e, 0.0))) / (2.0 * e);
    float fy = (membrane(q + vec2(0.0, e)) - membrane(q - vec2(0.0, e))) / (2.0 * e);
    p.z += membrane(q);
    vec3 n = normalize(vec3(nor.x - nor.z * fx, nor.y - nor.z * fy, nor.z));

    float twist = sc * s * 0.85 + away * aSlice.y * 1.6 + uKick * (aSlice.z - 0.5) * 2.4;
    float c = cos(twist), si = sin(twist);
    mat3 R = mat3(c, 0.0, -si, 0.0, 1.0, 0.0, si, 0.0, c);
    p = R * p;
    n = R * n;
    p.y += y;
    p.x += away * aSlice.y * 4.5 + uKick * (aSlice.z - 0.5) * 1.8;
    p.z += away * (aSlice.w - 0.5) * 2.0 + uKick * (aSlice.w - 0.5) * 2.2;
    p.y += uKick * s * 0.45;
    outPos = p;
    outNor = n;
  }
`

const FRAGMENT_HEAD = /* glsl */ `
  uniform float uScan, uScanY, uGlow;
  varying float vY;
`

const FINISH = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.06 },
    uVignette: { value: 0.35 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVignette; varying vec2 vUv;
    float n(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float g = n(vUv * vec2(1920.0, 1080.0) + fract(uTime) * 100.0) - 0.5;
      float v = smoothstep(1.2, 0.2, length(vUv - 0.5) * 1.6);
      c.rgb = mix(c.rgb, c.rgb * v, uVignette) + g * uGrain;
      gl_FragColor = c;
    }`,
}

/** Lines that fade along their length, for the floor grid. */
function fadingLines() {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(0xffffff) }, uOpacity: { value: 0 } },
    vertexShader: /* glsl */ `attribute float aAlpha; varying float vA; void main(){ vA = aAlpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uOpacity; varying float vA; void main(){ gl_FragColor = vec4(uColor, vA * uOpacity); }`,
    transparent: true,
    depthWrite: false,
  })
}

function floorGrid(material: THREE.Material) {
  const n = 14
  const step = 0.5
  const L = n * step
  const pos: number[] = []
  const alpha: number[] = []
  for (let i = -n; i <= n; i++) {
    const a = Math.pow(1 - Math.abs(i) / n, 1.6)
    const o = i * step
    // Each line goes dark at both ends and is brightest in the middle.
    pos.push(-L, 0, o, 0, 0, o, 0, 0, o, L, 0, o)
    pos.push(o, 0, -L, o, 0, 0, o, 0, 0, o, 0, L)
    alpha.push(0, a, a, 0, 0, a, a, 0)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aAlpha', new THREE.Float32BufferAttribute(alpha, 1))
  return new THREE.LineSegments(g, material)
}

/** A small mono label, drawn once into a texture and tinted by the ink colour. */
function label(text: string) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 64
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.font = '400 30px "JetBrains Mono Variable", ui-monospace, monospace'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 8, 32)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(0.64, 0.16, 1)
  return sprite
}

export function createScene({ canvas, reducedMotion }: { canvas: HTMLCanvasElement; reducedMotion: boolean }): Scene | null {
  if (!canvas.getContext('webgl2')) return null
  const tier = pickTier()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier === 'high', powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 0, 8)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04).texture
  scene.environment = env
  room.dispose()

  // The monolith: one instanced box per slice, moved in the vertex shader.
  const N = tier === 'high' ? 28 : 18
  const sliceH = H / N
  const uniforms = {
    uIntro: { value: reducedMotion ? 1 : 0 },
    uScan: { value: 0 },
    uPulse: { value: 0 },
    uBeat: { value: 0 },
    uBeatT: { value: 10 },
    uKick: { value: 0 },
    uSliceH: { value: sliceH },
    uScanY: { value: 0 },
    uGlow: { value: 2.2 },
  }
  const material =
    tier === 'high'
      ? new THREE.MeshPhysicalMaterial({
          color: 0x050505,
          metalness: 0.3,
          roughness: 0.14,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          envMapIntensity: 1,
        })
      : new THREE.MeshStandardMaterial({ color: 0x0c0c0c, metalness: 0.45, roughness: 0.18, envMapIntensity: 1.6 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX_HEAD}`)
      .replace(
        '#include <beginnormal_vertex>',
        `vec3 objectNormal; vec3 slicePos;\nsliceXform(position, normal, slicePos, objectNormal);\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif`,
      )
      .replace('#include <begin_vertex>', 'vec3 transformed = slicePos;\nvY = slicePos.y;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT_HEAD}`)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(uScan * uGlow * exp(-pow((vY - uScanY) * 24.0, 2.0)));`,
      )
  }
  const sliceGeo = new THREE.BoxGeometry(W, sliceH * 0.994, D, tier === 'high' ? 24 : 14, 2, 1)
  const slices = new Float32Array(N * 4)
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < N; i++) slices.set([(i / (N - 1)) * 2 - 1, i % 2 ? 1 : -1, rnd(), rnd()], i * 4)
  sliceGeo.setAttribute('aSlice', new THREE.InstancedBufferAttribute(slices, 4))
  const monolith = new THREE.InstancedMesh(sliceGeo, material, N)
  monolith.frustumCulled = false
  const holder = new THREE.Group()
  holder.add(monolith)
  scene.add(holder)

  // The scanner: a ring of light that sweeps up and down through the slices.
  const ink = new THREE.Color(0xffffff)
  const ringMat = new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0, depthWrite: false })
  const ring = new THREE.Group()
  for (const r of [0.98, 1.06]) {
    const curve = new THREE.EllipseCurve(0, 0, r, r, 0, Math.PI * 2, false, 0)
    const loop = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(curve.getPoints(128)), ringMat)
    loop.rotation.x = Math.PI / 2
    ring.add(loop)
  }
  holder.add(ring)

  // Dimension lines, drawn like an engineering drawing next to the stack.
  const dimMat = new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0, depthWrite: false })
  const dimCount = (N + 8) * 2
  const dimPos = new Float32Array(dimCount * 3)
  const dims = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dimPos, 3)), dimMat)
  dims.frustumCulled = false
  holder.add(dims)
  const heightLabel = label(`N ${N}`)
  const countLabel = label(`Δ ${SPREAD.toFixed(2)}`)
  holder.add(heightLabel, countLabel)
  const drawDims = (scan: number) => {
    const half = (H / 2 - sliceH / 2) * (1 + SPREAD * scan) + sliceH / 2
    const x = 1.32
    let i = 0
    const seg = (ax: number, ay: number, bx: number, by: number) => {
      dimPos.set([ax, ay, 0, bx, by, 0], i)
      i += 6
    }
    seg(x, -half, x, half)
    seg(0.78, half, x + 0.1, half)
    seg(0.78, -half, x + 0.1, -half)
    // Arrow heads.
    seg(x, half, x - 0.035, half - 0.1)
    seg(x, half, x + 0.035, half - 0.1)
    seg(x, -half, x - 0.035, -half + 0.1)
    for (let k = 0; k < N; k++) {
      const y = ((k / (N - 1)) * 2 - 1) * (H / 2 - sliceH / 2) * (1 + SPREAD * scan)
      seg(x, y, x + (k % 5 === 0 ? 0.09 : 0.045), y)
    }
    seg(x, -half, x + 0.035, -half + 0.1)
    dims.geometry.getAttribute('position').needsUpdate = true
    heightLabel.position.set(x + 0.42, 0.12, 0)
    countLabel.position.set(x + 0.42, -0.08, 0)
  }
  drawDims(0)

  // A floor grid that fades into the dark.
  const gridMat = fadingLines()
  const grid = floorGrid(gridMat)
  grid.position.y = -2.35
  scene.add(grid)

  // Deep dust for depth.
  const dustCount = tier === 'high' ? 1400 : 600
  const dust = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    const r = 4 + Math.random() * 14
    const t = Math.random() * Math.PI * 2
    const p = Math.acos(2 * Math.random() - 1)
    // Keep every speck well behind the camera's near field.
    dust.set([r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), Math.min(1.5, r * Math.cos(p) - 6)], i * 3)
  }
  const dustMat = new THREE.PointsMaterial({ color: ink, size: 0.02, transparent: true, opacity: 0.3, depthWrite: false })
  const dustPts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dust, 3)), dustMat)
  scene.add(dustPts)

  // Lights: a key that follows the pointer, a hard rim from behind and above.
  const key = new THREE.DirectionalLight(0xffffff, 1.6)
  key.position.set(3, 3, 4)
  const rim = new THREE.DirectionalLight(0xffffff, 3)
  rim.position.set(-3, 2.5, -4)
  const top = new THREE.DirectionalLight(0xffffff, 1.2)
  top.position.set(0.5, 6, 1)
  scene.add(key, rim, top)

  // Post: bloom, grain, vignette. Skipped on the light tier.
  let composer: EffectComposer | null = null
  let bloom: UnrealBloomPass | null = null
  let finish: ShaderPass | null = null
  if (tier === 'high') {
    composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.5, 0.82)
    composer.addPass(bloom)
    finish = new ShaderPass(FINISH)
    composer.addPass(finish)
    composer.addPass(new OutputPass())
  }

  let dark = true
  const applyInk = () => {
    scene.background = new THREE.Color(dark ? 0x000000 : 0xffffff)
    // Tone mapping would turn the white page grey: the light theme goes without.
    renderer.toneMapping = dark ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping
    material.needsUpdate = true
    // Bloom on a white page washes everything grey.
    if (bloom) bloom.enabled = dark
    ink.set(dark ? 0xffffff : 0x000000)
    ringMat.color.copy(ink)
    dimMat.color.copy(ink)
    dustMat.color.copy(ink)
    gridMat.uniforms.uColor.value.copy(ink)
    ;(heightLabel.material as THREE.SpriteMaterial).color.copy(ink)
    ;(countLabel.material as THREE.SpriteMaterial).color.copy(ink)
    // On white, the scan line reads as a dark cut rather than a glow.
    uniforms.uGlow.value = dark ? 2.2 : 1.2
    if (finish) finish.uniforms.uGrain.value = dark ? 0.06 : 0.03
    if (finish) finish.uniforms.uVignette.value = dark ? 0.35 : 0
  }
  applyInk()

  let baseZ = 8
  let wide = true
  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const dpr = Math.min(devicePixelRatio || 1, tier === 'high' ? 1.75 : 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    composer?.setPixelRatio(dpr)
    composer?.setSize(w, h)
    camera.aspect = w / Math.max(1, h)
    wide = camera.aspect > 1.1
    // Keep the stack whole on narrow screens.
    baseZ = camera.aspect < 0.8 ? 8 / Math.max(0.6, camera.aspect * 1.2) : 8
    camera.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  // State, eased every frame.
  let progress = 0
  let pointer = { x: 0, y: 0 }
  const smooth = { x: 0, y: 0, p: 0, kick: 0, flash: 0 }
  let kick = 0
  let intro = reducedMotion ? 1 : 0
  let visible = true
  let raf = 0
  let last = performance.now()
  const t0 = last

  const frame = (now: number) => {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const time = (now - t0) / 1000
    const motion = reducedMotion ? 0 : 1

    const wasIntro = intro
    intro = Math.min(1, intro + dt / 3)
    if (wasIntro < 0.96 && intro >= 0.96) smooth.flash = 1
    smooth.flash = Math.max(0, smooth.flash - dt * 1.6)
    kick = Math.max(0, kick - dt * 0.8)
    smooth.kick += (kick - smooth.kick) * Math.min(1, dt * (kick > smooth.kick ? 10 : 3))

    // Scroll, eased so a flick still reads as a movement.
    smooth.p += (progress - smooth.p) * Math.min(1, dt * 2.6)
    const p = smooth.p
    const scan = ss(0.1, 0.42, p) * (1 - ss(0.68, 0.86, p))
    const pulse = ss(0.74, 0.93, p)
    const away = Math.max(scan, pulse)

    // 150 BPM kick: a sharp attack and a quick decay.
    const beatT = motion ? time % (60 / BPM) : 10
    const beat = motion ? Math.exp(-beatT * 9) : 0

    smooth.x += (pointer.x - smooth.x) * Math.min(1, dt * 3)
    smooth.y += (pointer.y - smooth.y) * Math.min(1, dt * 3)

    uniforms.uIntro.value = intro
    uniforms.uScan.value = scan
    uniforms.uPulse.value = pulse * motion
    uniforms.uBeat.value = beat
    uniforms.uBeatT.value = beatT
    uniforms.uKick.value = smooth.kick
    const reach = (H / 2) * (1 + SPREAD * scan)
    const scanY = motion ? Math.sin(time * 0.8) * reach * 0.92 : 0
    uniforms.uScanY.value = scanY

    // Three-quarter view at rest, turned for the scan, square for the membrane.
    const sway = Math.sin(time * 0.25) * 0.16 * motion * (1 - pulse)
    holder.rotation.y = (0.55 + 0.1 * scan) * (1 - pulse) + 0.22 * pulse + sway + smooth.x * (0.45 - 0.25 * pulse)
    holder.rotation.x = -smooth.y * 0.18
    // The object makes room for the text: right of Ingénieur, left of Axiom.
    const side = wide ? 0.95 * scan - 0.95 * pulse : 0
    holder.position.x = side
    holder.position.y = wide ? 0 : 0.42 * away
    camera.position.x = side * 0.25
    camera.position.y = 1 * scan + 0.15 * (1 - away)
    camera.position.z = baseZ * (1 + 0.22 * scan - 0.06 * pulse)
    camera.lookAt(side * 0.6, holder.position.y * 0.6 + 0.1 * scan, 0)
    // Facing the camera, the slices would mirror the whole room: dim it.
    material.envMapIntensity = (tier === 'high' ? 1 : 1.6) * (1 - 0.6 * pulse) * (dark ? 1 : 0.45)

    ring.position.y = scanY
    ringMat.opacity = scan * (dark ? 0.7 : 0.6)
    ring.scale.setScalar(1 + 0.02 * Math.sin(time * 3) * motion)
    if (scan > 0.001) drawDims(scan)
    dimMat.opacity = ss(0.3, 0.8, scan) * (dark ? 0.55 : 0.65)
    ;(heightLabel.material as THREE.SpriteMaterial).opacity = dimMat.opacity
    ;(countLabel.material as THREE.SpriteMaterial).opacity = dimMat.opacity * 0.7
    gridMat.uniforms.uOpacity.value = scan * (dark ? 0.32 : 0.22)
    grid.position.x = side

    dustPts.rotation.y = time * 0.01 * motion
    dustPts.scale.setScalar(1 + beat * pulse * 0.025)
    key.position.set(smooth.x * 2.5 + 2, smooth.y * 2 + 3, 4)
    rim.intensity = 3 + beat * pulse * 4

    renderer.toneMappingExposure = 1 + smooth.flash * 1.2 + (dark ? beat * pulse * 0.3 : 0)
    if (bloom) bloom.strength = (dark ? 0.45 - 0.2 * pulse : 0.08) + smooth.flash * 1.1 + (dark ? beat * pulse * 0.35 : 0)
    if (finish) finish.uniforms.uTime.value = time
    if (composer) composer.render()
    else renderer.render(scene, camera)

    const settled = reducedMotion && intro >= 1 && kick === 0 && smooth.kick < 1e-3 && Math.abs(progress - smooth.p) < 1e-4
    if (visible && !document.hidden && !settled) raf = requestAnimationFrame(frame)
  }
  const wake = () => {
    if (!raf && visible) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  const onVis = () => !document.hidden && wake()
  document.addEventListener('visibilitychange', onVis)
  wake()

  return {
    setProgress: (p) => {
      progress = Math.min(1, Math.max(0, p))
      wake()
    },
    setPointer: (x, y) => {
      pointer = { x, y }
      wake()
    },
    jump: () => {
      if (intro < 1) return
      kick = 1
      wake()
    },
    setVisible: (v) => {
      visible = v
      wake()
    },
    setInk: (d) => {
      dark = d
      applyInk()
      wake()
    },
    destroy: () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | undefined
        if (mat && 'map' in mat) (mat as THREE.SpriteMaterial).map?.dispose()
        mat?.dispose?.()
      })
      env.dispose()
      pmrem.dispose()
      composer?.dispose()
      renderer.dispose()
    },
  }
}
