import * as THREE from 'three'
import { SceneDef, Ctx, easeOut, smooth, lights, addDust } from '../common'
import data from '../data/genome.json'

type Seg = { a0: number; a1: number; r0: number; r1: number; y0: number; y1: number; c: THREE.Color }

function buildRing(segs: Seg[]) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], ang: number[] = [], yb: number[] = []
  const quad = (p: number[][], n: number[], c: THREE.Color, a: number, y: number) => {
    for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...p[i]); nor.push(...n); col.push(c.r, c.g, c.b); ang.push(a); yb.push(y) }
  }
  const P = (r: number, a: number, y: number) => [Math.cos(a - Math.PI / 2) * r, y, Math.sin(a - Math.PI / 2) * r]
  for (const s of segs) {
    const k = Math.max(1, Math.ceil((s.a1 - s.a0) / 0.04))
    for (let i = 0; i < k; i++) {
      const a = s.a0 + ((s.a1 - s.a0) * i) / k, b = s.a0 + ((s.a1 - s.a0) * (i + 1)) / k
      const m = a + (b - a) / 2 - Math.PI / 2
      quad([P(s.r0, a, s.y1), P(s.r1, a, s.y1), P(s.r1, b, s.y1), P(s.r0, b, s.y1)], [0, 1, 0], s.c, s.a0, s.y0)
      quad([P(s.r1, a, s.y0), P(s.r1, b, s.y0), P(s.r1, b, s.y1), P(s.r1, a, s.y1)], [Math.cos(m), 0, Math.sin(m)], s.c, s.a0, s.y0)
      quad([P(s.r0, b, s.y0), P(s.r0, a, s.y0), P(s.r0, a, s.y1), P(s.r0, b, s.y1)], [-Math.cos(m), 0, -Math.sin(m)], s.c, s.a0, s.y0)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3))
  g.setAttribute('ang', new THREE.Float32BufferAttribute(ang, 1))
  g.setAttribute('yb', new THREE.Float32BufferAttribute(yb, 1))
  return g
}

const mat = () => new THREE.ShaderMaterial({
  uniforms: { uReveal: { value: 0 } },
  vertexShader: `
    attribute vec3 aColor; attribute float ang; attribute float yb; uniform float uReveal;
    varying vec3 vC; varying float vVis;
    void main(){
      float k = uReveal - ang;
      float h = smoothstep(0.0, 0.5, k);
      vec3 p = position; p.y = yb + (p.y - yb) * h;
      float l = 0.42 + 0.58 * max(dot(normalize(normalMatrix * normal), normalize(vec3(.3,.8,.5))), 0.);
      vC = aColor * l * (1. + 1.1 * exp(-max(k,0.) * 5.));
      vVis = step(0., k);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    }`,
  fragmentShader: `varying vec3 vC; varying float vVis; void main(){ if(vVis < .5) discard; gl_FragColor = vec4(vC, 1.); }`,
})

