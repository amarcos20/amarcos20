export interface NewsItem {
  date: string
  tag: string
  title: string
  body: string
  preview: string
}

// Add new milestones at the top; the list renders in the order given.
export const news: NewsItem[] = [
  {
    date: 'DEC 2026',
    tag: 'Event / NUBI',
    title: 'Organizing “LOKA na FCUP” with NUBI',
    body: 'Co-organized a full-scale bioinformatics & ML event at Faculdade de Ciências da Universidade do Porto with zero budget, bringing researchers and practitioners together.',
    preview: 'LOKA × NUBI\nFCUP · Porto\nbioinformatics + ML',
  },
  {
    date: '2026',
    tag: 'Workshop / Armis Lab',
    title: 'Git & GitHub workshop with Armis Lab',
    body: 'Hands-on Git and GitHub workshop run together with Armis Lab, covering version control for bioinformatics work.',
    preview: 'Git + GitHub\nwith Armis Lab\nworkshop',
  },
  {
    date: '2026',
    tag: 'Talk / NUBI',
    title: '“Bioinformatics at Global Scale” with Pedro Raposo',
    body: 'Talk by Pedro Raposo, “Bioinformatics at Global Scale”, brought to FCUP students through NUBI.',
    preview: 'Pedro Raposo\nBioinformatics at\nGlobal Scale',
  },
  {
    date: '2026',
    tag: 'Webinar / NUBI',
    title: 'Webinar with Fernando Delgado, galagos.ai',
    body: 'Webinar with Fernando Delgado of galagos.ai, organised through NUBI.',
    preview: 'Fernando Delgado\ngalagos.ai\nwebinar',
  },
  {
    date: '2026',
    tag: 'Community / NUBI',
    title: 'Welcome reception for new Bioinformatics students',
    body: 'Reception for the incoming Bioinformatics students, to meet the course community from the first week.',
    preview: 'Welcome\nnew Bioinformatics\nstudents',
  },
]
