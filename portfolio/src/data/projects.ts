export type Category = 'AI & Deep Learning' | 'Genomics & Pipelines' | 'Drug Design' | 'Data & Systems'

export interface Project {
  id: string
  video?: string
  title: string
  category: Category
  stack: string[]
  summary: string
  details: string[]
  highlights?: { k: string; v: string }[]
  /** Why it is built this way: the design decisions that matter. */
  why?: string[]
  /** What the project taught me, including what did not work. */
  learned?: string[]
  /** What I would do next. */
  next?: string[]
  status?: string
  figure?: { src: string; alt: string }
  /** Result charts shown in the drawer, each with a one-line reading of what it shows. */
  figures?: { src: string; alt: string; caption: string }[]
  /** Still being developed: its 'next' list is shown as Next. Closed projects show it as 'Left out of scope'. */
  ongoing?: boolean
  /** The write-up to read (manuscript, article or slides), linked from the card. */
  paper?: { label: string; href: string }
  links: { label: string; href: string }[]
}

export const githubUrl = 'https://github.com/amarcos20'

/** The three projects shown in full; the first one is the large card. */
export const projects: Project[] = [
  {
    id: 'amr-esm-probe',
    title: 'amr-esm-probe',
    category: 'AI & Deep Learning',
    status: 'Complete',
    figure: { src: 'projects/amr-esm-probe-main.png', alt: 'AUROC per gene for ESM-2, Evo 2 and a position-only baseline, with confidence intervals' },
    stack: ['ESM-2', 'Evo 2', 'Python', 'WHO catalogue'],
    summary:
      'What do protein and DNA language models know about antibiotic resistance? Zero-shot scores of 403 WHO-graded Mycobacterium tuberculosis variants, tested against a position-only baseline. The models separate resistant from susceptible variants, but not credibly better than knowing how constrained the position is.',
    details: [
      'Scores resistance substitutions with ESM-2 (8M to 650M) by masked marginals and with Evo 2 7B through a hosted API, with no training and no resistance labels. 403 unique missense variants (358 resistant, 45 susceptible) in pncA, rpoB, gyrA, gyrB and embB from the WHO catalogue, 3rd edition.',
      'Gene-stratified AUROC, with intervals from a bootstrap over positions: ESM-2 650M 0.88 (0.80-0.94), Evo 2 7B 0.78 (0.67-0.87), position-only baseline 0.83 (0.74-0.90). The paired difference to the baseline is +0.05 (-0.03 to +0.14) for ESM-2 650M and -0.05 (-0.18 to +0.07) for Evo 2 7B: within the uncertainty.',
      'The one sign of an allele-level signal is within positions that carry both resistant and susceptible variants: the resistant allele is the more deleterious in 11 of 13 positions for ESM-2 650M and 12 of 13 for Evo 2 7B. Twelve of the 13 positions are in pncA.',
      'On 107 variants graded only after the 2021 catalogue, ESM-2 150M reaches AUROC 0.73 in pncA with specificity 1.00 and sensitivity 0.42 at a threshold fixed on the known variants.',
    ],
    highlights: [
      { k: 'Variants', v: '403 WHO-graded' },
      { k: 'Best AUROC', v: '0.88 (650M)' },
      { k: 'vs position only', v: 'no credible gain' },
    ],
    why: [
      'Zero-shot, so the probe measures what pretraining learned and nothing can leak from the labels into the model.',
      'Grade 3 (uncertain) is excluded: most of those variants are unobserved, not benign.',
      'No pooled headline AUROC: genes differ a lot in class balance, so a pooled number mostly reflects which genes are mostly resistant. The summary only counts pairs from the same gene.',
      'Variants at one position are correlated, so the intervals resample positions, not variants.',
      'Wild-type residues are checked against UniProt; this caught the rpoB legacy numbering (+6).',
    ],
    learned: [
      'Every positive result needs the control that could explain it away: chemistry (BLOSUM62), position (entropy), structure, and a prospective set. The position control changed the conclusion.',
      'Counting rows instead of variants inflated two gene counts (the catalogue repeats a variant per drug). Found by re-checking the sample sizes, fixed, and noted in the repository.',
      'The honest finding is that these scores mostly encode positional constraint. It is not a replacement for the catalogue.',
    ],
    next: [
      'ESM-2 3B and ESM-C need a GPU and were left out; Evo 2 40B was run and is no better than the 7B.',
      'The prospective set has few non-pncA variants, so the within-position effect is only shown in pncA.',
      'A manuscript draft and its list of open decisions are in the repository.',
    ],
    figures: [
      { src: 'projects/amr-same-position.png', alt: 'Damage scores of resistant and susceptible variants at the same 13 positions, for ESM-2 650M, Evo 2 7B and Evo 2 40B', caption: 'Resistant against susceptible variants at the same position. The resistant ones score as more damaging in 11 of 13 positions for ESM-2 650M and 12 of 13 for Evo 2 7B, but only 9 of 13 for Evo 2 40B.' },
      { src: 'projects/amr-prospective.png', alt: 'AUROC, sensitivity and specificity on variants graded after the 2021 catalogue', caption: 'Variants graded only after the 2021 catalogue. In pncA, ESM-2 150M ranks them with AUROC 0.73, but at a threshold fixed on the older variants it finds 42% of the resistant ones.' },
    ],
    paper: { label: 'Read the manuscript (draft)', href: 'https://amarcos20.github.io/amr-esm-probe/' },
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/amr-esm-probe' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/amr-esm-probe/blob/main/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'edna-16s',
    title: 'Soil Microbiomes by Nanopore 16S',
    category: 'Genomics & Pipelines',
    stack: ['Nextflow', 'wf-16s', 'minimap2', 'Python'],
    status: 'In progress',
    ongoing: true,
    summary:
      'Do forest and garden soils of the Porto Botanical Garden hold different bacteria? Full-length 16S reads from 2025 and 2026, followed from field sampling to statistics. The soils separate in nearly every configuration tested, but the taxonomic profile depends on the identity threshold.',
    details: [
      'Upstream is the EPI2ME wf-16s v1.6.1 workflow, run with Nextflow. Downstream is Python: diversity, Bray-Curtis NMDS, PERMANOVA, PERMDISP, Mantel and SIMPER.',
      'With both years combined and one library per sample, forest and garden separate (PERMANOVA R2 = 0.42, exact p = 0.029, four samples per soil). In 2025 alone R2 is 0.48, but three samples per soil cannot give p < 0.1.',
      'The garden is more heterogeneous than the forest (PERMDISP p = 0.029), so part of the effect may come from dispersion.',
      'The forest-garden split was the best of the 10 possible partitions in all 42 parameter configurations tested on the 2025 libraries (R2 from 0.43 to 0.55).',
      'Lowering the identity threshold from 95% to 80% raises classified reads from 34% to 87% and takes Pseudomonadota from 68% to 46%.',
      'Article written with Pedro Afonso.',
    ],
    highlights: [
      { k: 'Forest vs garden', v: 'R2 0.42' },
      { k: 'Exact p', v: '0.029' },
      { k: 'Configurations', v: '42 tested' },
    ],
    why: [
      'Treat length window, identity and coverage as parameters to measure instead of defaults to trust.',
      'The statistical unit is the sample; the 10 ng and 20 ng libraries of one soil are not independent.',
      'A public dataset (Veselovsky et al., 2025), analysed with the same parameters, shows what an R2 between clearly distinct soils looks like.',
    ],
    learned: [
      'Experimental design limits the analysis more than the method does: with three samples per group, not even clearly distinct soils reach p < 0.05.',
      'Check the labels: two 2026 barcodes were swapped in the metadata. An odd position among the samples raised the suspicion, and the course teacher confirmed it.',
    ],
    next: [
      'More independent samples per soil, to confirm the difference.',
    ],
    figures: [
      { src: 'projects/edna-nmds.png', alt: 'Map of the ten soil libraries by similarity: the forest libraries form a tight group, the garden libraries a separate and wider one', caption: 'Ten libraries from two years. Forest and garden do not overlap, and the garden varies more from sample to sample.' },
      { src: 'projects/edna-robustness.png', alt: 'R2 of soil type under each analysis setting, all between 0.43 and 0.55', caption: 'The separation, recalculated under each of these settings: R2 stays between 0.43 and 0.55. A 1000-1500 bp window, not shown, kept too few reads to separate the soils.' },
      { src: 'projects/edna-identity.png', alt: 'Reads classified and share of Pseudomonadota as the identity threshold rises from 80% to 99%', caption: 'What does change is the profile. At 95% identity only 34% of the reads get a name and Pseudomonadota looks like 68% of the community; at 80% they are 87% and 46%.' },
      { src: 'projects/edna-genera.png', alt: 'Relative abundance of the eight most abundant genera in forest and garden libraries', caption: 'On average Bradyrhizobium leads in the forest and Massilia in the garden. These are descriptive trends: no genus is significant on its own.' },
    ],
    paper: { label: 'Read the article', href: 'https://amarcos20.github.io/FCUP-BIOINF-EDNA-16S/document/' },
    links: [
      { label: 'Portuguese version and PDFs', href: 'https://amarcos20.github.io/FCUP-BIOINF-EDNA-16S/' },
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-BIOINF-EDNA-16S' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/FCUP-BIOINF-EDNA-16S/blob/master/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'heart-murmur',
    title: 'Heart Murmur Detection with Deep Learning',
    category: 'AI & Deep Learning',
    stack: ['PyTorch', '2D CNN', 'Bi-GRU'],
    summary:
      'Classifies heart murmurs from phonocardiograms (CirCor DigiScope / PhysioNet 2022) using log-mel spectrograms, where a 4-seed bidirectional GRU ensemble reaches weighted accuracy 0.767 in 5-fold cross-validation, against 0.750 for a re-implementation of the Challenge winner.',
    details: [
      'Patient-level classification of murmur (Present / Unknown / Absent), evaluated with the PhysioNet Challenge 2022 weighted accuracy; always predicting Present gives 0.50.',
      'A 4-block strided 2D CNN and a 2-layer bidirectional GRU receive the same input (log-mel spectrograms of 4 s windows) and the same training and evaluation.',
      'As a 4-seed ensemble the Bi-GRU scores 0.767 ± 0.043 in 5-fold CV and 0.814 on the held-out test fold; the CNN scores 0.763 ± 0.032 and 0.756. The two tie in CV, and the GRU was chosen for its stability across seeds.',
      'Compared on the same folds against the starting MLP (0.648) and a re-implementation of HearHeart, the Challenge winner (0.750).',
      'Data augmentation clearly helps; adding age and height did not pass the adoption rule.',
    ],
    highlights: [
      { k: 'Bi-GRU CV WA', v: '0.767' },
      { k: 'Winner re-impl.', v: '0.750' },
      { k: 'Patients', v: '942' },
    ],
    why: [
      'The patient is the unit: the split, the aggregation (mean over windows, maximum over recordings) and the metric all work per patient, so no window of one child sits in both train and validation.',
      'Windows of 4 s hold about 7 cardiac cycles at the median heart rate; segmentation files are not used because the hidden set has none.',
      'Small models (about 110 k parameters) repeated over 4 seeds: with under 1,000 patients that buys more reliability than one large network.',
      'An adoption rule fixed before looking at results (+0.02 WA and better in at least 4 of 5 folds) rejected every tuning idea.',
    ],
    learned: [
      'The big gains came from data and the decision rule, not from the network: MLP 0.648 to CNN/RNN 0.76, with augmentation worth about 0.04 to 0.05.',
      'Internal estimates were optimistic: the submitted model did much worse on the course\'s hidden set than cross-validation suggested, and I removed my own last check by retraining with the test fold.',
    ],
    next: [
      'Compare hidden and training recordings before training, hold out a whole recording site as the test set, and keep an untouched model alongside the retrained one.',
    ],
    figures: [
      { src: 'projects/murmur-wa.png', alt: 'Weighted accuracy of the starting MLP, the Challenge winner and the CNN and GRU models', caption: 'Cross-validated weighted accuracy on the same folds. Augmentation is worth about 0.04-0.05 and the MLP to CNN/GRU jump about 0.12; tuning the network added nothing beyond noise. Error bars are the standard deviation across folds.' },
      { src: 'projects/murmur-confusion.png', alt: 'Cross-validated confusion matrices of the GRU ensemble and of a combined model', caption: 'Where it is right and wrong, per patient, in cross-validation. The chosen GRU ensemble (left) finds 83% of the murmurs; Unknown is the hard class, with 19% recognised.' },
      { src: 'projects/murmur-augmentation.png', alt: 'Weighted accuracy per seed and loss curves with and without data augmentation', caption: 'Training with and without data augmentation: without it, the validation loss climbs while the training loss keeps falling, which is overfitting.' },
    ],
    paper: { label: 'See the slides (in Portuguese)', href: 'https://github.com/amarcos20/FCUP-DL-ML2/blob/master/Dete%C3%A7%C3%A3o%20de%20sopros%20card%C3%ADacos%20%E2%80%94%20PL3%20G08.pdf' },
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-DL-ML2' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/FCUP-DL-ML2/blob/master/ARCHITECTURE.pdf' },
    ],
  },
]

