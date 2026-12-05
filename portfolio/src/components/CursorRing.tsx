import { useEffect, useRef } from 'react'

/** Custom cursor ring with live X / Y, shown only over the hero on fine pointers. */
export default function CursorRing({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const ring = useRef<HTMLDivElement>(null)
  const coords = useRef<HTMLSpanElement>(null)
  const hint = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const host = hostRef.current!
    const el = ring.current!
    let tx = 0, ty = 0, x = 0, y = 0, moved = false, raf = 0, shown = false

    const show = (v: boolean) => {
      if (v !== shown) { shown = v; el.style.opacity = v ? '1' : '0' }
    }
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      const inside = e.clientY >= r.top && e.clientY <= r.bottom
      show(inside)
      if (!inside) return
      tx = e.clientX - r.left
      ty = e.clientY - r.top
      if (!moved) { moved = true; x = tx; y = ty }
      coords.current!.textContent = `X ${String(Math.round(tx)).padStart(4, '0')} / Y ${String(Math.round(ty)).padStart(4, '0')}`
      hint.current!.style.opacity = '0'
    }
    const loop = () => {
      x += (tx - x) * 0.25
      y += (ty - y) * 0.25
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    const onLeave = () => show(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [hostRef])

  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-20 opacity-0 transition-opacity duration-300 [@media(pointer:coarse)]:hidden"
    >
      <div className="absolute -left-6 -top-6 h-12 w-12 rounded-full border border-accent/80 mix-blend-difference" />
      <div className="absolute -left-[2px] -top-[2px] h-1 w-1 rounded-full bg-accent" />
      <div className="mono absolute left-9 top-3 whitespace-nowrap bg-obsidian/80 px-2 py-1 text-[0.65rem] tracking-[0.12em] text-accent">
        <span ref={coords}>X 0000 / Y 0000</span>
        <br />
        <span ref={hint} className="text-slate transition-opacity">MOVE TO REVEAL</span>
      </div>
    </div>
  )
}
