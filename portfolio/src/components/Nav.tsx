const links = [
  ['Projects', '#projects'],
  ['News', '#news'],
  ['Toolbox', '#toolbox'],
  ['Contact', '#contact'],
]

function Helix() {
  return (
    <svg width="14" height="18" viewBox="0 0 14 18" fill="none" aria-hidden="true" className="text-accent">
      <path d="M2 1c10 3 0 6 10 8S2 14 12 17M12 1C2 4 12 7 2 9s10 5 0 8" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-hair bg-obsidian/75 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-6 md:px-12">
        <a href="#top" className="mono flex shrink-0 items-center gap-2 text-sm text-paper max-[520px]:text-[0.75rem]">
          <span className="max-[400px]:hidden"><Helix /></span>
          afonso_marcos<span className="blink -ml-0.5 text-accent">▌</span>
        </a>
        <div className="flex min-w-0 items-center gap-6">
          <ul className="flex items-center gap-2.5 sm:gap-6">
            {links.map(([l, h]) => (
              <li key={h}>
                <a href={h} className="text-[0.68rem] text-slate min-[400px]:text-[0.72rem] transition-colors hover:text-paper sm:text-sm">{l}</a>
              </li>
            ))}
          </ul>
          <span className="mono hidden items-center gap-2 border border-hair px-3 py-1 text-[0.68rem] text-slate lg:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_#00e5a0]" />
            Porto, PT · Bioinformatics &amp; AI
          </span>
        </div>
      </nav>
    </header>
  )
}
