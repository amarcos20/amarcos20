import { useEffect, useRef } from 'react'

const base = import.meta.env.BASE_URL

/** Short looping 3D clip. Plays on hover (fine pointers) or while in view (touch), or always when `controls`. */
export default function ProjectVideo({ name, title, controls = false, className = '' }: { name?: string; title: string; controls?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (controls) { v.play().catch(() => {}); return }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const parent = v.closest('button') ?? v
    if (fine) {
      const on = () => v.play().catch(() => {})
      const off = () => { v.pause() }
      parent.addEventListener('mouseenter', on); parent.addEventListener('mouseleave', off)
      parent.addEventListener('focus', on); parent.addEventListener('blur', off)
      return () => { parent.removeEventListener('mouseenter', on); parent.removeEventListener('mouseleave', off); parent.removeEventListener('focus', on); parent.removeEventListener('blur', off) }
    }
    const io = new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause() }, { threshold: 0.6 })
    io.observe(v)
    return () => io.disconnect()
  }, [controls])

  // Projects without a clip get a quiet typographic panel instead of a broken video.
  if (!name) {
    return (
      <div className={`${className} flex items-end p-6`} role="img" aria-label={title}>
        <span className="mono text-xs text-slate">{title}</span>
      </div>
    )
  }

  return (
    <video
      ref={ref}
      className={className}
      src={`${base}videos/${name}.mp4`}
      poster={`${base}videos/${name}.jpg`}
      muted loop playsInline preload="none"
      controls={controls}
      aria-label={`${title}: short 3D visualisation`}
    />
  )
}
