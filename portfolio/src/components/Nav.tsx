const links = [
  ['Projects', '#projects'],
  ['News', '#news'],
  ['Awards', '#awards'],
  ['Toolbox', '#toolbox'],
  ['CV', '#cv'],
  ['Contact', '#contact'],
]

function Mark() {
  // an open genome ring with an inner arc and a node: echoes the circular genome map used across the site
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="am-g" x1="2" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c45ae6" />
          <stop offset="1" stopColor="#6b8cf0" />
        </linearGradient>
      </defs>
      <path d="M11 2.4a8.6 8.6 0 1 1-6.5 2.9" stroke="url(#am-g)" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M11 6.6a4.4 4.4 0 1 0 4.4 4.4" stroke="url(#am-g)" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="11" cy="11" r="1.6" fill="url(#am-g)" />
      <circle cx="4.1" cy="3.9" r="1.3" fill="#c45ae6" />
    </svg>
  )
}

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-hair bg-obsidian/75 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-6 md:px-12">
        <a href="#top" className="mono flex shrink-0 items-center gap-2 text-sm text-paper max-[520px]:text-[0.75rem]">
          <span className="max-[400px]:hidden"><Mark /></span>
          afonso_marcos<span className="blink -ml-0.5 text-accent">▌</span>
        </a>
        <div className="flex min-w-0 items-center gap-6">
          <ul className="flex items-center gap-2.5 sm:gap-6">
            {links.map(([l, h]) => (
              <li key={h} className={h === '#toolbox' ? 'max-[560px]:hidden' : ''}>
                <a href={h} className="text-[0.68rem] text-slate min-[400px]:text-[0.72rem] transition-colors hover:text-paper sm:text-sm">{l}</a>
              </li>
            ))}
          </ul>
          <span className="mono hidden items-center gap-2 border border-hair px-3 py-1 text-[0.68rem] text-slate lg:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_#b87cf2]" />
            Porto, PT · Bioinformatics &amp; AI
          </span>
        </div>
      </nav>
    </header>
  )
}
