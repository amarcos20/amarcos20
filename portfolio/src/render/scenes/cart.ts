import * as THREE from 'three'
import { SceneDef, Ctx, smooth, rng, lights, addDust } from '../common'

interface Node { x0: number; x1: number; y0: number; y1: number; idx: number[]; axis?: 0 | 1; thr?: number; l?: Node; r?: Node; depth: number; order: number; p: number }
const r = rng(11)
const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r())
const pts: { x: number; y: number; z: number; c: number }[] = []
for (let i = 0; i < 520; i++) pts.push({ x: gauss() * 1.35, y: gauss() * 1.2, z: (r() - 0.5) * 1.0, c: 0 })
for (let i = 0; i < 40; i++) pts.push({ x: 1.7 + gauss() * 0.65, y: 1.5 + gauss() * 0.6, z: (r() - 0.5) * 1.0, c: 1 })
const gini = (a: number, n: number) => (n ? 2 * (a / n) * (1 - a / n) : 0)
let counter = 0
function grow(b: Omit<Node, 'axis' | 'thr' | 'l' | 'r' | 'order' | 'p'>): Node {
  const n: Node = { ...b, order: 0, p: b.idx.filter((i) => pts[i].c).length / Math.max(1, b.idx.length) }
  if (b.depth >= 4 || b.idx.length < 14) return n
  let best = { g: gini(n.p * b.idx.length, b.idx.length), axis: 0 as 0 | 1, thr: 0 }, found = false
  for (const axis of [0, 1] as const) {
    const key = axis ? 'y' : 'x'
    const s = [...b.idx].sort((i, j) => pts[i][key] - pts[j][key])
    let pos = 0
    for (let k = 0; k < s.length - 1; k++) {
      pos += pts[s[k]].c
      if (k < 6 || s.length - k < 6) continue
      const g = (k + 1) / s.length * gini(pos, k + 1) + (1 - (k + 1) / s.length) * gini(n.p * s.length - pos, s.length - k - 1)
      if (g < best.g - 1e-9) { best = { g, axis, thr: (pts[s[k]][key] + pts[s[k + 1]][key]) / 2 }; found = true }
    }
  }
  if (!found) return n
  n.axis = best.axis; n.thr = best.thr
  const key = best.axis ? 'y' : 'x'
  const li = b.idx.filter((i) => pts[i][key] <= best.thr), ri = b.idx.filter((i) => pts[i][key] > best.thr)
  n.l = grow({ ...b, idx: li, depth: b.depth + 1, ...(best.axis ? { y1: best.thr } : { x1: best.thr }) })
  n.r = grow({ ...b, idx: ri, depth: b.depth + 1, ...(best.axis ? { y0: best.thr } : { x0: best.thr }) })
  return n
}
const root = grow({ x0: -4, x1: 4, y0: -3.4, y1: 3.4, idx: pts.map((_, i) => i), depth: 0 })
const internal: Node[] = [], leaves: Node[] = []
;(function bfs() { const q = [root]; while (q.length) { const n = q.shift()!; if (n.l) { n.order = counter++; internal.push(n); q.push(n.l!, n.r!) } else leaves.push(n) } })()

const planes: THREE.Mesh[] = [], boxes: THREE.Mesh[] = []
const treeNodes: { m: THREE.Mesh; n: Node; line?: THREE.Line }[] = []

