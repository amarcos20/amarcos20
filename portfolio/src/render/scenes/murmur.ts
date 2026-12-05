import * as THREE from 'three'
import { SceneDef, Ctx, smooth, easeOut, hash, lights, addDust } from '../common'

const NT = 112, NF = 40, PERIOD = 0.8
const win = 4.0
// illustrative synthetic phonocardiogram: S1, S2 and a systolic murmur
const pcg = (time: number) => {
  const ph = ((time % PERIOD) + PERIOD) % PERIOD
  const burst = (c: number, w: number, f: number) => Math.exp(-Math.pow((ph - c) / w, 2)) * Math.sin(ph * f * 6.283)
  const sys = ph > 0.1 && ph < 0.29 ? (0.55 + 0.25 * Math.sin((ph - 0.1) * 16)) * (hash(Math.floor(time * 900)) - 0.5) * 1.5 : 0
  return burst(0.05, 0.03, 55) * 1.0 + burst(0.33, 0.025, 70) * 0.75 + sys
}
const energy = (time: number, j: number) => {
  const ph = ((time % PERIOD) + PERIOD) % PERIOD
  const g = (c: number, w: number) => Math.exp(-Math.pow((ph - c) / w, 2))
  const low = Math.exp(-j / 9)
  let e = g(0.05, 0.035) * low * 1.0 + g(0.33, 0.03) * Math.exp(-j / 12) * 0.8
  if (ph > 0.09 && ph < 0.29) e += 0.45 * Math.exp(-Math.pow((j - 14) / 12, 2)) * (0.7 + 0.5 * hash(time * 50 + j * 3.1))
  return e + 0.03 * hash(time * 31 + j * 7.7)
}
let wave: THREE.Line, surf: THREE.Mesh, winBox: THREE.Mesh
let cells: THREE.Mesh[] = [], back: THREE.Mesh[] = [], pulses: THREE.Mesh[] = [], outBars: THREE.Mesh[] = []
const col = (v: number) => { const c = new THREE.Color(); c.setHSL(0.42 + 0.07 * (1 - v), 0.9, 0.1 + 0.52 * v); return c }

