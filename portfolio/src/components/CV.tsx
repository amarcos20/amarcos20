import { useEffect, useState } from 'react'

// The CV is a plain file in the repo: portfolio/public/cv/cv.pdf
// Replace that file, commit and push, and the site redeploys with the new version.
const url = `${import.meta.env.BASE_URL}cv/cv.pdf`

export default function CV() {
  const [state, setState] = useState<'checking' | 'ok' | 'missing'>('checking')

  useEffect(() => {
    fetch(url, { method: 'HEAD' })
      .then((r) => setState(r.ok && (r.headers.get('content-type') ?? '').includes('pdf') ? 'ok' : 'missing'))
      .catch(() => setState('missing'))
  }, [])

  return (
    <section id="cv" className="mx-auto max-w-[1500px] px-6 py-28 md:px-12">
      <p className="label mb-3">04 / CV</p>
      <div className="mb-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">Curriculum vitae</h2>
        {state === 'ok' ? (
          <div className="flex flex-wrap gap-3">
            <a
              href={url}
              download="Afonso-Marcos-CV.pdf"
              className="mono rounded-full border border-accent bg-accent px-6 py-2.5 text-xs text-obsidian transition-opacity hover:opacity-85"
            >
              Download PDF ↓
            </a>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="mono rounded-full border border-hair px-6 py-2.5 text-xs text-slate transition-colors hover:border-accent hover:text-paper"
            >
              Open in new tab ↗
            </a>
          </div>
        ) : (
          state === 'missing' && <p className="mono text-xs text-slate">CV coming soon.</p>
        )}
      </div>

      {state === 'ok' && (
        <iframe
          title="Afonso Marcos, curriculum vitae"
          src={`${url}#view=FitH&toolbar=0`}
          className="hidden h-[78vh] w-full border border-hair bg-panel md:block"
        />
      )}
    </section>
  )
}
