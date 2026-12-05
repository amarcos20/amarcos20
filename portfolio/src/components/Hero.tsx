import { useRef } from 'react'
import LiquidReveal from './LiquidReveal'
import CursorRing from './CursorRing'

export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  return (
    <section
      id="top"
      ref={ref}
      className="hero-zone relative h-svh min-h-[560px] w-full overflow-hidden border-b border-hair [touch-action:pan-y]"
    >
      {/* base layer */}
      <div className="relative z-0 flex h-full flex-col justify-end px-6 pb-16 pt-24 md:px-12 md:pb-20">
        <p className="label reveal mb-6" style={{ animationDelay: '.1s' }}>
          <span className="text-accent">●</span> 3rd-year bioinformatics · University of Porto
        </p>
        <h1
          className="reveal max-w-[16ch] text-[clamp(2.9rem,9.4vw,9.5rem)] font-semibold leading-[0.92] tracking-[-0.04em]"
          style={{ animationDelay: '.2s' }}
        >
          Afonso Marcos
          <span className="block text-slate">
            — Bioinformatics <span className="text-paper">&amp;</span> AI for&nbsp;Biology
          </span>
        </h1>
        <p
          className="reveal mt-8 max-w-xl text-base leading-relaxed text-slate md:text-lg"
          style={{ animationDelay: '.35s' }}
        >
          Exploring protein structure prediction, genomic foundation models, and reproducible
          pipelines at cluster scale. Based in Porto.
        </p>
        <p className="label reveal mt-10 flex items-center gap-3" style={{ animationDelay: '.5s' }}>
          <span className="hidden [@media(pointer:fine)]:inline">Move the cursor to reveal what is underneath</span>
          <span className="[@media(pointer:fine)]:hidden">Tap or drag to reveal what is underneath</span>
          <span className="h-px w-10 bg-hair" />
          <a href="#projects" className="cursor-pointer text-paper hover:text-accent">Scroll ↓</a>
        </p>
      </div>

      {/* hidden layer, revealed through the liquid mask */}
      <div className="absolute inset-0 z-10">
        <LiquidReveal />
      </div>
      <CursorRing hostRef={ref} />
    </section>
  )
}
