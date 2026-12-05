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
]
