export interface NewsItem {
  date: string
  tag: string
  title: string
  body: string
  preview: string
  nubi?: boolean
  /** partner / event logos in public/logos, shown next to the NUBI symbol */
  logos?: string[]
  /** attendance details, shown in the modal when the item is clicked */
  stats?: Stats
}

export interface Stats {
  people: number
  /** who attended, by position / level; counts add up to `people` */
  groups: { label: string; n: number; note?: string }[]
  /** fields of study represented (no counts) */
  fields?: string[]
  note?: string
}

// Newest first.
export const news: NewsItem[] = [
  {
    date: 'DEC 2026',
    tag: 'Organizer / NUBI',
    title: 'LOKA × NUBI at FCUP',
    logos: ['loka'],
    body: 'Co-organized a full-scale bioinformatics & ML event at Faculdade de Ciências da Universidade do Porto with zero budget, bringing researchers and practitioners together.',
    preview: 'LOKA × NUBI\nFCUP · Porto\nbioinformatics + ML',
    nubi: true,
    stats: {
      people: 50,
      groups: [
        { label: 'Undergraduate (licenciatura)', n: 30 },
        { label: 'Researchers with a PhD', n: 20 },
      ],
      fields: ['Artificial intelligence', 'Mathematics', 'Bioinformatics'],
      note: 'Undergraduates came from several areas.',
    },
  },
  {
    date: 'NOV 2026',
    tag: 'Volunteer / Web Summit',
    title: 'Volunteer at Web Summit',
    logos: ['websummit'],
    body: 'Volunteered at Web Summit, one of the largest technology conferences in Europe.',
    preview: 'Web Summit\nvolunteer',
  },
  {
    date: 'OCT 2026',
    tag: 'Organizer / NUBI',
    title: 'Git & GitHub workshop with Armis Lab',
    logos: ['armislab'],
    body: 'Organized a hands-on Git and GitHub workshop together with Armis Lab, covering version control for bioinformatics work.',
    preview: 'Git + GitHub\nwith Armis Lab\nworkshop',
    nubi: true,
    stats: {
      people: 30,
      groups: [
        { label: 'Undergraduate (licenciatura)', n: 15 },
        { label: 'Master’s (mestrado)', n: 15 },
      ],
    },
  },
  {
    date: 'SEP 2026',
    tag: 'Organizer / NUBI',
    title: 'Welcome reception for new Bioinformatics students',
    body: 'Organized the reception for the incoming Bioinformatics students, to meet the course community from the first week.',
    preview: 'Welcome\nnew Bioinformatics\nstudents',
    nubi: true,
    stats: {
      people: 36,
      groups: [{ label: 'Undergraduate (licenciatura)', n: 36 }],
      note: 'All incoming Bioinformatics students.',
    },
  },
  {
    date: 'JUL 2026',
    tag: 'Organizer / NUBI',
    title: '“Bioinformatics at Global Scale” with Pedro Raposo, EMBL-EBI',
    logos: ['embl'],
    body: 'Organized the talk by Pedro Raposo of EMBL-EBI, “Bioinformatics at Global Scale”, for students through NUBI.',
    preview: 'Pedro Raposo\nEMBL-EBI\nBioinformatics at\nGlobal Scale',
    nubi: true,
    stats: {
      people: 40,
      groups: [
        { label: 'Undergraduate (licenciatura)', n: 25 },
        { label: 'PhD (doutoramento)', n: 10 },
        { label: 'Professionals', n: 5 },
      ],
    },
  },
  {
    date: 'MAY 2026',
    tag: 'Organizer / NUBI',
    title: 'Webinar with Fernando Delgado, galagos.ai',
    logos: ['galagos'],
    body: 'Organized, through NUBI, a webinar with Fernando Delgado of galagos.ai.',
    preview: 'Fernando Delgado\ngalagos.ai\nwebinar',
    nubi: true,
    stats: {
      people: 45,
      groups: [
        { label: 'Undergraduate (licenciatura)', n: 15 },
        { label: 'PhD (doutoramento)', n: 20 },
        { label: 'Professionals, researchers & professors', n: 10 },
      ],
    },
  },
  {
    date: 'APR 2026',
    tag: 'Founder / NUBI',
    title: 'Founded NUBI, Núcleo Universitário de Bioinformática',
    body: 'Founded NUBI, the group behind the events listed here.',
    preview: 'NUBI\nNúcleo Universitário\nde Bioinformática',
    nubi: true,
  },
]
