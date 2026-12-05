import * as THREE from 'three'
import { SceneDef, Ctx, smooth, rng, lights, addDust, makeHelix, textPlane } from '../common'

const tables: { name: string; cols: string[]; p: [number, number, number] }[] = [
  { name: 'contratos', cols: ['id_contrato', 'id_entidade', 'cpv', 'local', 'preco'], p: [4.6, 0, 0] },
  { name: 'entidades', cols: ['id_entidade', 'nome', 'nif'], p: [4.6, 3.3, -1.0] },
  { name: 'cpv', cols: ['cpv', 'descricao'], p: [8.6, -2.6, -0.4] },
  { name: 'localExecucao', cols: ['id_local', 'distrito', 'concelho'], p: [0.8, -2.7, 0.8] },
]
let helix: THREE.Group, panels: THREE.Mesh[] = [], flows: THREE.Mesh[] = [], links: THREE.Line[] = [], rows: THREE.Mesh[] = [], web: THREE.Mesh
const r = rng(5)
const P = (i: number) => new THREE.Vector3(...tables[i].p)

const def: SceneDef = {
  duration: 10,
  setup({ scene }: Ctx) {
    lights(scene); addDust(scene, 600, 50)
    const h = makeHelix(34, 7.6, 0.75, 3.2, -1, '#00e5a0', '#3b82f6')
    helix = h.g; helix.position.set(-7.2, 0, 0); scene.add(helix)
    web = textPlane(['gene · MYC', 'interactive portal', 'automated analysis'], 3.6, 1.9, { title: 'biolabs.project', accent: '#00e5a0', fs: 30 })
    web.position.set(-4.0, 0.4, 1.0); scene.add(web)
    tables.forEach((t, i) => {
      const pl = textPlane(t.cols.map((c) => '· ' + c), 3.1, 0.75 + t.cols.length * 0.42, { title: t.name, accent: i === 0 ? '#00e5a0' : '#3b82f6', fs: 30 })
      pl.position.copy(P(i)); scene.add(pl); panels.push(pl)
    })
    for (let i = 1; i < 4; i++) {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([P(0), P(i)]), new THREE.LineBasicMaterial({ color: '#3b82f6', transparent: true })); scene.add(l); links.push(l)
      for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: '#c8d8ff' })); scene.add(m); flows.push(m) }
    }
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.1), new THREE.MeshStandardMaterial({ color: '#00e5a0', emissive: '#00e5a0', emissiveIntensity: 0.9 }))
      m.userData = { o: r(), y: (r() - 0.5) * 3.4, z: (r() - 0.5) * 1.6 }; scene.add(m); rows.push(m)
    }
  },
  frame(t, { camera, ov }) {
    const T = (a: number, b: number) => smooth(a, b, t)
    helix.rotation.y = t * 0.6
    web.lookAt(camera.position); web.scale.setScalar(Math.max(0.001, T(1.2, 2.2)))
    panels.forEach((p, i) => { const s = T(3.8 + i * 0.35, 4.6 + i * 0.35); p.scale.setScalar(Math.max(0.001, s)); p.lookAt(camera.position.clone().setY(p.position.y)) })
    links.forEach((l, i) => (l.material as THREE.LineBasicMaterial).opacity = T(5.2 + i * 0.3, 6 + i * 0.3))
    flows.forEach((m, k) => { const i = Math.floor(k / 3) + 1; const u = (t * 0.4 + (k % 3) / 3) % 1; m.position.lerpVectors(P(0), P(i), u); m.visible = t > 5.6 })
    // ETL stream: rows travel from the left into the contracts table
    rows.forEach((m) => {
      const u = ((t * 0.28 + m.userData.o) % 1)
      m.position.set(-3.4 + u * 6.2, m.userData.y * (1 - u) * 0.8, m.userData.z * (1 - u))
      m.scale.setScalar(Math.max(0.001, 1 - u * 0.4)); m.visible = t > 3.4
      ;(m.material as THREE.MeshStandardMaterial).emissive.set(u < 0.45 ? '#ff7d45' : '#00e5a0') // raw → cleaned
    })
    const k = T(2.6, 4.8)
    const cx = -5.6 + k * 10.2; camera.position.set(cx + 0.8, 1.4, 14.5); camera.lookAt(cx, 0, 0)
    ov.legend([['#00e5a0', 'cleaned rows'], ['#ff7d45', 'raw rows'], ['#3b82f6', 'foreign keys']])
    if (t < 3.4) ov.caption('Web · bioinformatics', 'Exploring the MYC oncogene', 'Interactive portal + automated analysis pipeline · GitHub Pages')
    else if (t < 6) ov.caption('ETL · FCUP-CC-DB', '2024 Portuguese public contracts', 'Jupyter notebook: clean · deduplicate · index dimension tables')
    else ov.caption('Relational database + app', 'Contracts, entities, CPV codes, places', 'SQLite database served by a Python app')
    ov.tag('m', helix.localToWorld(new THREE.Vector3(0, 4.3, 0)), 'MYC', T(0.3, 1))
  },
}
export default def
