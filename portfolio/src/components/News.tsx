import { useEffect, useRef, useState } from 'react'
import { news } from '../data/news'

export default function News() {
  const [hover, setHover] = useState<number | null>(null)
  const float = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY }
    const loop = () => {
      cx += (x - cx) * 0.18
      cy += (y - cy) * 0.18
      if (float.current) float.current.style.transform = `translate3d(${cx + 24}px, ${cy - 70}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move) }
  }, [])

  return (
    <section id="news" className="mx-auto max-w-[1500px] px-6 py-28 md:px-12">
      <p className="label mb-3">02 / News &amp; updates</p>
      <h2 className="mb-14 text-4xl font-semibold tracking-tight md:text-6xl">Latest</h2>

      <ol className="border-t border-hair">
        {news.map((n, i) => (
          <li
            key={n.title}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className="grid gap-4 border-b border-hair py-9 transition-colors hover:bg-panel md:grid-cols-[170px_200px_1fr] md:gap-10 md:px-4"
          >
            <span className="mono text-sm text-accent">{n.date}</span>
            <span className="label self-center">{n.tag}</span>
            <div>
              <h3 className="mb-2 text-xl font-semibold tracking-tight md:text-2xl">{n.title}</h3>
              <p className="max-w-3xl text-sm leading-relaxed text-slate">{n.body}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* hover-reveal floating preview (fine pointers only) */}
      <div
        ref={float}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-30 hidden [@media(pointer:fine)]:block"
      >
        <div
          className={`mono w-56 whitespace-pre-line border border-accent/50 bg-obsidian/95 p-4 text-xs leading-relaxed text-accent shadow-[0_0_40px_-10px_#00e5a0] transition-all duration-200 ${
            hover === null ? 'translate-y-2 opacity-0' : 'opacity-100'
          }`}
        >
          {hover !== null && news[hover].preview}
        </div>
      </div>
    </section>
  )
}
