import * as THREE from 'three'
import { SceneDef, Ctx, clamp, easeOut, smooth, lights, addDust, makeHelix } from '../common'
import tp from '../data/tp53.json'

const afColor = (v: number) => new THREE.Color(v > 90 ? '#2a6bff' : v > 70 ? '#65cbf3' : v > 50 ? '#ffdb13' : '#ff7d45')
const TUBE_SEG = 1500, RAD = 8
let prot: THREE.Group, tube: THREE.Mesh, helix: THREE.Group, hi: THREE.Mesh, beam: THREE.Line, ring: THREE.Mesh
let bars: THREE.Mesh[] = []
let r175 = new THREE.Vector3(), helixHi = new THREE.Vector3()
let idxCount = 0

const def: SceneDef = {
  duration: 10,
  setup({ scene }: Ctx) {
    lights(scene); addDust(scene)
    // ---- protein from the real AlphaFold TP53 model
    const n = tp.plddt.length
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < n; i++) pts.push(new THREE.Vector3(tp.ca[i * 3], tp.ca[i * 3 + 1], tp.ca[i * 3 + 2]))
    const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(n)
    const rad = Math.max(...pts.map((p) => p.distanceTo(c)))
    const sc = 3.4 / rad
    pts.forEach((p) => p.sub(c).multiplyScalar(sc))
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    const geo = new THREE.TubeGeometry(curve, TUBE_SEG, 0.055, RAD, false)
    const cols: number[] = []
    const pos = geo.attributes.position.count
    for (let i = 0; i < pos; i++) {
      const seg = Math.floor(i / (RAD + 1)), r = Math.round((seg / TUBE_SEG) * (n - 1))
      const col = afColor(tp.plddt[r]); cols.push(col.r, col.g, col.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
    idxCount = geo.index!.count
    tube = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.1, emissive: '#ffffff', emissiveIntensity: 0.12 }))
    prot = new THREE.Group(); prot.add(tube)
    r175.copy(pts[174])
    hi = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshStandardMaterial({ color: '#ff4d6d', emissive: '#ff4d6d', emissiveIntensity: 1.6 }))
    hi.position.copy(r175); prot.add(hi)
    ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.015, 8, 48), new THREE.MeshBasicMaterial({ color: '#ff4d6d', transparent: true }))
    ring.position.copy(r175); prot.add(ring)
    prot.position.set(2.6, 0, 0)
    scene.add(prot)
    // ---- DNA helix with the variant
    const h = makeHelix(32, 7.2, 0.7, 3, 15)
    helix = h.g; helixHi = h.rungs[15].clone()
    helix.position.set(-4.6, 0, 0); scene.add(helix)
    // AlphaGenome-style score bars
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.16), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.38 + i * 0.015, 0.85, 0.55), emissive: new THREE.Color().setHSL(0.38 + i * 0.015, 0.85, 0.3) }))
      m.position.set(-2.5 + i * 0.28, -2.4, 0); scene.add(m); bars.push(m)
    }
    beam = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: '#ff4d6d', dashSize: 0.15, gapSize: 0.1, transparent: true }))
    scene.add(beam)
  },
  frame(t, { camera, ov }) {
    const T = (a: number, b: number) => smooth(a, b, t)
    helix.rotation.y = t * 0.5
    prot.rotation.y = t * 0.28
    // draw-on for the backbone
    const p = easeOut((t - 5) / 3.6)
    tube.geometry.setDrawRange(0, Math.floor((p * idxCount) / (RAD * 6)) * RAD * 6)
    const hiVis = T(7.5, 8.3)
    hi.scale.setScalar(hiVis * (1 + 0.25 * Math.sin(t * 6)))
    ring.scale.setScalar(hiVis * (1.2 + 0.5 * ((t * 1.3) % 1))); (ring.material as THREE.MeshBasicMaterial).opacity = hiVis * (1 - ((t * 1.3) % 1))
    ring.lookAt(camera.position)
    // mutated base pair glow
    helix.scale.setScalar(1 + 0.02 * Math.sin(t * 3))
    // AlphaGenome bars
    const b = T(2.6, 4.2)
    const vals = [0.35, 0.2, 0.28, 0.6, 0.45, 1.0, 0.5] // illustrative heights
    bars.forEach((m, i) => { const h = Math.max(0.01, b * vals[i] * (0.85 + 0.15 * Math.sin(t * 3 + i)) * 1.8); m.scale.y = h; m.position.y = -2.7 + h / 2 })
    // beam from the variant to residue 175
    const bv = T(4.6, 6.2) * (1 - T(9.4, 10))
    const a = helix.localToWorld(helixHi.clone()), z = prot.localToWorld(r175.clone())
    const mid = a.clone().lerp(z, 0.5).add(new THREE.Vector3(0, 1.2, 0))
    const pts = new THREE.QuadraticBezierCurve3(a, mid, z).getPoints(60)
    beam.geometry.setFromPoints(pts.slice(0, Math.max(2, Math.floor(bv * 60))))
    beam.computeLineDistances()
    ;(beam.material as THREE.LineDashedMaterial).opacity = bv > 0.01 ? 1 : 0

    const ang = 0.4 * Math.sin(t * 0.25)
    camera.position.set(Math.sin(ang) * 12.5, 1.4, Math.cos(ang) * 12.5); camera.lookAt(-0.6, 0, 0)

    ov.legend([['#2a6bff', 'pLDDT > 90'], ['#65cbf3', '70 – 90'], ['#ffdb13', '50 – 70'], ['#ff7d45', '< 50'], ['#ff4d6d', 'variant / residue 175']])
    if (t < 2.6) ov.caption('One command', 'From a genetic variant to a 3D protein', 'var2fold · TP53 R175H · Ensembl VEP resolves gene, consequence, protein position')
    else if (t < 5) ov.caption('AlphaGenome', 'Regulatory effect of the variant', 'Expression, accessibility, histone marks, TF binding, methylation, splicing, 3D contacts')
    else ov.caption('AlphaFold DB', 'Predicted structure, coloured by confidence', 'Per-residue pLDDT at the mutated residue · benchmarked on 300 ClinVar variants')
    ov.tag('dna', helix.localToWorld(new THREE.Vector3(0, 4.1, 0)), 'TP53 · variant', T(0.3, 1))
    ov.tag('res', prot.localToWorld(r175.clone().add(new THREE.Vector3(0.3, 0.5, 0))), 'R175H', hiVis)
    ov.tag('ag', new THREE.Vector3(-1.6, -3.4, 0), 'AlphaGenome scorers (illustrative)', T(3, 4))
    void clamp
  },
}
export default def
