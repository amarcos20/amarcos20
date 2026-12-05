import * as THREE from 'three'
import { SceneDef, Ctx, smooth, lights, addDust } from '../common'
import data from '../data/cadd.json'

// Real structures from the project: Abl inhibitor 06 (AST-487) and its modified analogue (SDF files, heavy atoms).
// Atoms of the modified molecule are mapped onto the original by graph matching (all but one heavy atom).
const COL: Record<string, string> = { C: '#c9a8f5', N: '#6b8cf0', O: '#ff4d6d', F: '#9fe3ff' }
const RAD: Record<string, number> = { C: 0.26, N: 0.27, O: 0.26, F: 0.23 }
const SC = 0.5
const A = data.A, B = data.B
const nA = A.el.length
const mapAB = data.map as number[]
const nodeOfB = new Map<number, number>()
mapAB.forEach((j, i) => { if (j >= 0) nodeOfB.set(j, i) })
const extra: number[] = []
B.el.forEach((_, j) => { if (!nodeOfB.has(j)) { nodeOfB.set(j, nA + extra.length); extra.push(j) } })
const keyOf = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)

interface Bond { a: number; b: number; kind: 'keep' | 'out' | 'in' }
const bonds: Bond[] = []
const inB = new Set(B.bonds.map(([p, q]) => keyOf(nodeOfB.get(p)!, nodeOfB.get(q)!)))
const inA = new Set(A.bonds.map(([p, q]) => keyOf(p, q)))
for (const [p, q] of A.bonds) bonds.push({ a: p, b: q, kind: inB.has(keyOf(p, q)) ? 'keep' : 'out' })
for (const [p, q] of B.bonds) { const a = nodeOfB.get(p)!, b = nodeOfB.get(q)!; if (!inA.has(keyOf(a, b))) bonds.push({ a, b, kind: 'in' }) }

const v = (xyz: number[]) => new THREE.Vector3(xyz[0], xyz[1], xyz[2]).multiplyScalar(SC)
const posA = A.xyz.map(v), posB = B.xyz.map(v)
let group: THREE.Group
let atoms: THREE.Mesh[] = [], sticks: THREE.Mesh[] = [], halos: THREE.Mesh[] = []
// The modified molecule keeps the skeleton of the original (every kept bond stays ~1.5 A in the original frame),
// so matched atoms stay put. The new atoms are placed from the modified structure's own geometry, relative to
// the atom they attach to.
const extraPos = new Map<number, THREE.Vector3>()
for (let pass = 0; pass < 3; pass++) for (const [p, q] of B.bonds) for (const [x, y] of [[p, q], [q, p]]) {
  const nx = nodeOfB.get(x)!, ny = nodeOfB.get(y)!
  if (nx < nA && ny >= nA && !extraPos.has(ny)) extraPos.set(ny, posA[nx].clone().add(posB[y]).sub(posB[x]))
  else if (nx >= nA && ny >= nA && extraPos.has(nx) && !extraPos.has(ny)) extraPos.set(ny, extraPos.get(nx)!.clone().add(posB[y]).sub(posB[x]))
}
const parentPos = (n: number) => extraPos.get(n)!
const startPos = (n: number) => (n < nA ? posA[n] : parentPos(n))
const endPos = (n: number) => (n < nA ? posA[n] : parentPos(n))
const elOf = (n: number) => (n < nA ? A.el[n] : B.el[extra[n - nA]])

