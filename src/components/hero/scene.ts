import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * The home scene: a crystal of dark glass built from hundreds of shards, with
 * electrons on three orbits around it. At load the shards fly in from the dark
 * and weld together in a flash. Pointing at Axiom cracks it open; pointing at
 * Ingénieur calms it and sharpens the orbits; a click shatters it and it
 * pulls itself back together.
 */

export type World = 'ingenieur' | 'axiom' | null

export type Scene = {
  setFocus: (world: World) => void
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

// A stable pseudo-random value per position, so shared corners move together
// and the crystal stays closed.
const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}

function crystalGeometry(detail: number) {
  const ico = new THREE.IcosahedronGeometry(1, detail).toNonIndexed()
  const src = ico.getAttribute('position')
  const tris = src.count / 3
  const pos: number[] = []
  const center: number[] = []
  const rand: number[] = []
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
  const c = new THREE.Vector3()
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  for (let t = 0; t < tris; t++) {
    for (let k = 0; k < 3; k++) {
      v[k].fromBufferAttribute(src, t * 3 + k)
      // Squash into a long cut gem and roughen the surface a little.
      const r = 1 + (hash(v[k].x, v[k].y, v[k].z) - 0.5) * 0.22
      v[k].multiplyScalar(r)
      v[k].y *= 1.35
    }
    c.copy(v[0]).add(v[1]).add(v[2]).divideScalar(3)
    const apex = c.clone().multiplyScalar(0.18)
    const faces = [
      [v[0], v[1], v[2]],
      [v[0], apex, v[1]],
      [v[1], apex, v[2]],
      [v[2], apex, v[0]],
    ]
    const r4 = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd()]
    for (const f of faces) {
      for (const p of f) {
        pos.push(p.x, p.y, p.z)
        center.push(c.x, c.y, c.z)
        rand.push(...r4)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aCenter', new THREE.Float32BufferAttribute(center, 3))
  g.setAttribute('aRand', new THREE.Float32BufferAttribute(rand, 4))
  g.computeVertexNormals()
  ico.dispose()
  return g
}

const SHARD_VERTEX = /* glsl */ `
  vec3 axis = normalize(aRand.xyz + 1e-4);
  float own = 0.45 + aRand.w * 1.3;
  float arrive = 1.0 - smoothstep(aRand.w * 0.55, aRand.w * 0.55 + 0.45, uIntro);
  float spread = uExplode * own + arrive * (5.0 + aRand.w * 6.0);
  float ang = spread * (1.2 + aRand.w * 2.0) + arrive * 6.0;
  mat3 R = rotAxis(axis, ang);
  vec3 dir = normalize(aCenter + 1e-4);
  vec3 rel = position - aCenter;
  vec3 transformed = aCenter + R * rel + dir * spread;
  transformed += vec3(sin(uTime * 0.9 + aRand.x * 30.0), cos(uTime * 0.7 + aRand.y * 30.0), sin(uTime * 0.8 + aRand.z * 30.0)) * 0.035 * uExplode;
`

const ROT_AXIS = /* glsl */ `
  uniform float uExplode, uIntro, uTime;
  attribute vec3 aCenter;
  attribute vec4 aRand;
  mat3 rotAxis(vec3 a, float r) {
    float s = sin(r), c = cos(r), o = 1.0 - c;
    return mat3(
      o*a.x*a.x + c,     o*a.x*a.y + a.z*s, o*a.z*a.x - a.y*s,
      o*a.x*a.y - a.z*s, o*a.y*a.y + c,     o*a.y*a.z + a.x*s,
      o*a.z*a.x + a.y*s, o*a.y*a.z - a.x*s, o*a.z*a.z + c);
  }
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

export function createScene({ canvas, reducedMotion }: { canvas: HTMLCanvasElement; reducedMotion: boolean }): Scene | null {
  if (!canvas.getContext('webgl2')) return null
  const tier = pickTier()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier === 'high', powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  camera.position.set(0, 0, 7.2)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04).texture
  scene.environment = env
  room.dispose()

  // The crystal.
  const uniforms = { uExplode: { value: 0 }, uIntro: { value: reducedMotion ? 1 : 0 }, uTime: { value: 0 } }
  const material =
    tier === 'high'
      ? new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          metalness: 0,
          roughness: 0.06,
          transmission: 1,
          thickness: 1.4,
          ior: 1.55,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.4,
          flatShading: true,
        })
      : new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.95, roughness: 0.12, envMapIntensity: 2.2, flatShading: true })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${ROT_AXIS}`)
      .replace('#include <begin_vertex>', SHARD_VERTEX)
  }
  const crystal = new THREE.Mesh(crystalGeometry(tier === 'high' ? 3 : 2), material)
  const holder = new THREE.Group()
  holder.add(crystal)
  holder.scale.setScalar(0.86)
  scene.add(holder)

  // Three electron orbits, nodding to the orbitals of the earlier version.
  const orbits = new THREE.Group()
  const ringMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })
  const electronMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: tier === 'high' ? 0.05 : 0.07,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const electrons: { pts: THREE.Points; speed: number; phase: number; ring: THREE.EllipseCurve }[] = []
  ;[
    [2.3, 1.0, 0.35, 0.0, 0.9],
    [2.05, 0.85, -0.5, 1.1, -1.25],
    [2.55, 0.7, 1.15, -0.6, 0.7],
  ].forEach(([a, b, rx, ry, speed], i) => {
    const ring = new THREE.EllipseCurve(0, 0, a, b, 0, Math.PI * 2, false, 0)
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ring.getPoints(160)), ringMat)
    const trail = new Float32Array(48 * 3)
    const pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(trail, 3)), electronMat)
    const g = new THREE.Group()
    g.add(line, pts)
    g.rotation.set(rx, ry, i * 0.4)
    orbits.add(g)
    electrons.push({ pts, speed, phase: i * 2.1, ring })
  })
  orbits.scale.setScalar(0.9)
  scene.add(orbits)

  // Deep dust for depth.
  const dustCount = tier === 'high' ? 1800 : 700
  const dust = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    const r = 4 + Math.random() * 14
    const t = Math.random() * Math.PI * 2
    const p = Math.acos(2 * Math.random() - 1)
    // Keep every speck well behind the camera's near field.
    dust.set([r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), Math.min(1.5, r * Math.cos(p) - 6)], i * 3)
  }
  const dustMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.02, transparent: true, opacity: 0.35, depthWrite: false })
  const dustPts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dust, 3)), dustMat)
  scene.add(dustPts)

  // Lights: a key that follows the pointer, a hard rim from behind.
  const key = new THREE.DirectionalLight(0xffffff, 1.3)
  key.position.set(3, 3, 4)
  const rim = new THREE.DirectionalLight(0xffffff, 2.4)
  rim.position.set(-3, 1, -4)
  scene.add(key, rim)

  // Post: bloom, grain, vignette. Skipped on the light tier.
  let composer: EffectComposer | null = null
  let bloom: UnrealBloomPass | null = null
  let finish: ShaderPass | null = null
  if (tier === 'high') {
    composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0.45, 0.86)
    composer.addPass(bloom)
    finish = new ShaderPass(FINISH)
    composer.addPass(finish)
    composer.addPass(new OutputPass())
  }

  let dark = true
  const applyInk = () => {
    scene.background = new THREE.Color(dark ? 0x000000 : 0xffffff)
    const ink = dark ? 0xffffff : 0x000000
    ringMat.color.set(ink)
    electronMat.color.set(ink)
    dustMat.color.set(ink)
    electronMat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
    electronMat.needsUpdate = true
    if (tier === 'low') (material as THREE.MeshStandardMaterial).color.set(dark ? 0x2a2a2a : 0x1a1a1a)
    if (finish) finish.uniforms.uGrain.value = dark ? 0.06 : 0.035
    if (finish) finish.uniforms.uVignette.value = dark ? 0.35 : 0.08
  }
  applyInk()

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const dpr = Math.min(devicePixelRatio || 1, tier === 'high' ? 1.75 : 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    composer?.setPixelRatio(dpr)
    composer?.setSize(w, h)
    camera.aspect = w / Math.max(1, h)
    // Keep the crystal whole on narrow screens.
    camera.position.z = camera.aspect < 0.8 ? 7.2 / Math.max(0.55, camera.aspect * 1.15) : 7.2
    // Lift the scene a little so the links below have room.
    camera.setViewOffset(w, h, 0, h * (camera.aspect < 0.8 ? 0.14 : 0.06), w, h)
    camera.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  // State, eased every frame.
  let focus: World = null
  let pointer = { x: 0, y: 0 }
  const smooth = { x: 0, y: 0, explode: 0, rings: 0, flash: 0 }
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
    intro = Math.min(1, intro + dt / 2.8)
    if (wasIntro < 0.92 && intro >= 0.92) smooth.flash = 1
    smooth.flash = Math.max(0, smooth.flash - dt * 1.4)
    kick = Math.max(0, kick - dt * 0.9)

    const target = focus === 'axiom' ? 0.16 + 0.06 * Math.pow(Math.max(0, Math.sin(time * 7.3)), 8) * motion : 0
    smooth.explode += (target + kick * 2.6 - smooth.explode) * Math.min(1, dt * (kick > 0 ? 9 : 4))
    smooth.rings += ((focus === 'ingenieur' ? 1 : focus === 'axiom' ? 0.08 : 0.35) * intro - smooth.rings) * Math.min(1, dt * 3)
    smooth.x += (pointer.x - smooth.x) * Math.min(1, dt * 3)
    smooth.y += (pointer.y - smooth.y) * Math.min(1, dt * 3)

    uniforms.uExplode.value = smooth.explode
    uniforms.uIntro.value = intro
    uniforms.uTime.value = time * motion

    holder.rotation.y = time * 0.18 * motion + smooth.x * 0.6
    holder.rotation.x = -smooth.y * 0.35 + 0.12
    holder.rotation.z = Math.sin(time * 0.3) * 0.05 * motion
    orbits.rotation.y = smooth.x * 0.3
    orbits.rotation.x = -smooth.y * 0.2
    dustPts.rotation.y = time * 0.01 * motion
    key.position.set(smooth.x * 2.5 + 2, smooth.y * 2 + 3, 4)

    ringMat.opacity = smooth.rings * (dark ? 0.32 : 0.45)
    electronMat.opacity = Math.min(1, smooth.rings * 1.6 + 0.15 * intro)
    electrons.forEach((e) => {
      const arr = (e.pts.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array
      const head = (time * e.speed * 0.25 * motion + e.phase) % 1
      for (let i = 0; i < 48; i++) {
        const u = (head - i * 0.0025 + 2) % 1
        const p = e.ring.getPoint(u)
        arr[i * 3] = p.x
        arr[i * 3 + 1] = p.y
        arr[i * 3 + 2] = 0
      }
      e.pts.geometry.getAttribute('position').needsUpdate = true
    })

    renderer.toneMappingExposure = 0.95 + smooth.flash * 1.4
    if (bloom) bloom.strength = (dark ? 0.4 : 0.1) + smooth.flash * 1.2 + (focus === 'axiom' ? 0.15 : 0)
    if (finish) finish.uniforms.uTime.value = time
    if (composer) composer.render()
    else renderer.render(scene, camera)

    const settled = reducedMotion && intro >= 1 && kick === 0 && Math.abs(smooth.explode - target) < 1e-3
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
    setFocus: (w) => {
      focus = w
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
      })
      material.dispose()
      ringMat.dispose()
      electronMat.dispose()
      dustMat.dispose()
      env.dispose()
      pmrem.dispose()
      composer?.dispose()
      renderer.dispose()
    },
  }
}
