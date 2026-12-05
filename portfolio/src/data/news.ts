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
    tag: 'Organizer / NUBI',
    title: 'Organizing “LOKA na FCUP” with NUBI',
    body: 'Co-organized a full-scale bioinformatics & ML event at Faculdade de Ciências da Universidade do Porto with zero budget, bringing researchers and practitioners together.',
    preview: 'LOKA × NUBI\nFCUP · Porto\nbioinformatics + ML',
  },
  {
    date: '2026',
    tag: 'Volunteer / Web Summit',
    title: 'Volunteer at Web Summit',
    body: 'Volunteered at Web Summit, one of the largest technology conferences in Europe.',
    preview: 'Web Summit\nvolunteer',
  },
  {
    date: '2026',
    tag: 'Organizer / Armis Lab',
    title: 'Git & GitHub workshop with Armis Lab',
    body: 'Organized a hands-on Git and GitHub workshop together with Armis Lab, covering version control for bioinformatics work.',
    preview: 'Git + GitHub\nwith Armis Lab\nworkshop',
  },
  {
    date: '2026',
    tag: 'Organizer / NUBI',
    title: '“Bioinformatics at Global Scale” with Pedro Raposo',
    body: 'Organized the talk by Pedro Raposo, “Bioinformatics at Global Scale”, for FCUP students through NUBI.',
    preview: 'Pedro Raposo\nBioinformatics at\nGlobal Scale',
  },
  {
    date: '2026',
    tag: 'Organizer / NUBI',
    title: 'Webinar with Fernando Delgado, galagos.ai',
    body: 'Organized, through NUBI, a webinar with Fernando Delgado of galagos.ai.',
    preview: 'Fernando Delgado\ngalagos.ai\nwebinar',
  },
  {
    date: '2026',
    tag: 'Organizer / NUBI',
    title: 'Welcome reception for new Bioinformatics students',
    body: 'Organized the reception for the incoming Bioinformatics students, to meet the course community from the first week.',
    preview: 'Welcome\nnew Bioinformatics\nstudents',
  },
]