const def: SceneDef = {
  duration: 10,
  setup({ scene }: Ctx) {
    lights(scene); addDust(scene)
    group = new THREE.Group(); scene.add(group)
    const total = nA + extra.length
    for (let n = 0; n < total; n++) {
      const e = elOf(n)
      const m = new THREE.Mesh(new THREE.SphereGeometry(RAD[e] ?? 0.26, 24, 16), new THREE.MeshStandardMaterial({ color: COL[e] ?? '#ccc', roughness: 0.3, metalness: 0.05, emissive: COL[e] ?? '#ccc', emissiveIntensity: 0.12 }))
      group.add(m); atoms.push(m)
    }
    // halos mark what changes: the original carbonyl O (leaves) and the new C–O group (arrives)
    const changed = [...mapAB.map((j, i) => (j < 0 ? i : -1)).filter((i) => i >= 0), ...extra.map((_, k) => nA + k)]
    for (const n of changed) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), new THREE.MeshBasicMaterial({ color: n < nA ? '#ff4d6d' : '#ffffff', transparent: true, opacity: 0.0, depthWrite: false }))
      h.userData.n = n; group.add(h); halos.push(h)
    }
    const cg = new THREE.CylinderGeometry(0.07, 0.07, 1, 10)
    for (let i = 0; i < bonds.length; i++) {
      const m = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: '#d8cdf5', roughness: 0.4, emissive: '#6b5aa0', emissiveIntensity: 0.25 }))
      group.add(m); sticks.push(m)
    }
  },
  frame(t, { camera, ov }) {
    const T = (a: number, b: number) => smooth(a, b, t)
    const intro = T(0, 1.1)
    // per-atom progress, staggered along x so the change sweeps across the molecule
    const prog = (n: number) => {
      const p = startPos(n), x = (p.x / (SC * 11) + 0.5)
      return smooth(0, 1, (t - (3.0 + x * 1.5)) / 2.2)
    }
    const cur: THREE.Vector3[] = []
    atoms.forEach((m, n) => {
      const u = prog(n)
      const p = startPos(n).clone().lerp(endPos(n), u)
      cur.push(p); m.position.copy(p)
      let s = intro
      if (n < nA && mapAB[n] < 0) s *= 1 - u
      if (n >= nA) s *= u
      m.scale.setScalar(Math.max(0.001, s))
    })
    const up = new THREE.Vector3(0, 1, 0)
    sticks.forEach((m, i) => {
      const bd = bonds[i], pa = cur[bd.a], pb = cur[bd.b]
      const ua = prog(bd.a), ub = prog(bd.b), u = (ua + ub) / 2
      const w = intro * (bd.kind === 'keep' ? 1 : bd.kind === 'out' ? 1 - u : u)
      const d = pb.clone().sub(pa), len = d.length()
      m.position.copy(pa).addScaledVector(d, 0.5)
      m.quaternion.setFromUnitVectors(up, d.normalize())
      m.scale.set(Math.max(0.001, w), Math.max(0.001, len), Math.max(0.001, w))
      m.visible = w > 0.02
    })
    halos.forEach((h) => {
      const n = h.userData.n as number, u = prog(n)
      h.position.copy(cur[n])
      const pulse = 0.5 + 0.5 * Math.sin(t * 5)
      const on = n < nA ? 1 - smooth(0.7, 1, u) : smooth(0.2, 0.6, u)
      ;(h.material as THREE.MeshBasicMaterial).opacity = (0.10 + 0.10 * pulse) * on * smooth(1.8, 2.6, t)
      h.scale.setScalar(1 + 0.15 * pulse)
    })
    group.rotation.y = t * 0.42
    group.rotation.x = -0.25 + 0.1 * Math.sin(t * 0.5)
    camera.position.set(0, 0.6, 14.5 - 1.2 * T(0, 2))
    camera.lookAt(0, 0, 0)
    ov.legend([[COL.C, 'C'], [COL.N, 'N'], [COL.O, 'O'], [COL.F, 'F']])
    if (t < 3.0) ov.caption('Abl kinase inhibitor 06 · AST-487', 'The original ligand', 'C26H30F3N7O2 · MW 529.6 · XLogP3 3.84 · ESOL log S −5.17')
    else if (t < 6.0) ov.caption('Structure-based redesign', 'The scaffold is modified', 'Urea C=O becomes an enol C=C–OH; the pyrimidine ring is partly saturated')
    else ov.caption('Modified analogue', 'Same skeleton, new groups', 'C27H36F3N7O2 · MW 547.6 · XLogP3 4.43 · ESOL log S −5.53 · docking + SwissADME')
    const site = group.localToWorld(cur[nA].clone())
    ov.tag('l', site.add(new THREE.Vector3(0, 1.1, 0)), t < 4.4 ? 'urea C=O' : 'enol C=C–OH', T(1.8, 2.6))
  },
}
export default def