const def: SceneDef = {
  duration: 10,
  setup({ scene }: Ctx) {
    lights(scene); addDust(scene)
    const pts = Array.from({ length: 900 }, (_, i) => new THREE.Vector3((i / 899) * 11 - 5.5, 0, 0))
    wave = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#00e5a0' }))
    wave.position.y = 3.1; scene.add(wave)
    winBox = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.5, 0.05), new THREE.MeshBasicMaterial({ color: '#8ff5cf', transparent: true, opacity: 0.18 }))
    winBox.position.set(0, 3.1, 0); scene.add(winBox)
    const g = new THREE.PlaneGeometry(8.5, 4.4, NT - 1, NF - 1)
    g.rotateX(-Math.PI / 2)
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NT * NF * 3), 3))
    surf = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, flatShading: true, side: THREE.DoubleSide }))
    surf.position.set(-0.8, -0.5, 0); surf.rotation.x = 0.0; scene.add(surf)
    const cm = new THREE.MeshStandardMaterial({ color: '#17202b', emissive: '#00e5a0', emissiveIntensity: 0.15 })
    const cb = new THREE.MeshStandardMaterial({ color: '#17202b', emissive: '#8ff5cf', emissiveIntensity: 0.15 })
    for (let i = 0; i < 9; i++) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.55), cm), b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.55), cb)
      a.position.set(-4.6 + i * 0.95, -3.0, 0.4); b.position.set(-4.6 + i * 0.95, -3.6, 0.4)
      scene.add(a, b); cells.push(a); back.push(b)
    }
    for (let k = 0; k < 2; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), new THREE.MeshBasicMaterial({ color: k ? '#8ff5cf' : '#00e5a0' })); scene.add(p); pulses.push(p) }
    ;['#ff4d6d', '#ffdb13', '#00e5a0'].forEach((c, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6 }))
      m.position.set(5.2 + i * 0.8, -3.2, 0.4); scene.add(m); outBars.push(m)
    })
  },
  frame(t, { camera, ov }) {
    const T = (a: number, b: number) => smooth(a, b, t)
    // scrolling waveform
    const scroll = t * 0.9
    const p = wave.geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < 900; i++) p.setY(i, pcg(scroll + (i / 899) * win * 1.4) * 0.7 * T(0, 0.8))
    p.needsUpdate = true
    winBox.position.x = 3.6 * Math.sin(t * 0.5); (winBox.material as THREE.MeshBasicMaterial).opacity = 0.2 * T(2.2, 3)
    // spectrogram
    const rise = easeOut((t - 2.6) / 2.2)
    const pos = surf.geometry.attributes.position as THREE.BufferAttribute
    const colA = surf.geometry.attributes.color as THREE.BufferAttribute
    for (let j = 0; j < NF; j++) for (let i = 0; i < NT; i++) {
      const idx = j * NT + i
      const e = energy(scroll + (i / (NT - 1)) * win, j)
      pos.setY(idx, e * 2.0 * rise - 0.0)
      const c = col(Math.min(1, e * 1.2)); colA.setXYZ(idx, c.r, c.g, c.b)
    }
    pos.needsUpdate = true; colA.needsUpdate = true; surf.geometry.computeVertexNormals()
    surf.visible = t > 2.4
    // Bi-GRU
    const gv = T(5.2, 6.0)
    cells.forEach((c, i) => { c.scale.setScalar(Math.max(0.001, gv)); back[i].scale.setScalar(Math.max(0.001, gv))
      ;(c.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.15 + 1.2 * Math.max(0, 1 - Math.abs(((t * 1.6) % 9) - i) * 1.2)
      ;(back[i].material as THREE.MeshStandardMaterial).emissiveIntensity = 0.15 + 1.2 * Math.max(0, 1 - Math.abs(8 - ((t * 1.6) % 9) - i) * 1.2) })
    pulses[0].position.set(-4.6 + ((t * 1.6) % 9) * 0.95, -3.0, 0.4); pulses[1].position.set(-4.6 + (8 - ((t * 1.6) % 9)) * 0.95, -3.6, 0.4)
    pulses.forEach((q) => (q.visible = gv > 0.5))
    // output
    const ov2 = easeOut((t - 7.4) / 1.4)
    ;[0.85, 0.3, 0.12].forEach((h, i) => { const hh = Math.max(0.01, h * ov2 * 2.4); outBars[i].scale.y = hh; outBars[i].position.y = -3.7 + hh / 2 })
    const az = -0.45 + 0.35 * Math.sin(t * 0.3)
    camera.position.set(Math.sin(az) * 3 + 0.5, 4.5 - T(2, 5) * 2.2, 15 - T(5, 7) * 0.5); camera.lookAt(0.4, T(2, 5) * -0.8 - 0.1, 0)
    ov.legend([['#00e5a0', 'forward GRU'], ['#8ff5cf', 'backward GRU'], ['#ff4d6d', 'Present'], ['#ffdb13', 'Unknown'], ['#00e5a0', 'Absent']].slice(0, 5) as [string, string][])
    if (t < 2.4) ov.caption('CirCor DigiScope · PhysioNet 2022', 'A phonocardiogram', 'S1 · S2 · systolic murmur (illustrative signal)')
    else if (t < 5.2) ov.caption('Log-mel spectrogram', 'Sound becomes an image', '4 s windows · input to both the 2D CNN and the Bi-GRU')
    else if (t < 7.4) ov.caption('Bidirectional GRU', 'Reads the sequence both ways', '2 layers · 116 k parameters · PyTorch')
    else ov.caption('Patient-level murmur class', 'Present · Unknown · Absent', 'Weighted accuracy 0.767 in 5-fold CV (4 seeds) vs 0.750 for the re-implemented Challenge winner')
    ov.tag('w', new THREE.Vector3(-5.2, 4.1, 0), 'PCG', T(0.4, 1))
    ov.tag('s', new THREE.Vector3(-5.2, 0.6, 0), 'time → · mel ↑', T(3, 4))
  },
}
export default def
