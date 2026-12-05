import * as THREE from 'three'
import { SceneDef, Ctx, smooth, lights, addDust, makeHelix, textPlane } from '../common'

let helix: THREE.Group, web: THREE.Mesh, chips: THREE.Mesh[] = []
const sections = [['structure', 'function · regulation'], ['development', 'proliferation · differentiation'], ['cancer', 'amplification · translocation']]

const def: SceneDef = {
  duration: 10,
  setup({ scene }: Ctx) {
    lights(scene); addDust(scene, 600, 50)
    helix = makeHelix(34, 7.6, 0.75, 3.2, -1, '#c45ae6', '#6b8cf0').g
    helix.position.set(-3.4, 0, 0); scene.add(helix)
    web = textPlane(['gene · MYC', 'interactive portal', 'automated analysis'], 3.6, 1.9, { title: 'MYC portal', accent: '#c45ae6', fs: 30 })
    web.position.set(2.6, 0.8, 0.8); scene.add(web)
    sections.forEach(([a, b], i) => {
      const c = textPlane([b], 3.0, 0.9, { title: a, accent: '#6b8cf0', fs: 26 })
      c.position.set(2.6 + i * 0.5, -1.0 - i * 1.2, 0.4 - i * 0.2); scene.add(c); chips.push(c)
    })
  },
  frame(t, { camera, ov }) {
    const T = (a: number, b: number) => smooth(a, b, t)
    helix.rotation.y = t * 0.6
    const az = 0.25 * Math.sin(t * 0.3)
    camera.position.set(Math.sin(az) * 3, 1.2, 14); camera.lookAt(0, 0, 0)
    web.lookAt(camera.position); web.scale.setScalar(Math.max(0.001, T(1, 2)))
    chips.forEach((c, i) => { c.lookAt(camera.position); c.scale.setScalar(Math.max(0.001, T(3 + i * 0.8, 3.8 + i * 0.8))) })
    ov.legend([['#c45ae6', 'strand'], ['#6b8cf0', 'strand']])
    if (t < 3) ov.caption('Web · bioinformatics', 'Exploring the MYC oncogene', 'Interactive web portal + automated analysis pipeline · GitHub Pages')
    else ov.caption('MYC gene study', 'Structure, function, regulation, cancer', 'A project on the gene MYC and everything that surrounds it')
    ov.tag('m', helix.localToWorld(new THREE.Vector3(0, 4.3, 0)), 'MYC', T(0.3, 1))
  },
}
export default def