/** Listed as one line each. The row goes to the repository, or opens the details while there is no public one. */
export const moreProjects: Project[] = [
  {
    id: 'hybrid-assembly',
    title: 'Hybrid Assembly & Annotation of Bacterial Genomes',
    category: 'Genomics & Pipelines',
    stack: ['Oxford Nanopore', 'Illumina', 'Prokka'],
    summary:
      'End-to-end bacterial genome reconstruction combining long and short reads, covering QC, hybrid de novo assembly, polishing, quality assessment (QUAST/BUSCO), and functional annotation.',
    details: [
      'Combines Oxford Nanopore long reads with Illumina short reads to reconstruct a bacterial genome.',
      'Read QC and trimming with FastQC, NanoPlot and fastp.',
      'Assembly with SPAdes, Unicycler and Flye, followed by polishing with Medaka.',
      'Assembly quality assessed with QUAST and BUSCO; functional annotation with Prokka.',
    ],
    figures: [
      { src: 'projects/assembly-compare.png', alt: 'Contigs, N50 and BUSCO completeness of the Illumina, Nanopore and hybrid assemblies against the reference', caption: 'Illumina alone breaks the genome into 90 contigs; Nanopore alone gives one contig but misses 12% of BUSCO genes; the hybrid assembly gets two contigs, the reference N50 and 100% BUSCO.' },
    ],
    links: [],
  },
  {
    id: 'nf-diagnose-mcp',
    title: 'nf-diagnose-mcp',
    category: 'Genomics & Pipelines',
    stack: ['MCP', 'Nextflow', 'nf-core'],
    summary:
      'Read-only Model Context Protocol (MCP) server that automatically diagnoses why Nextflow / nf-core runs failed on workstations or HPC clusters from files left on disk.',
    details: [
      'Lets an AI assistant work out why a run failed without running Nextflow, re-running tasks or changing anything.',
      'Reads .nextflow/history, .nextflow.log, pipeline_info/ and the task work directories, and returns the evidence for a diagnosis in a few kilobytes: failed tasks, exit status, the command, the limits actually enforced and the relevant end of the task output.',
      'Speaks MCP over stdio and only reads directories it is explicitly allowed to, taken from arguments, an environment variable or the client roots.',
      'Developed and tested against real nf-core/demo runs on a workstation (local executor, Apptainer) and on a SLURM cluster (Singularity). Status: v0.1.0.',
    ],
    highlights: [
      { k: 'Access', v: 'read-only' },
      { k: 'Runs on', v: 'workstation · SLURM' },
      { k: 'Version', v: 'v0.1.0' },
    ],
    why: [
      'The server returns evidence, not verdicts: facts with their provenance, with heuristics labelled as such. The assistant reasons over them.',
      'One sandbox class is the only module that touches the disk; it resolves symlinks and refuses anything outside the allowed roots, including paths found inside logs.',
      'Read-only is a tested property (no write, subprocess or network path), not a promise in the README.',
      'Outputs are small and bounded, and every truncation is marked, because the assistant\'s context is the scarce resource.',
    ],
    learned: [
      'Real runs expose what synthetic fixtures hide: a second pipeline and a real SLURM cluster found six defects the first fixtures could not.',
      'Some clients hand the model structured content instead of the text, which hid the evidence in an early comparison. The text now carries the evidence.',
    ],
    next: [
      'Test more executors and pipelines; publish to PyPI.',
    ],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/nf-diagnose-mcp' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/nf-diagnose-mcp/blob/main/ARCHITECTURE.pdf' },
    ],
  },
]
