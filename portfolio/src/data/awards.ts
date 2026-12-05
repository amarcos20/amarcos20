export interface Award {
  kind: 'Award' | 'Certificate'
  title: string
  issuer: string
  date?: string
  detail: string
  /** preview image in public/certificates */
  thumb?: string
  /** original document (PDF or image) in public/certificates */
  file?: string
}

export const awards: Award[] = [
  {
    kind: 'Award',
    title: 'Merit scholarship “Impulso Jovens STEAM”',
    issuer: 'Faculty of Sciences, University of Porto · PRR',
    date: 'Nov 2025',
    detail:
      'Bolsa de Distinção Académica for the 2024/2025 school year, awarded for the Bioinformatics degree under the U.Porto multidisciplinary training programme (Recovery and Resilience Plan). Top 5 merit scholarship.',
    thumb: 'impulso-jovens-steam.jpg',
    file: 'impulso-jovens-steam.pdf',
  },
  {
    kind: 'Award',
    title: 'ECML-PKDD sponsorship & invitation',
    issuer: 'ECML-PKDD',
    date: '2025',
    detail: 'Sponsorship and invitation to the conference, based on academic performance.',
  },
  {
    kind: 'Certificate',
    title: 'Advanced School on Artificial Intelligence (EAIA 2026)',
    issuer: 'University of Aveiro',
    date: '23–24 Jul 2026',
    detail:
      'Certificate of participation. Selected through a competitive process; coursework in data and signal processing, reinforcement learning, NLP and AI for healthcare and bio-medical informatics.',
    thumb: 'eaia-2026-thumb.jpg',
    file: 'eaia-2026.jpg',
  },
  {
    kind: 'Certificate',
    title: 'Introduction to subagents',
    issuer: 'Anthropic',
    detail: 'Certificate of completion.',
    thumb: 'anthropic-subagents.jpg',
    file: 'anthropic-subagents.pdf',
  },
  {
    kind: 'Certificate',
    title: 'AI Fluency for students',
    issuer: 'Anthropic',
    detail: 'Certificate of completion.',
    thumb: 'anthropic-ai-fluency.jpg',
    file: 'anthropic-ai-fluency.pdf',
  },
]
