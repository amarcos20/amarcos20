import { useState } from 'react'
import { categories, projects, type Project } from '../data/projects'
import Drawer from './Drawer'
import ProjectVideo from './ProjectVideo'

// asymmetric rhythm: wide / narrow, then narrow / wide
const spans = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7']

export default function Projects() {
  const [filter, setFilter] = useState<(typeof categories)[number]>('All')
  const [open, setOpen] = useState<Project | null>(null)
  const list = projects.filter((p) => filter === 'All' || p.category === filter)

  return (
    <section id="projects" className="mx-auto max-w-[1500px] px-6 py-28 md:px-12">
      <div className="mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label mb-3">01 / Selected projects</p>
          <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">Things I have built</h2>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
          {categories.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={filter === c}
              onClick={() => setFilter(c)}
              className={`mono rounded-full border px-4 py-1.5 text-xs transition-colors ${
                filter === c
                  ? 'border-accent bg-accent text-obsidian'
                  : 'border-hair text-slate hover:border-slate hover:text-paper'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-px bg-hair md:grid-cols-12">
        {list.map((p, i) => (
          <button
            key={p.id}
            onClick={() => setOpen(p)}
            className={`group relative flex flex-col justify-between bg-obsidian p-7 text-left transition-colors hover:bg-panel md:p-9 ${spans[i % 4]}`}
          >
            <ProjectVideo name={p.video} title={p.title} className="mb-7 aspect-video w-full border border-hair bg-panel object-cover" />
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="label text-accent">{p.category}{p.status ? ` · ${p.status}` : ''}</span>
                <span className="mono text-xs text-slate">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mb-4 text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{p.title}</h3>
              <p className="max-w-prose text-sm leading-relaxed text-slate">{p.summary}</p>
            </div>
            <div className="mt-8 flex items-end justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {p.stack.map((s) => <span key={s} className="tag">{s}</span>)}
              </div>
              <span className="mono text-xs text-slate transition-all group-hover:translate-x-1 group-hover:text-accent">
                Details →
              </span>
            </div>
          </button>
        ))}
      </div>

      <Drawer project={open} onClose={() => setOpen(null)} />
    </section>
  )
}
