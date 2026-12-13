import type { ReactElement } from 'react'

function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }

const P = ['#c45ae6', '#8f7bf2', '#6b8cf0', '#9fd3ff']

function Spatial() {
  const dots = []
  for (let y = 0; y < 8; y++) for (let x = 0; x < 14; x++) {
    const ox = y % 2 ? 0.5 : 0
    const v = Math.sin((x + ox) * 0.55) + Math.cos(y * 0.9 + x * 0.25)
    const c = v > 0.7 ? P[0] : v > -0.3 ? P[2] : P[3]
    dots.push(<circle key={`${x}-${y}`} cx={14 + (x + ox) * 20} cy={14 + y * 17} r="6.2" fill={c} opacity={0.85} />)
  }
  return <svg viewBox="0 0 300 150" className="h-full w-full" aria-hidden="true">{dots}</svg>
}

function SingleCell() {
  const r = rng(21)
  const g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r())
  const centres = [[85, 55], [190, 45], [215, 105], [105, 110]]
  const pts = centres.flatMap(([cx, cy], k) => Array.from({ length: 34 }, (_, i) => (
    <circle key={`${k}-${i}`} cx={cx + g() * 17} cy={cy + g() * 14} r="3.1" fill={P[k]} opacity={0.85} />
  )))
  return <svg viewBox="0 0 300 150" className="h-full w-full" aria-hidden="true">{pts}</svg>
}

function Foundation() {
  const layers = [4, 6, 6, 3]
  const xs = layers.map((_, i) => 40 + i * 73)
  const pos = layers.map((n, i) => Array.from({ length: n }, (_, j) => [xs[i], 75 + (j - (n - 1) / 2) * 20] as const))
  const lines: ReactElement[] = [], dots: ReactElement[] = []
  pos.forEach((l, i) => {
    if (i < pos.length - 1) l.forEach(([x1, y1], a) => pos[i + 1].forEach(([x2, y2], b) => lines.push(<line key={`${i}${a}${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8f7bf2" strokeOpacity="0.22" />)))
    l.forEach(([x, y], j) => dots.push(<circle key={`${i}-${j}`} cx={x} cy={y} r="5.5" fill={P[i % 4]} />))
  })
  return <svg viewBox="0 0 300 150" className="h-full w-full" aria-hidden="true">{lines}{dots}</svg>
}

const items = [
  {
    title: 'Spatial transcriptomics',
    art: <Spatial />,
    text: 'Measuring gene expression while keeping each spot’s position in the tissue, to see how cell types are organised and how neighbourhoods behave.',
    link: { label: 'Visium replication on GitHub ↗', href: 'https://github.com/amarcos20/spatial-transcriptomics' },
  },
  {
    title: 'Single-cell analysis',
    art: <SingleCell />,
    text: 'Profiling individual cells to separate the cell types and states that bulk sequencing averages away: quality control, clustering and annotation.',
  },
  {
    title: 'Foundation models for biology',
    art: <Foundation />,
    text: 'Large models pre-trained on genomes, proteins and cells, then adapted to new tasks, from variant effect prediction to protein structure.',
    link: { label: 'ESM-2 and Evo 2 on resistance variants ↗', href: 'https://github.com/amarcos20/amr-esm-probe' },
  },
]

export default function Learning() {
  return (
    <section id="learning" className="mx-auto max-w-[1500px] px-6 py-28 md:px-12">
      <p className="label mb-3">05 / Learning</p>
      <h2 className="mb-14 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">Things I am learning</h2>
      <div className="grid gap-px bg-hair md:grid-cols-3">
        {items.map((it) => (
          <div key={it.title} className="flex flex-col bg-obsidian p-7 transition-colors hover:bg-panel">
            <div className="mb-7 aspect-[2/1] w-full border border-hair bg-panel p-3">{it.art}</div>
            <h3 className="mb-3 text-xl font-semibold tracking-tight">{it.title}</h3>
            <p className="text-sm leading-relaxed text-slate">{it.text}</p>
            {it.link && (
              <a href={it.link.href} target="_blank" rel="noreferrer" className="mono mt-5 text-xs text-accent hover:underline">{it.link.label}</a>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
