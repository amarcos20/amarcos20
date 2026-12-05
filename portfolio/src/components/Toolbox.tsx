import { toolbox } from '../data/toolbox'

export default function Toolbox() {
  return (
    <section id="toolbox" className="mx-auto max-w-[1500px] px-6 py-28 md:px-12">
      <p className="label mb-3">03 / Toolbox</p>
      <h2 className="mb-14 text-4xl font-semibold tracking-tight md:text-6xl">What I work with</h2>
      <div className="grid gap-px bg-hair sm:grid-cols-2 lg:grid-cols-4">
        {toolbox.map((t) => (
          <div key={t.area} className="bg-obsidian p-6 transition-colors hover:bg-panel">
            <h3 className="mb-2 text-lg font-semibold">{t.area}</h3>
            <p className="mb-5 min-h-[3.2rem] text-sm leading-relaxed text-slate">{t.use}</p>
            <div className="flex flex-wrap gap-1.5">
              {t.tools.map((x) => <span key={x} className="tag">{x}</span>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
