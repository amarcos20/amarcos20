const rows = [
  ['Email', 'afonso20marcos@gmail.com', 'mailto:afonso20marcos@gmail.com'],
  ['LinkedIn', 'in/afonsomarcos20', 'https://www.linkedin.com/in/afonsomarcos20/'],
  ['GitHub', 'amarcos20', 'https://github.com/amarcos20'],
]

export default function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-[1500px] px-6 pb-12 pt-28 md:px-12">
      <p className="label mb-3">04 / Contact</p>
      <h2 className="mb-6 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
        Let&rsquo;s talk about <span className="text-accent">bioinformatics</span>.
      </h2>
      <p className="mono mb-14 max-w-xl text-sm leading-relaxed text-slate">
        Any idea or project, big or small: write me a line and we take it from there.
      </p>
      <ul className="border-t border-hair">
        {rows.map(([k, v, h]) => (
          <li key={k} className="border-b border-hair">
            <a
              href={h}
              target={h.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="group flex items-center justify-between py-6 transition-colors hover:text-accent md:px-4"
            >
              <span className="label">{k}</span>
              <span className="mono text-sm md:text-lg">{v} <span className="inline-block transition-transform group-hover:translate-x-1">↗</span></span>
            </a>
          </li>
        ))}
      </ul>
      <footer className="mono mt-20 flex flex-wrap justify-between gap-2 text-[0.7rem] text-slate">
        <span className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}nubi.png`} alt="NUBI" className="h-9 w-auto" loading="lazy" />
          <span>Founder of NUBI · © {new Date().getFullYear()} Afonso Marcos · Porto, PT</span>
        </span>
        <span>ATGGCTCGTGCTACTCATTAGAATTAA</span>
      </footer>
    </section>
  )
}
