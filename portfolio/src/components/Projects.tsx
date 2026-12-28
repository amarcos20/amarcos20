import { useState } from 'react'
import { githubUrl, moreProjects, projects, type Project } from '../data/projects'
import Drawer from './Drawer'

const row = 'group flex w-full flex-col gap-2 bg-obsidian p-7 text-left transition-colors hover:bg-panel md:flex-row md:items-center md:justify-between md:gap-8 md:px-9'
const cue = 'mono shrink-0 text-xs text-slate transition-all group-hover:translate-x-1 group-hover:text-accent'

const repoOf = (p: Project) => p.links.find((l) => l.label === 'GitHub repository')

/** Write-up and repository links on a card. They sit above the button that covers the card. */
function CardLinks({ project: p }: { project: Project }) {
  const repo = repoOf(p)
  return (
    <div className="relative z-10 flex flex-wrap gap-3">
      {p.paper && (
        <a href={p.paper.href} target="_blank" rel="noreferrer" className="mono rounded-full border border-accent px-4 py-2 text-xs text-accent transition-colors hover:bg-accent hover:text-obsidian">
          {p.paper.label} ↗
        </a>
      )}
      {repo && (
        <a href={repo.href} target="_blank" rel="noreferrer" className="mono rounded-full border border-hair px-4 py-2 text-xs text-paper transition-colors hover:border-accent hover:text-accent">
          GitHub ↗
        </a>
      )}
    </div>
  )
}

export default function Projects() {
  const [open, setOpen] = useState<Project | null>(null)
  const [featured, ...list] = projects

  return (
    <section id="projects" className="mx-auto max-w-[1500px] px-6 py-28 md:px-12">
      <div className="mb-12 flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label mb-3">01 / Selected projects</p>
          <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">Things I have built</h2>
        </div>
        <a href={githubUrl} target="_blank" rel="noreferrer" className="mono shrink-0 rounded-full border border-accent bg-accent px-6 py-3 text-sm text-obsidian transition-opacity hover:opacity-85">
          All projects on GitHub ↗
        </a>
      </div>

      {featured && (
        <article
          className="group relative mb-px grid w-full grid-cols-1 gap-8 border border-hair bg-obsidian p-7 text-left transition-colors hover:bg-panel md:grid-cols-12 md:p-10"
        >
          <div className="flex flex-col justify-between md:col-span-5">
            <div>
              <div className="mb-6 flex items-center gap-3">
                <span className="label text-accent">Featured</span>
                {featured.status && <span className="mono rounded-full border border-accent px-3 py-1 text-[0.65rem] text-accent">{featured.status}</span>}
              </div>
              <h3 className="mb-4 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
                <button onClick={() => setOpen(featured)} className="text-left after:absolute after:inset-0">{featured.title}</button>
              </h3>
              <p className="max-w-prose text-sm leading-relaxed text-slate md:text-base">{featured.summary}</p>
            </div>
            <div className="mt-8">
              {featured.highlights && (
                <dl className="mb-6 grid grid-cols-3 gap-px bg-hair">
                  {featured.highlights.map((h) => (
                    <div key={h.k} className="bg-obsidian p-4">
                      <dt className="label mb-2 !text-[0.6rem]">{h.k}</dt>
                      <dd className="mono text-sm text-accent">{h.v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <CardLinks project={featured} />
              <span className="mono mt-5 block text-xs text-slate transition-colors group-hover:text-accent">Details, methods and caveats →</span>
            </div>
          </div>
          {featured.figure && (
            <div className="flex items-center md:col-span-7">
              <img
                src={`${import.meta.env.BASE_URL}${featured.figure.src}`}
                alt={featured.figure.alt}
                loading="lazy"
                className="w-full border border-hair bg-white"
              />
            </div>
          )}
        </article>
      )}

      <div className="grid grid-cols-1 gap-px bg-hair md:grid-cols-12">
        {list.map((p, i) => (
          <article key={p.id} className="group relative flex flex-col bg-obsidian p-7 transition-colors hover:bg-panel md:col-span-6 md:p-9">
            {p.figures?.[0] && (
              <img
                src={`${import.meta.env.BASE_URL}${p.figures[0].src}`}
                alt={p.figures[0].alt}
                decoding="async"
                className="mb-7 aspect-[4/3] w-full border border-hair bg-white object-contain p-3"
              />
            )}
            <div className="mb-6 flex items-center justify-between gap-4">
              <span className="label text-accent">{p.category}{p.status ? ` · ${p.status}` : ''}</span>
              <span className="mono text-xs text-slate">{String(i + 2).padStart(2, '0')}</span>
            </div>
            <h3 className="mb-4 text-2xl font-semibold leading-tight tracking-tight md:text-3xl">
              <button onClick={() => setOpen(p)} className="text-left after:absolute after:inset-0">{p.title}</button>
            </h3>
            <p className="mb-8 max-w-prose text-sm leading-relaxed text-slate">{p.summary}</p>
            <div className="mt-auto">
              <CardLinks project={p} />
              <span className="mono mt-5 block text-xs text-slate transition-colors group-hover:text-accent">Details →</span>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-16">
        <p className="label mb-6">More work</p>
        <div className="flex flex-col gap-px border border-hair bg-hair">
          {moreProjects.map((p) => {
            const repo = repoOf(p)
            const title = <span className="text-lg font-semibold tracking-tight md:text-xl">{p.title}</span>
            return repo ? (
              <a key={p.id} href={repo.href} target="_blank" rel="noreferrer" className={row}>
                {title}
                <span className={cue}>GitHub ↗</span>
              </a>
            ) : (
              <button key={p.id} onClick={() => setOpen(p)} className={row}>
                {title}
                <span className={cue}>Details →</span>
              </button>
            )
          })}
          <a href={`${githubUrl}?tab=repositories`} target="_blank" rel="noreferrer" className={row}>
            <span className="text-lg font-semibold tracking-tight text-accent md:text-xl">See all my work on GitHub</span>
            <span className={cue.replace('text-slate', 'text-accent')}>github.com/amarcos20 ↗</span>
          </a>
        </div>
      </div>

      <Drawer project={open} onClose={() => setOpen(null)} />
    </section>
  )
}
