import { useEffect, useRef } from 'react'
import type { Project } from '../data/projects'
import ProjectVideo from './ProjectVideo'

export default function Drawer({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const panel = useRef<HTMLElement>(null)
  const shown = useRef<Project | null>(null)
  if (project) shown.current = project // keep content while the panel slides out
  const p = shown.current
  const open = project !== null

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [open, onClose])

  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={p?.title}
        className={`absolute right-0 top-0 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-hair bg-obsidian p-8 outline-none transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] md:p-12 ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {p && (
          <>
            <div className="mb-10 flex items-center justify-between">
              <span className="label text-accent">{p.category}</span>
              <button onClick={onClose} className="mono text-xs text-slate hover:text-paper">[ esc ] close ✕</button>
            </div>
            {p.figure ? (
              <img src={`${import.meta.env.BASE_URL}${p.figure.src}`} alt={p.figure.alt} className="mb-8 w-full border border-hair bg-white" />
            ) : p.video || !p.figures ? (
              <ProjectVideo key={p.id} name={p.video} title={p.title} controls className="mb-8 aspect-video w-full border border-hair bg-panel" />
            ) : null}
            <h3 className="mb-6 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{p.title}</h3>
            {p.status && <p className="mono mb-4 text-xs text-accent">{p.status}</p>}
            <p className="mb-8 leading-relaxed text-paper/90">{p.summary}</p>
            {p.paper && (
              <a href={p.paper.href} target="_blank" rel="noreferrer" className="mono mb-8 self-start rounded-full border border-accent bg-accent px-6 py-2.5 text-xs text-obsidian transition-opacity hover:opacity-85">
                {p.paper.label} ↗
              </a>
            )}

            {p.highlights && (
              <dl className="mb-8 grid grid-cols-3 gap-px bg-hair">
                {p.highlights.map((h) => (
                  <div key={h.k} className="bg-obsidian p-4">
                    <dt className="label mb-2 !text-[0.6rem]">{h.k}</dt>
                    <dd className="mono text-sm text-accent">{h.v}</dd>
                  </div>
                ))}
              </dl>
            )}

            <p className="label mb-3">Technical details</p>
            <ul className="mb-8 space-y-3 text-sm leading-relaxed text-slate">
              {p.details.map((d) => (
                <li key={d} className="flex gap-3"><span className="mono text-accent">›</span><span>{d}</span></li>
              ))}
            </ul>

            {p.figures && p.figures.length > 0 && (
              <>
                <p className="label mb-3">Results at a glance</p>
                <div className="mb-8 space-y-6">
                  {p.figures.map((f) => (
                    <figure key={f.src}>
                      <img src={`${import.meta.env.BASE_URL}${f.src}`} alt={f.alt} loading="lazy" className="w-full border border-hair bg-white" />
                      <figcaption className="mt-2 text-xs leading-relaxed text-slate">{f.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              </>
            )}

            <Section title="Why it is built this way" items={p.why} />
            <Section title="What I learned" items={p.learned} />
            <Section title={p.ongoing ? 'Next' : 'Left out of scope'} items={p.next} />

            <p className="label mb-3">Tools</p>
            <div className="mb-10 flex flex-wrap gap-2">
              {p.stack.map((s) => <span key={s} className="tag">{s}</span>)}
            </div>

            <div className="mt-auto flex flex-col gap-2">
              {p.links.length === 0 && (
                <p className="mono text-xs text-slate">No public repository for this project.</p>
              )}
              {[...(p.paper ? [p.paper] : []), ...p.links].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mono flex items-center justify-between border border-hair px-4 py-3 text-sm transition-colors hover:border-accent hover:text-accent"
                >
                  {l.label}<span>↗</span>
                </a>
              ))}
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

function Section({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null
  return (
    <>
      <p className="label mb-3">{title}</p>
      <ul className="mb-8 space-y-3 text-sm leading-relaxed text-slate">
        {items.map((d) => (
          <li key={d} className="flex gap-3"><span className="mono text-accent">›</span><span>{d}</span></li>
        ))}
      </ul>
    </>
  )
}
