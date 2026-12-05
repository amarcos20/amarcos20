import { useEffect, useState } from 'react'
import { awards, type Award } from '../data/awards'

const base = import.meta.env.BASE_URL
const cert = (f: string) => `${base}certificates/${f}`

function Card({ a, onOpen }: { a: Award; onOpen: () => void }) {
  const clickable = !!a.thumb
  const inner = (
    <>
      {a.thumb ? (
        <img src={cert(a.thumb)} alt={`${a.title}: document`} loading="lazy" className="mb-6 aspect-[4/3] w-full border border-hair bg-panel object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]" />
      ) : (
        <div className="mono mb-6 flex aspect-[4/3] w-full items-center justify-center border border-dashed border-hair text-xs text-slate">no document</div>
      )}
      <div className="mb-3 flex items-center justify-between">
        <span className="label nubi-text">{a.kind}</span>
        {a.date && <span className="mono text-xs text-slate">{a.date}</span>}
      </div>
      <h3 className="mb-1 text-xl font-semibold leading-snug tracking-tight">{a.title}</h3>
      <p className="mono mb-4 text-xs text-slate">{a.issuer}</p>
      <p className="text-sm leading-relaxed text-slate">{a.detail}</p>
      {clickable && <p className="mono mt-5 text-xs text-accent">View document →</p>}
    </>
  )
  const cls = 'group flex flex-col bg-obsidian p-6 text-left transition-colors hover:bg-panel md:p-7'
  return clickable ? <button onClick={onOpen} className={cls}>{inner}</button> : <div className={cls}>{inner}</div>
}

export default function Awards() {
  const [open, setOpen] = useState<Award | null>(null)

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <section id="awards" className="mx-auto max-w-[1500px] px-6 py-28 md:px-12">
      <p className="label mb-3">03 / Awards &amp; certificates</p>
      <h2 className="mb-14 text-4xl font-semibold tracking-tight md:text-6xl">Recognition</h2>
      <div className="grid gap-px bg-hair sm:grid-cols-2 lg:grid-cols-3">
        {awards.map((a) => <Card key={a.title} a={a} onOpen={() => setOpen(a)} />)}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={open.title}>
          <div onClick={() => setOpen(null)} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
          <div className="relative flex max-h-[94vh] w-full max-w-3xl flex-col border border-hair bg-obsidian p-5 md:p-7">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="label nubi-text mb-1">{open.kind}{open.date ? ` · ${open.date}` : ''}</p>
                <h3 className="text-lg font-semibold tracking-tight md:text-xl">{open.title}</h3>
                <p className="mono text-xs text-slate">{open.issuer}</p>
              </div>
              <button onClick={() => setOpen(null)} className="mono shrink-0 text-xs text-slate hover:text-paper">[ esc ] ✕</button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto border border-hair bg-panel">
              <img src={cert(open.thumb!)} alt={open.title} className="mx-auto block max-h-[70vh] w-auto max-w-full" />
            </div>
            {open.file && (
              <a href={cert(open.file)} target="_blank" rel="noreferrer" className="mono mt-4 self-start border border-hair px-4 py-2.5 text-xs transition-colors hover:border-accent hover:text-accent">
                Open original ↗
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