function makeGenome(acc: 'CP071102' | 'CP071103') {
  const d = data[acc]
  const L = d.length
  const segs: Seg[] = []
  const col = { cds: new THREE.Color('#4cb8ff'), t: new THREE.Color('#ffa726'), r: new THREE.Color('#5be08a'), tm: new THREE.Color('#e6dc3c'),
    gc: new THREE.Color('#8b949e'), pos: new THREE.Color('#5eead4'), neg: new THREE.Color('#a78bfa') }
  for (const [type, s, e, strand] of d.features as [string, number, number, number][]) {
    const a0 = (s / L) * Math.PI * 2, a1 = Math.max(a0 + 0.004, (e / L) * Math.PI * 2)
    if (type === 'CDS') {
      segs.push({ a0, a1, r0: strand > 0 ? 2.24 : 1.97, r1: strand > 0 ? 2.5 : 2.23, y0: 0, y1: 0.17, c: col.cds })
    } else {
      const c = type === 'tRNA' ? col.t : type === 'rRNA' ? col.r : col.tm
      segs.push({ a0, a1: a1 + 0.012, r0: 1.95, r1: 2.52, y0: 0, y1: 0.34, c })
    }
  }
  const n = d.gc.length
  const mean = d.gc.reduce((a, b) => a + b, 0) / n
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2
    const dev = Math.max(-0.3, Math.min(0.3, (d.gc[i] - mean) * 7))
    segs.push({ a0, a1, r0: Math.min(1.72, 1.72 + dev), r1: Math.max(1.72, 1.72 + dev), y0: 0, y1: 0.14, c: col.gc })
    const sk = Math.max(-0.5, Math.min(0.5, d.skew[i] * 2.2))
    segs.push({ a0, a1, r0: Math.min(1.2, 1.2 + sk), r1: Math.max(1.2, 1.2 + sk), y0: 0, y1: 0.2, c: sk >= 0 ? col.pos : col.neg })
  }
  const mesh = new THREE.Mesh(buildRing(segs), mat())
  const g = new THREE.Group()
  g.add(mesh)
  for (const r of [2.24, 1.72, 1.2]) { // faint guide circles
    const pts = Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 128) * 6.2832) * r, 0, Math.sin((i / 128) * 6.2832) * r))
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2a323d' })))
  }
  return { g, mesh }
}

let chr: ReturnType<typeof makeGenome>, pl: ReturnType<typeof makeGenome>
const root = new THREE.Group()

const def: SceneDef = {
  duration: 9,
  setup({ scene }: Ctx) {
    lights(scene); addDust(scene)
    chr = makeGenome('CP071102'); pl = makeGenome('CP071103')
    chr.g.position.set(-1.7, 0, 0)
    pl.g.scale.setScalar(0.55); pl.g.position.set(3.5, 0, 0.3)
    root.add(chr.g, pl.g); scene.add(root)
  },
  frame(t, { camera, ov }) {
    const sweep = easeOut((t - 0.5) / 5) * Math.PI * 2.02
    ;(chr.mesh.material as THREE.ShaderMaterial).uniforms.uReveal.value = sweep
    ;(pl.mesh.material as THREE.ShaderMaterial).uniforms.uReveal.value = easeOut((t - 4.2) / 2.2) * Math.PI * 2.02
    const az = -0.35 + t * 0.075, tilt = 1.12 - 0.3 * smooth(0, 9, t)
    const R = 9.4 - 0.8 * smooth(0, 9, t)
    camera.position.set(Math.sin(az) * Math.cos(tilt) * R + 0.9, Math.sin(tilt) * R, Math.cos(az) * Math.cos(tilt) * R)
    camera.lookAt(0.9, -0.3, 1.0)

    ov.legend([['#4cb8ff', 'CDS'], ['#ffa726', 'tRNA'], ['#5be08a', 'rRNA'], ['#e6dc3c', 'tmRNA'], ['#8b949e', 'GC content'], ['#5eead4', 'GC skew (+)'], ['#a78bfa', 'GC skew (−)']])
    if (t < 2.6) ov.caption('Hybrid assembly', 'Long + short reads, one closed genome', 'Oxford Nanopore + Illumina → Unicycler → polishing → QUAST / BUSCO')
    else if (t < 6) ov.caption('Chromosome · plasmid', 'Circular, complete, annotated', 'Staphylococcus aureus CI/BAC/25/13/W · reference GCA_018093205.1')
    else ov.caption('Prokka annotation', '2,693 annotated features', 'CDS · tRNA · rRNA outer ring, GC content, GC skew toward the centre')
    const o = new THREE.Vector3(-1.7, 0.1, 0)
    ov.tag('c1', o, 'CP071102.1\n2,719,347 bp\n32.88% GC', smooth(2, 3.5, t))
    ov.tag('c2', new THREE.Vector3(3.5, 0.1, 0.3), 'CP071103.1\n1,533 bp\n30.53% GC', smooth(5.5, 6.5, t))
  },
}
export default def
