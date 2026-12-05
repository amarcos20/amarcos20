import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export const W = 1280, H = 720
export const PR = 1.5 // 1920x1080 output
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3)
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }

export interface Ctx {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  ov: Overlay
}
export interface SceneDef {
  duration: number
  setup(c: Ctx): void
  frame(t: number, c: Ctx): void
}

export class Overlay {
  root = document.getElementById('ov')!
  cap = document.createElement('div')
  leg = document.createElement('div')
  tags = new Map<string, HTMLDivElement>()
  constructor(private camera: THREE.PerspectiveCamera) {
    this.cap.className = 'cap'
    this.leg.className = 'leg'
    const b = document.createElement('div')
    b.className = 'badge'
    b.innerHTML = '<b>●</b> afonso_marcos'
    this.root.append(this.cap, this.leg, b)
  }
  caption(k: string, t: string, s = '') {
    const html = `<div class="k">${k}</div><div class="t">${t}</div><div class="s">${s}</div>`
    if (this.cap.innerHTML !== html) this.cap.innerHTML = html
  }
  legend(items: [string, string][]) {
    this.leg.innerHTML = items.map(([c, t]) => `<div><i style="background:${c}"></i>${t}</div>`).join('')
  }
  tag(id: string, pos: THREE.Vector3 | null, text: string, opacity = 1) {
    let el = this.tags.get(id)
    if (!el) { el = document.createElement('div'); el.className = 'tag'; this.root.append(el); this.tags.set(id, el) }
    if (!pos || opacity <= 0.01) { el.style.opacity = '0'; return }
    this.camera.updateMatrixWorld()
    const p = pos.clone().project(this.camera)
    el.style.left = `${(p.x * 0.5 + 0.5) * W}px`
    el.style.top = `${(-p.y * 0.5 + 0.5) * H}px`
    el.style.opacity = String(opacity)
    if (el.textContent !== text) el.textContent = text
  }
}

export function makeStage() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(PR)
  renderer.setSize(W, H)
  document.getElementById('stage')!.prepend(renderer.domElement)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#090a0f')
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 200)
  const target = new THREE.WebGLRenderTarget(W * PR, H * PR, { samples: 4, type: THREE.HalfFloatType })
  const composer = new EffectComposer(renderer, target)
  composer.setPixelRatio(PR)
  composer.setSize(W, H)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.6, 0.35))
  composer.addPass(new OutputPass())
  const ov = new Overlay(camera)
  return { renderer, scene, camera, composer, ov }
}

/** subtle backdrop: faint starfield of dots for depth */
export function addDust(scene: THREE.Scene, n = 500, spread = 40) {
  const r = rng(7)
  const pos = new Float32Array(n * 3)
  for (let i = 0; i < n * 3; i++) pos[i] = (r() - 0.5) * spread
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#2b3340', size: 0.05, sizeAttenuation: true })))
}

export function lights(scene: THREE.Scene) {
  scene.add(new THREE.AmbientLight('#8aa0b8', 0.7))
  const d = new THREE.DirectionalLight('#ffffff', 2.2)
  d.position.set(3, 6, 4)
  scene.add(d)
  const e = new THREE.DirectionalLight('#00e5a0', 1.2)
  e.position.set(-5, -2, -3)
  scene.add(e)
}

/** double helix of base pairs; returns group + positions of rungs. hi = index of the highlighted (mutated) base pair */
export function makeHelix(n = 30, height = 7, radius = 0.7, turns = 3, hi = -1, c1 = '#00e5a0', c2 = '#8ff5cf') {
  const g = new THREE.Group()
  const sph = new THREE.SphereGeometry(0.12, 14, 10)
  const m1 = new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.55, roughness: 0.3 })
  const m2 = new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.55, roughness: 0.3 })
  const mh = new THREE.MeshStandardMaterial({ color: '#ff4d6d', emissive: '#ff4d6d', emissiveIntensity: 1.2 })
  const rungs: THREE.Vector3[] = []
  const lp: THREE.Vector3[] = []
  for (let i = 0; i < n; i++) {
    const y = (i / (n - 1) - 0.5) * height
    const a = (i / (n - 1)) * Math.PI * 2 * turns
    const p1 = new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius)
    const p2 = new THREE.Vector3(Math.cos(a + Math.PI) * radius, y, Math.sin(a + Math.PI) * radius)
    const isH = i === hi
    const a1 = new THREE.Mesh(sph, isH ? mh : m1), a2 = new THREE.Mesh(sph, isH ? mh : m2)
    a1.position.copy(p1); a2.position.copy(p2)
    if (isH) { a1.scale.setScalar(1.7); a2.scale.setScalar(1.7) }
    g.add(a1, a2)
    lp.push(p1, p2)
    rungs.push(p1.clone().lerp(p2, 0.5))
  }
  const lg = new THREE.BufferGeometry().setFromPoints(lp)
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#4a5566' })))
  const bb = (side: number) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(lp.filter((_, i) => i % 2 === side)), new THREE.LineBasicMaterial({ color: side ? c2 : c1 }))
  g.add(bb(0), bb(1))
  return { g, rungs }
}

/** flat panel with mono text drawn on a canvas texture */
export function textPlane(lines: string[], w: number, h: number, opts: { title?: string; accent?: string; bg?: string; fs?: number } = {}) {
  const c = document.createElement('canvas')
  const px = 512
  c.width = px; c.height = Math.round((px * h) / w)
  const x = c.getContext('2d')!
  x.fillStyle = opts.bg ?? '#0d0f16'; x.fillRect(0, 0, c.width, c.height)
  x.strokeStyle = opts.accent ?? '#00e5a0'; x.lineWidth = 3; x.strokeRect(2, 2, c.width - 4, c.height - 4)
  const fs = opts.fs ?? 26
  let y = 14 + fs
  if (opts.title) { x.fillStyle = opts.accent ?? '#00e5a0'; x.font = `600 ${fs + 2}px "JetBrains Mono Variable", monospace`; x.fillText(opts.title, 18, y); y += fs * 1.5 }
  x.fillStyle = '#c9d1d9'; x.font = `500 ${fs - 2}px "JetBrains Mono Variable", monospace`
  for (const l of lines) { x.fillText(l, 18, y); y += fs * 1.25 }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }))
  return mesh
}