const def: SceneDef = {
  duration: 10,
  setup({ scene }: Ctx) {
    lights(scene); addDust(scene)
    const grp = new THREE.Group(); grp.position.set(-1.8, 0, 0); scene.add(grp)
    const g = new THREE.SphereGeometry(1, 8, 6)
    const inst = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.4 }), pts.length)
    const m = new THREE.Matrix4(), c = new THREE.Color()
    pts.forEach((p, i) => { const s = p.c ? 0.12 : 0.06; m.compose(new THREE.Vector3(p.x, p.y, p.z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); inst.setMatrixAt(i, m); inst.setColorAt(i, c.set(p.c ? '#ff4d6d' : '#5b7794')) })
    grp.add(inst)
    // base slab outline
    grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(8, 6.8, 1.2)), new THREE.LineBasicMaterial({ color: '#232a35' })))
    internal.forEach((n) => {
      const w = n.axis ? 8 : n.y1 - n.y0, h = n.axis ? n.x1 - n.x0 : 1.2
      const pl = new THREE.Mesh(n.axis ? new THREE.PlaneGeometry(n.x1 - n.x0, 1.2) : new THREE.PlaneGeometry(1.2, n.y1 - n.y0), new THREE.MeshBasicMaterial({ color: '#00e5a0', transparent: true, opacity: 0.45, side: THREE.DoubleSide }))
      void w; void h
      if (n.axis) { pl.rotation.x = Math.PI / 2; pl.position.set((n.x0 + n.x1) / 2, n.thr!, 0) }
      else { pl.rotation.y = Math.PI / 2; pl.position.set(n.thr!, (n.y0 + n.y1) / 2, 0) }
      grp.add(pl); planes[n.order] = pl
    })
    leaves.forEach((n, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(n.x1 - n.x0 - 0.04, n.y1 - n.y0 - 0.04, 1.1), new THREE.MeshBasicMaterial({ color: '#ff4d6d', transparent: true, opacity: 0, depthWrite: false }))
      b.position.set((n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2, 0); grp.add(b); boxes[i] = b
    })
    // tree diagram
    const tg = new THREE.Group(); tg.position.set(6.2, 0.2, 0); scene.add(tg)
    const place = (n: Node, x: number, y: number, dx: number) => {
      const mm = new THREE.Mesh(new THREE.SphereGeometry(n.l ? 0.16 : 0.22, 14, 10), new THREE.MeshStandardMaterial({ color: '#00e5a0', emissive: '#00e5a0', emissiveIntensity: 0.5 }))
      mm.position.set(x, y, 0); tg.add(mm)
      const e: { m: THREE.Mesh; n: Node; line?: THREE.Line } = { m: mm, n }
      treeNodes.push(e)
      if (n.l) for (const [ch, sx] of [[n.l, -1], [n.r!, 1]] as [Node, number][]) {
        const cx = x + sx * dx, cy = y - 1.25
        const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, 0), new THREE.Vector3(cx, cy, 0)]), new THREE.LineBasicMaterial({ color: '#4a5566', transparent: true }))
        tg.add(ln); place(ch, cx, cy, dx / 1.95); treeNodes[treeNodes.length - 1].line = ln
      }
    }
    place(root, 0, 2.9, 2.2)
  },
  frame(t, { camera, ov }) {
    const T = (a: number, b: number) => smooth(a, b, t)
    planes.forEach((pl, i) => { const s = T(0.5 + i * 0.28, 0.9 + i * 0.28); pl.scale.set(1, 1, 1); (pl.material as THREE.MeshBasicMaterial).opacity = 0.42 * s * (1 - 0.0 * s); pl.visible = s > 0.01 })
    const stage = T(5.6, 6.6)
    leaves.forEach((n, i) => {
      const b = boxes[i]; const m = b.material as THREE.MeshBasicMaterial
      const standard = n.p > 0.5, cost = n.p > 0.167
      const on = t < 5.6 ? standard : cost
      m.opacity = (on ? 0.22 : 0.0) * T(3.6, 4.6) * (t < 5.6 ? 1 : 0.4 + 0.6 * stage)
    })
    treeNodes.forEach(({ m, n, line }) => {
      const leaf = !n.l
      const appear = T(0.5 + (leaf ? 4.5 : n.order) * (leaf ? 0 : 0.28), 0.9 + (leaf ? 4.5 : n.order) * (leaf ? 0 : 0.28) + 0.3)
      // leaves appear after their parents; approximate with depth
      const a2 = leaf ? T(0.5 + n.depth * 0.9, 1.1 + n.depth * 0.9) : appear
      m.scale.setScalar(Math.max(0.001, a2)); if (line) (line.material as THREE.LineBasicMaterial).opacity = a2
      if (leaf) {
        const mat = m.material as THREE.MeshStandardMaterial
        const on = t < 5.6 ? n.p > 0.5 : n.p > 0.167
        const c = on ? '#ff4d6d' : '#5b7794'
        mat.color.set(c); mat.emissive.set(c); mat.emissiveIntensity = on ? 1.1 : 0.2
      }
    })
    const az = -0.5 + t * 0.07
    camera.position.set(Math.sin(az) * 13 + 1.6, 4.2, Math.cos(az) * 13); camera.lookAt(1.9, 0, 0)
    ov.legend([['#5b7794', 'majority class'], ['#ff4d6d', 'rare class'], ['#00e5a0', 'split']])
    if (t < 3.6) ov.caption('CART from scratch', 'Splits grow the tree', 'Gini criterion, written in Python without a library')
    else if (t < 5.6) ov.caption('Imbalanced data', 'Standard leaves almost never call the rare class', 'Leaf probabilities sit below 0.5, so the minority is missed')
    else ov.caption('Cost-sensitive tree', 'C(FN) = 5 · C(FP) = 1 → threshold 0.167', 'Bayes-threshold leaves recover the rare class · 38 datasets, Wilcoxon signed-rank tests')
    ov.tag('n', new THREE.Vector3(-1.8, 4.2, 0), 'synthetic 2D data (illustrative)', T(0.5, 1.2))
  },
}
export default def
