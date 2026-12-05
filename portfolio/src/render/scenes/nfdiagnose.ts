import * as THREE from 'three'
import { SceneDef, Ctx, smooth, lights, addDust, textPlane } from '../common'

const G = new THREE.Color('#00e5a0'), R = new THREE.Color('#ff4d6d'), D = new THREE.Color('#3a4350')
const nodes = [
  { n: 'SAMPLESHEET', p: [-5.6, 0, 0] }, { n: 'FASTQC', p: [-2.8, 1.8, 0.6] }, { n: 'TRIM', p: [-2.8, -1.8, -0.6] },
  { n: 'ALIGN', p: [0, -1.8, 0.8] }, { n: 'SORT', p: [2.8, -1.8, -0.5] }, { n: 'MULTIQC', p: [2.8, 1.8, 0.5] }, { n: 'REPORT', p: [5.6, 0, 0] },
]
const edges = [[0, 1], [0, 2], [2, 3], [3, 4], [1, 5], [4, 5], [5, 6]]
const FAIL = 3
const meshes: THREE.Mesh[] = [], lines: THREE.Line[] = [], tokens: THREE.Mesh[] = []
let mcp: THREE.Mesh, cards: THREE.Mesh[] = [], beams: THREE.Line[] = [], panel: THREE.Mesh, sweep: THREE.Mesh
const P = (i: number) => new THREE.Vector3(...(nodes[i].p as [number, number, number]))
const mcpPos = new THREE.Vector3(0, 3.6, -0.5)

const def: SceneDef = {
  duration: 10,
  setup({ scene }: Ctx) {
    lights(scene); addDust(scene)
    nodes.forEach((_nd, i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), new THREE.MeshStandardMaterial({ color: G, emissive: G, emissiveIntensity: 0.7, roughness: 0.3 }))
      m.position.copy(P(i)); scene.add(m); meshes.push(m)
    })
    edges.forEach(([a, b]) => {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([P(a), P(b)]), new THREE.LineBasicMaterial({ color: '#4a5566' }))
      scene.add(l); lines.push(l)
      for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: '#c8fff0' })); scene.add(t); tokens.push(t) }
    })
    mcp = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshStandardMaterial({ color: '#8ff5cf', emissive: '#8ff5cf', emissiveIntensity: 1, wireframe: false }))
    mcp.position.copy(mcpPos); scene.add(mcp)
    const names = ['.nextflow.log', '.command.err', 'pipeline_info/', 'work/ab/12cd…']
    names.forEach((nm, i) => {
      const c = textPlane([i === 1 ? 'exit status · limits' : i === 0 ? 'task history' : i === 2 ? 'trace · report' : 'command · output'], 2.2, 0.8, { title: nm, accent: '#8ff5cf', fs: 24 })
      scene.add(c); cards.push(c)
      beams.push(new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#8ff5cf', transparent: true, opacity: 0.8 })))
      scene.add(beams[i])
    })
    panel = textPlane(['failed task + exit status', 'the command that ran', 'limits actually enforced', 'end of the task output'], 3.6, 1.6, { title: 'evidence · a few kB', accent: '#00e5a0', fs: 25 })
    panel.position.set(-5.4, 3.6, 1.2); scene.add(panel)
    sweep = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.56, 64), new THREE.MeshBasicMaterial({ color: '#ff4d6d', transparent: true, side: THREE.DoubleSide }))
    sweep.position.copy(P(FAIL)); scene.add(sweep)
  },
  frame(t, { camera, ov }) {
    const T = (a: number, b: number) => smooth(a, b, t)
    const failed = t > 3.4
    meshes.forEach((m, i) => {
      const mat = m.material as THREE.MeshStandardMaterial
      let c = G
      if (failed && i === FAIL) c = R
      else if (failed && (i === 4 || i === 6 || i === 5)) c = D
      mat.color.copy(c); mat.emissive.copy(c); mat.emissiveIntensity = i === FAIL && failed ? 1.1 + 0.5 * Math.sin(t * 9) : c === D ? 0.1 : 0.7
      m.rotation.y = t * 0.6
      m.position.copy(P(i)); if (i === FAIL && failed && t < 4.2) m.position.x += Math.sin(t * 60) * 0.05
    })
    edges.forEach(([a, b], e) => {
      const dead = failed && (a === FAIL || b === 4 || b === 6 || (a === 5) || a === 4)
      ;(lines[e].material as THREE.LineBasicMaterial).color.set(dead ? '#222831' : '#00e5a0')
      for (let k = 0; k < 3; k++) {
        const tk = tokens[e * 3 + k]
        const u = (t * 0.45 + k / 3 + e * 0.13) % 1
        tk.position.lerpVectors(P(a), P(b), u)
        tk.visible = !dead && !(failed && e === 2 && u > 0.7)
        if (t < 0.4) tk.visible = false
      }
    })
    // failure shock ring
    const s = clampN((t - 3.4) / 1.2)
    sweep.scale.setScalar(0.5 + s * 3); (sweep.material as THREE.MeshBasicMaterial).opacity = (1 - s) * (t > 3.4 ? 1 : 0)
    sweep.lookAt(camera.position)
    // MCP server reads the files
    const v = T(5.0, 6.2)
    mcp.rotation.set(t * 0.7, t * 0.9, 0); mcp.scale.setScalar(T(4.4, 5.2))
    cards.forEach((c, i) => {
      const a = (i / 4) * Math.PI * 2 + 0.6
      const home = P(FAIL).clone().add(new THREE.Vector3(Math.cos(a) * 2.2 - 0.2, 1.1 + Math.sin(a) * 0.9, 1.4 + Math.sin(a) * 0.4))
      c.position.copy(mcpPos).lerp(home, v); c.scale.setScalar(Math.max(0.001, v)); c.lookAt(camera.position)
      beams[i].geometry.setFromPoints([mcpPos, c.position]); (beams[i].material as THREE.LineBasicMaterial).opacity = v * 0.7
    })
    panel.scale.setScalar(Math.max(0.001, T(7.2, 8.2))); panel.lookAt(camera.position)
    const az = -0.25 + 0.5 * smooth(0, 10, t)
    camera.position.set(Math.sin(az) * 12.5, 2.2, Math.cos(az) * 12.5); camera.lookAt(0, -0.2, 0)

    ov.legend([['#00e5a0', 'task completed'], ['#ff4d6d', 'task failed'], ['#3a4350', 'not run'], ['#8ff5cf', 'MCP server (read-only)']])
    if (t < 3.3) ov.caption('Nextflow · nf-core', 'A pipeline is running…', 'Workstation or HPC cluster · local executor, Apptainer, SLURM')
    else if (t < 5.2) ov.caption('Run failed', 'Why did it stop?', 'Only files left on disk to go on')
    else if (t < 7.2) ov.caption('nf-diagnose-mcp', 'An AI assistant reads the evidence', 'Reads .nextflow.log, pipeline_info/ and the task work directories. Changes nothing')
    else ov.caption('Read-only', 'The diagnosis in a few kilobytes', 'Does not run Nextflow, does not re-run tasks')
    nodes.forEach((nd, i) => ov.tag('n' + i, P(i).clone().add(new THREE.Vector3(0, -0.8, 0)), nd.n, 0.9))
    ov.tag('mcp', mcpPos.clone().add(new THREE.Vector3(0, 0.9, 0)), 'nf-diagnose-mcp', T(4.6, 5.4))
  },
}
const clampN = (x: number) => Math.min(1, Math.max(0, x))
export default def
