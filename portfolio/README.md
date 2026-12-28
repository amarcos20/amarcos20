# afonso_marcos portfolio

React + TypeScript + Tailwind v4 (Vite). Hero effect: WebGL shader in src/components/LiquidReveal.tsx.

    npm install
    npm run dev
    npm run build

Content lives in src/data/.

## Updating the CV

Replace `public/cv/cv.pdf` with the new file (same name), commit and push to `main`. The Pages workflow redeploys and the CV section updates by itself. Until that file exists the section shows "CV coming soon".

The CV on the site is the research version (`rAfonso_Marcos.pdf`): it states findings with confidence intervals and limitations, and matches the research-internship goal. The AI-engineering version stays out of the site and is sent on request.

## Projects

The site shows three projects in full (`projects`), a few as a single line (`moreProjects`), and sends visitors to GitHub for the rest. Entries not shown are kept in `src/data/archive.ts`.

Each project in `src/data/projects.ts` can carry `why` (design decisions), `learned` and `next`, shown in the drawer. Projects without a clip (`video` omitted) get a typographic panel. Each repository has an `ARCHITECTURE.pdf`, linked from its project.
