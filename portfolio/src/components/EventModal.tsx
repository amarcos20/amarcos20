import { useEffect, useRef, useState } from 'react'
import type { NewsItem } from '../data/news'

const colors = ['#c45ae6', '#6b8cf0', '#9d7bf2', '#9fd3ff', '#e8b7f5']
const base = import.meta.env.BASE_URL

export default function EventModal({ item, onClose }: { item: NewsItem | null; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const shown = useRef<NewsItem | null>(null)
  if (item) shown.current = item
  const n = shown.current
  const open = item !== null
  const [grown, setGrown] = useState(false)

  useEffect(() => {
    if (!open) { setGrown(false); return }
    const prev = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    panel.current?.focus()
    const t = setTimeout(() => setGrown(true), 60)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => { clearTimeout(t); document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [open, onClose])

  const st = n?.stats
  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-black/65 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={n?.title}
        className={`relative max-h-[92vh] w-full max-w-xl overflow-y-auto border border-hair bg-obsidian p-7 outline-none transition-all duration-300 md:p-9 ${open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
      >
        {n && st && (
          <>
            <div className="mb-7 flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {n.nubi && <img src={`${base}nubi.png`} alt="NUBI" className="h-11 w-auto" />}
                {n.nubi && n.logos && <span className="mono text-slate">×</span>}
                {n.logos?.map((l) => <img key={l} src={`${base}logos/${l}.png`} alt={l} className="h-7 w-auto max-w-[110px] object-contain" />)}
              </div>
              <button onClick={onClose} className="mono shrink-0 text-xs text-slate hover:text-paper">[ esc ] ✕</button>
            </div>

            <p className="mono mb-2 text-xs text-accent">{n.date} · {n.tag}</p>
            <h3 className="mb-7 text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{n.title}</h3>

            <div className="mb-6 flex items-baseline gap-3">
              <span className="grad text-6xl font-semibold tracking-tight">{st.people}</span>
              <span className="label">{st.people === 1 ? 'person' : 'people'} attended</span>
            </div>

            <div className="mb-5 flex h-3.5 w-full gap-[3px] overflow-hidden" role="img" aria-label={st.groups.map((g) => `${g.label}: ${g.n}`).join(', ')}>
              {st.groups.map((g, i) => (
                <div
                  key={g.label}
                  className="h-full transition-[flex-grow] duration-700 ease-out"
                  style={{ background: colors[i % colors.length], flexGrow: grown ? g.n : 0, flexBasis: 0 }}
                />
              ))}
            </div>

            <ul className="mb-7 space-y-2.5">
              {st.groups.map((g, i) => (
                <li key={g.label} className="flex items-center gap-3 text-sm">
                  <span className="h-2.5 w-2.5 shrink-0" style={{ background: colors[i % colors.length] }} />
                  <span className="flex-1 text-paper/90">{g.label}</span>
                  <span className="mono text-slate">{Math.round((g.n / st.people) * 100)}%</span>
                  <span className="mono w-8 text-right text-paper">{g.n}</span>
                </li>
              ))}
            </ul>

            {st.fields && (
              <div className="mb-6">
                <p className="label mb-3">Fields represented</p>
                <div className="flex flex-wrap gap-2">{st.fields.map((f) => <span key={f} className="tag">{f}</span>)}</div>
              </div>
            )}
            {st.note && <p className="text-sm leading-relaxed text-slate">{st.note}</p>}
          </>
        )}
      </div>
    </div>
  )
}
