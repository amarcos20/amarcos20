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
  /** Shown large above the grid. */
  featured?: boolean
  figure?: { src: string; alt: string }
  /** Result charts shown in the drawer, each with a one-line reading of what it shows. */
  figures?: { src: string; alt: string; caption: string }[]
  /** Still being developed: its 'next' list is shown as Next. Closed projects show it as 'Left out of scope'. */
  ongoing?: boolean
  links: { label: string; href: string }[]
}

export const categories: ('All' | Category)[] = [
  'All',
  'AI & Deep Learning',
  'Genomics & Pipelines',
  'Drug Design',
  'Data & Systems',
]

export const projects: Project[] = [
  {
    id: 'var2fold',
    video: 'var2fold',
    title: 'var2fold',
    category: 'AI & Deep Learning',
    stack: ['Python', 'AlphaFold', 'AlphaGenome', 'Pydantic'],
    summary:
      'Installable CLI that takes a variant, a VCF, a region or a gene symbol and returns Ensembl VEP, ClinVar, gnomAD, AlphaMissense, AlphaGenome and AlphaFold DB evidence in one report with an interactive 3D viewer, benchmarked on 300 expert-reviewed ClinVar variants.',
    details: [
      'Ensembl VEP resolves the gene, consequence, protein position and UniProt accession, plus ClinVar significance, gnomAD frequency and the AlphaMissense score. AlphaGenome scores each variant over up to 1 Mb of context (expression, accessibility, splicing and more). The AlphaFold DB supplies the predicted structure with pLDDT at the mutated residue.',
      'Benchmarked on 300 expert-reviewed missense variants in six genes (BRCA1, BRCA2, TP53, MSH2, MLH1, PTEN; 150 pathogenic, 150 benign). AlphaFold pLDDT separates the classes with ROC AUC 0.82 (95% CI 0.77-0.87); AlphaMissense is the better classifier at 0.95, as expected.',
      'Structure and regulation are complementary: of 31 pathogenic variants that structure cannot explain, 10 carry a strong AlphaGenome splicing score. Flagging a variant when AlphaMissense or AlphaGenome splicing is high detects 148 of 150 pathogenic variants against 138 for AlphaMissense alone, for 9 more benign variants flagged. The classes are balanced by design, so this is evidence of complementarity, not clinical accuracy.',
    ],
    highlights: [
      { k: 'Benchmark', v: '300 ClinVar variants' },
      { k: 'pLDDT AUC', v: '0.82' },
      { k: 'Tests', v: '131 offline' },
    ],
    why: [
      'A typed contract (Pydantic) around every external source, so a changed API response fails at the edge instead of producing a wrong plot later.',
      'AlphaGenome calls are cached by a SHA-256 hash of the canonical request: repeat runs cost zero API quota, and the demo site rebuilds for free.',
      'Every result carries a provenance file (date, git commit, Ensembl release, AlphaFold model versions, SDK, parameters) because the sources keep changing.',
      'Every HTTP service is replaced by a recording fake in the tests, so the suite covers the whole pipeline without network or an API key.',
    ],
    learned: [
      'A benchmark of your own tool should name its own circularity: ClinVar uses gnomAD, and AlphaMissense is trained on related data.',
      'Most of the gain over AlphaMissense is already in VEP\'s splice annotation; AlphaGenome adds 3 pathogenic variants for 4 more benign ones. Reporting that is more useful than the headline.',
    ],
    next: [
      'A larger, less curated variant set to test whether the complementarity holds outside balanced classes.',
      'Non-coding variants, where AlphaGenome is the only informative source.',
    ],
    figures: [
      { src: 'projects/var2fold-roc.png', alt: 'ROC curves of AlphaMissense, AlphaFold pLDDT and AlphaGenome scores on 300 ClinVar variants', caption: 'How well each evidence source separates 150 pathogenic from 150 benign missense variants. AlphaMissense (0.95) is the best classifier; pLDDT (0.82) is the structural signal; AlphaGenome splicing (0.67) adds a different kind of evidence. The gnomAD curve is circular, because ClinVar uses frequency.' },
      { src: 'projects/var2fold-tp53.png', alt: 'pLDDT profile along TP53 with ClinVar missense variants', caption: 'Structure confidence along TP53: the pathogenic hotspots sit in the DNA-binding domain, where the AlphaFold model is most confident (pLDDT above 94).' },
    ],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/var2fold' },
      { label: 'Live demo', href: 'https://amarcos20.github.io/var2fold/' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/var2fold/blob/main/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'amr-esm-probe',
    title: 'amr-esm-probe',
    category: 'AI & Deep Learning',
    featured: true,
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
    links: [
      { label: 'Read the manuscript (draft)', href: 'https://amarcos20.github.io/amr-esm-probe/' },
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/amr-esm-probe' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/amr-esm-probe/blob/main/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'spatial-crc',
    title: 'Spatial Transcriptomics of Metastatic Colorectal Cancer',
    category: 'Genomics & Pipelines',
    stack: ['Scanpy', 'Squidpy', 'Visium', 'Python'],
    status: 'Complete',
    summary:
      'A CPU-only exploratory atlas of a 2026 Cancer Cell Visium study (37 FFPE samples): at the tumour border of liver metastases, myCAF and SPP1+ macrophage programmes peak just outside macrometastases and the cytotoxic T-cell programme stays further out, while micrometastases show the opposite pattern.',
    details: [
      'Reads the Space Ranger matrices directly (GEO ships no .h5) and infers the tissue of origin of each sample from marker panels: it matches the authors\' annotation in 36 of 37 samples.',
      'Scores seven marker programmes per spot (tumour, myCAF, SPP1+ macrophages, macrophages, cytotoxic T/NK, T cells, hepatocytes) and checks each against the pathologist\'s regions before using it.',
      'Measures the distance of every spot to the tumour border in hexagonal-grid layers. Across 20 samples with macrometastases and 13 with micrometastases, myCAF (+1.3 SD) and SPP1+ (+1.0) peak in the first layer outside a macrometastasis and cytotoxic T cells only 2-3 layers further out.',
      'Within the 1-3 layer ring, myCAF and cytotoxic T scores correlate negatively around macrometastases (median partial rho -0.13, p = 8e-5, n = 20) and positively around micrometastases (+0.18, p = 0.006, n = 13). It matches the paper\'s Fig. 6 qualitatively and does not prove a functional barrier.',
    ],
    highlights: [
      { k: 'Samples', v: '37 Visium' },
      { k: 'Tissue ID', v: '36 / 37 match' },
      { k: 'Runs on', v: 'laptop CPU, ~5 min' },
    ],
    why: [
      'Validate reading and QC with cheap marker-based tissue calls before interpreting anything.',
      'Marker programmes instead of deconvolution: a first version used cell2location on a GPU, covered 3 samples and was removed. The question is answered at the resolution the marker scores give, for all 37 samples.',
      'The statistical unit is the sample, not the spot: neighbouring spots are autocorrelated and would inflate significance.',
      'Each score is validated against the pathologist\'s regions first, so the border profile rests on scores that measure what they say.',
    ],
    learned: [
      'Check what is inside a file: the first scores ran on raw counts because the h5ad stores counts in X, and the maps showed absurd scales. The script now asserts it.',
      'A marker score is a programme, not a cell count; "cytotoxic T / NK" is not the number of CD8+ cells, and an association is not an exclusion barrier.',
      'Fractions of a spot sum to 1, so a ratio between cell types can mislead; scores with control genes avoid that.',
    ],
    next: [
      'Deconvolution with a scRNA-seq reference would estimate composition better but needs a GPU; it was removed on purpose.',
      'Micrometastases are 6-54 spots per sample, so their profiles have wide intervals; there is no spatial permutation null.',
    ],
    figures: [
      { src: 'projects/spatial-showcase.png', alt: 'H&E, annotated tumour and three marker maps of liver metastasis M-ST-12', caption: 'One sample (M-ST-12): H&E, tumour annotated by the pathologist, and the myCAF, SPP1+ macrophage and cytotoxic T maps.' },
      { src: 'projects/spatial-border-profile.png', alt: 'Marker programme profiles across the tumour border in macro and micrometastases', caption: 'Mean score per layer of spots from the tumour border, with bootstrap intervals over samples. In macrometastases the myCAF and SPP1+ programmes rise just outside the tumour and the cytotoxic T programme peaks further out.' },
      { src: 'projects/spatial-validation.png', alt: 'Heatmap of marker scores in each pathologist-annotated region', caption: 'Validation: each marker programme against the regions the pathologist annotated. Tumour is high in tumour regions, T cells and myCAF in micrometastasis stroma, hepatocytes in the liver lobule.' },
    ],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/spatial-transcriptomics' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/spatial-transcriptomics/blob/main/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'viralannotbench',
    title: 'ViralAnnotBench',
    category: 'AI & Deep Learning',
    stack: ['ESM-2', 'DIAMOND', 'scikit-learn', 'PHROG'],
    status: 'Complete',
    summary:
      'An evidence-based study of phage protein annotation (PHROG categories): where does a protein language model add something to homology, and at what cost? Homology answers half of the proteins; a linear probe on small ESM-2 embeddings covers the rest, and the combination beats either.',
    details: [
      'A 1,000-protein PHROG sample with each protein\'s whole cluster removed from the reference, so homology cannot win by memory.',
      'DIAMOND best hit annotates 482 of 1,000 proteins and gets 83.8% of those right (0.40 overall, macro F1 0.44).',
      'A linear probe on cached ESM-2 embeddings gets 0.47 (8M), 0.53 (35M) and 0.55 (150M) overall, and 0.39 to 0.46 on the 518 proteins DIAMOND leaves unannotated, against 0.26 for always predicting the majority class.',
      'DIAMOND where it answers and the 150M probe elsewhere reaches 0.64 accuracy and macro F1 0.57. On 16 CPU threads, 50,000 proteins take about 0.7 h (8M), 2.2 h (35M) or 7.2 h (150M), so the cost grows much faster than the gain.',
      'Read against Pharokka, Phold, Flamholz et al., Phynteny and the Evo 2 training data: language models complement homology, and structure and genomic context add more than scale.',
    ],
    highlights: [
      { k: 'Sample', v: '1,000 proteins' },
      { k: 'DIAMOND + probe', v: '0.64 accuracy' },
      { k: 'Runs on', v: 'laptop CPU' },
    ],
    why: [
      'Whole clusters leave the reference, otherwise homology wins by memory.',
      'Coverage and accuracy are reported separately, and an explicit unannotated answer is allowed.',
      'A linear probe on cached embeddings measures what the model already knows, with no training of the model and almost no cost.',
      'A study from the literature plus cheap measurements, instead of a GPU benchmark: the conclusion it supports is stated with its limits.',
    ],
    learned: [
      'Cost is part of the result: a study that only measures accuracy always favours the biggest model.',
      'Combining is more honest than competing: the useful question is where each method answers well.',
      'Read a paper by asking "against what?": the 0.85 F1 in Flamholz et al. is against labels derived from HMMs.',
    ],
    next: [
      'Not done: identity-stratified splits, Phold and HMM baselines, ESM-2 650M and 3B, and a contamination audit. They need a GPU and weeks.',
      'The probe\'s cross-validation does not stratify by identity, which may favour it.',
    ],
    figures: [
      { src: 'projects/viralannotbench-map.png', alt: 't-SNE map of 1,000 phage proteins coloured by PHROG category', caption: 'The phage protein universe: each dot is a protein (one per family), placed by what ESM-2 150M thinks of it. Tails form a clear island and morons a group of their own; most other categories overlap, which is why a linear probe tops out around 0.55.' },
      { src: 'projects/viralannotbench-homology.png', alt: 'The same map coloured by whether DIAMOND found a hit and was right', caption: 'The same map, coloured by outcome. Green: DIAMOND is right. Red: it is wrong. Blue and grey: no homology hit, with the probe right or wrong. Homology fails across the whole map, and the probe recovers about half of the proteins it leaves out.' },
      { src: 'projects/viralannotbench-confusion.png', alt: 'Confusion matrix of the combined DIAMOND and probe predictions', caption: 'What the combination (DIAMOND where it answers, probe elsewhere) gets right and confuses. Tails, DNA/RNA metabolism and lysis are recognised best; morons and integration proteins are the hardest.' },
    ],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/viralannotbench' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/viralannotbench/blob/main/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'nf-diagnose-mcp',
    video: 'nfdiagnose',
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
  {
    id: 'heart-murmur',
    video: 'murmur',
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
    ],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-DL-ML2' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/FCUP-DL-ML2/blob/master/ARCHITECTURE.pdf' },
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
      'Full-length 16S analysis of soil samples from 2025 and 2026, from field sampling and library preparation to community ecology, with the sensitivity of every parameter measured instead of assumed.',
    details: [
      'Upstream is the EPI2ME wf-16s v1.6.1 run with Nextflow and Apptainer; a clean run reproduces the course table of counts exactly in all 21 columns.',
      'Downstream is a Python replica of the course R script plus extensions: Hill-number diversity, Bray-Curtis PCoA and NMDS, PERMANOVA, ANOSIM, PERMDISP, Mantel, SIMPER and differential taxa with Benjamini-Hochberg.',
      'Saving the minimap2 alignments lets identity, coverage and length-window sweeps run in seconds. That showed the workflow\'s identity threshold ignores indels and that a 1000-1500 bp window keeps only 4-11% of the 2025 reads.',
      'With three replicates per group, PERMANOVA cannot reach p < 0.1 in 2025; in 2026 the 10 ng and 20 ng libraries come from the same sample, and one library per sample (n = 9) gives R2 = 0.26, p = 0.033.',
    ],
    highlights: [
      { k: 'Workflow', v: 'wf-16s v1.6.1' },
      { k: 'Reads', v: 'Nanopore full 16S' },
      { k: 'Permutations', v: '9,999' },
    ],
    why: [
      'Reproduce the upstream result first, then extend it.',
      'Treat length window, identity and coverage as parameters to measure; alignments are computed once and reused.',
      'The statistical unit is the sample; replicate libraries are not independent.',
    ],
    learned: [
      'Experimental design limits the analysis more than the method does: three replicates and low-depth libraries cap what any test can say.',
      'Six of the ten 2026 libraries have under 100 reads, unrelated to DNA concentration or purity.',
    ],
    next: [
      'Verify the hand-written permutation tests against vegan in R on the same data.',
      'Sequence a mock community to measure classifier bias; correct abundances for 16S copy number.',
    ],
    figures: [
      { src: 'projects/edna-nmds.png', alt: 'NMDS ordination of the soil libraries, forest and garden', caption: 'A map of similarity: libraries that are close have similar communities. Forest libraries sit together; garden libraries are more spread out. The 2026 libraries (triangles) are shallower, so their position is less certain.' },
      { src: 'projects/edna-cluster.png', alt: 'Hierarchical clustering and Bray-Curtis heatmap of the libraries', caption: 'The same similarity as a heatmap with a clustering tree: the forest libraries from 2025 form their own block, and the garden libraries group together.' },
      { src: 'projects/edna-genera.png', alt: 'Bubble chart of the ten most abundant bacterial genera per library', caption: 'Who lives here: the ten most abundant genera in each library. Bradyrhizobium is among the top genera in most libraries, while Massilia and Tumebacillus stand out in some garden libraries.' },
      { src: 'projects/edna-depth.png', alt: 'Reads per library in the 2025 and 2026 soil 16S runs', caption: 'Depth decides what can be tested: the 2025 libraries have thousands of reads, while six of the ten 2026 libraries have under 100, whatever their DNA concentration.' },
      { src: 'projects/edna-phyla.png', alt: 'Phylum composition of the libraries that pass the depth filter', caption: 'Phylum composition of the libraries that pass the depth filter; Pseudomonadota dominates, and Bacillota varies most between libraries.' },
    ],
    links: [
      { label: 'Read the article (in Portuguese)', href: 'https://amarcos20.github.io/FCUP-BIOINF-EDNA-16S/' },
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-BIOINF-EDNA-16S' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/FCUP-BIOINF-EDNA-16S/blob/master/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'pocket-gemma',
    title: 'Pocket Gemma',
    category: 'AI & Deep Learning',
    stack: ['Gemma 4 E2B', 'LoRA', 'LiteRT-LM', 'Kotlin'],
    status: 'In progress',
    ongoing: true,
    summary:
      'Local fine-tuning of Gemma 4 E2B for European Portuguese and an Android app that runs it offline, with the model downloaded and verified separately from the app.',
    details: [
      'LoRA training with Unsloth on a free Colab GPU, merge, export to LiteRT-LM (int8 weights) and GGUF for comparison, and a fixed evaluation set (14 general plus 24 personal prompts) that gates every release.',
      'The Android app is thin: it downloads the model from a manifest, checks size and SHA-256, activates it atomically and keeps the previous version for rollback. Releases of the app are signed APKs built by GitHub Actions from a tag.',
      'A personalisation plan separates behaviour (LoRA weights) from facts (local retrieval) and from preferences (DPO/KTO batches).',
    ],
    highlights: [
      { k: 'Dataset v1', v: '76 examples' },
      { k: 'Eval', v: '38 prompts' },
      { k: 'Runs on', v: 'phone, offline' },
    ],
    why: [
      'The model never goes inside the APK: it is several GB, and binding it to the app would force an app release for every training run.',
      'int8 first: a LoRA applied after quantisation-aware training can lose strength in int4, so int4 is compared rather than assumed.',
      'Behaviour goes into weights and facts into retrieval, because weights memorise and are hard to erase selectively.',
      'No model is published unless it passes the fixed personal evaluation; a zero on the limits items blocks the release.',
    ],
    learned: [
      'The release pipeline and the evaluation gate are most of the engineering; training itself is a few minutes.',
      'Checking size as well as hash catches truncated downloads cheaply, and a failed activation must restore the previous model.',
    ],
    next: [
      'Publish the fine-tuned v1 model (the manifest still points to the base model) and record the first personal evaluation.',
      'Expand the dataset to 500+ examples once v1 passes the evaluation; then preference tuning, local retrieval and per-context adapters.',
    ],
    figures: [
      { src: 'projects/pocket-gemma-app.png', alt: 'Three screens of the Pocket Gemma app: welcome, chat and model download', caption: 'The app: welcome screen, chat with streaming answers and the model download with progress. Light and dark themes follow the system. It is an illustration of the interface design, in European Portuguese.' },
      { src: 'projects/pocket-gemma-flow.png', alt: 'Flow from manifest to download, verification, activation and rollback', caption: 'How a new model reaches the phone: manifest, download, size and SHA-256 check, atomic activation, and rollback if anything fails. The model never goes inside the APK.' },
      { src: 'projects/pocket-gemma-dataset.png', alt: 'Number of training examples per category in dataset v1', caption: 'Dataset v1: 76 European Portuguese examples in nine categories, the base for the LoRA run and for the fixed evaluation that gates each release.' },
    ],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/pocket-gemma' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/pocket-gemma/blob/main/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'hybrid-assembly',
    video: 'genome',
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
    id: 'cart',
    video: 'cart',
    title: 'Cost-Sensitive Decision Trees (CART from Scratch)',
    category: 'AI & Deep Learning',
    stack: ['Python', 'ML'],
    summary:
      'From-scratch CART implementation and three rare-class variants (weighted CART, reduced-error pruning, Bayes-threshold cost-sensitive trees) benchmarked across 38 imbalanced datasets with Wilcoxon signed-rank tests.',
    details: [
      'Studies class imbalance: standard Gini splits and leaf probabilities favour the majority class, so the rare class is almost never predicted.',
      'Weighted CART rebalances splits and leaves (after Ting, 2002); reduced-error pruning by G-Mean (after Quinlan, 1987) acts as an experimental control.',
      'The cost-sensitive tree uses asymmetric costs C(FN)=5, C(FP)=1 and a Bayes decision threshold (after Elkan, 2001), and is the final product.',
      'All variants are compared on 38 imbalanced datasets with Wilcoxon signed-rank tests.',
    ],
    highlights: [
      { k: 'Datasets', v: '38' },
      { k: 'Variants', v: '3 + baseline' },
      { k: 'Test', v: 'Wilcoxon signed-rank' },
    ],
    links: [{ label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-ML-ML1' }],
  },
  {
    id: 'cadd',
    video: 'cadd',
    title: 'CADD: Abl Kinase Inhibitors',
    category: 'Drug Design',
    stack: ['Python', 'PyMOL', 'Docking', 'SwissADME'],
    summary:
      'Computer-aided drug design of Abl tyrosine kinase inhibitors: docking of two known inhibitors and of structurally modified analogues, with a reproducible ADMET comparison of the original and modified compounds.',
    details: [
      'Centred on inhibitors 06 (AST-487) and 35 (Palbociclib) and on the analogues modified from each of them.',
      'Docking poses and the protein–ligand interactions are measured and audited with PyMOL scripts; sessions and compound sheets are generated from the same interaction tables.',
      'A reproducible comparator reads the SwissADME exports and contrasts the original and the modified compound: six bioavailability axes, solubility models and drug-likeness.',
      'Docking and SwissADME are screening tools: the results do not demonstrate biological activity, safety or bioavailability. The video morphs the real heavy-atom structures of inhibitor 06 into its modified analogue.',
    ],
    highlights: [
      { k: 'Inhibitors', v: '06 · 35' },
      { k: 'Inhibitor 06 MW', v: '529.6 → 547.6' },
      { k: 'XLogP3', v: '3.84 → 4.43' },
    ],
    figures: [
      { src: 'projects/cadd-docking.png', alt: 'Docking scores of two Abl inhibitors and their modified analogues', caption: 'Docking scores of the two original inhibitors and their analogues. Docking and SwissADME are screening tools and do not show biological activity.' },
    ],
    links: [
      { label: 'Slides and report (in Portuguese)', href: 'https://amarcos20.github.io/FCUP-CADD/' },
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-CADD' },
    ],
  },
  {
    id: 'alphafold',
    title: 'AlphaFold: Protein Structure Prediction',
    category: 'AI & Deep Learning',
    stack: ['AlphaFold 3', 'ColabFold', 'AlphaFold Server'],
    summary:
      'Report and presentation on how AlphaFold works, with structure predictions run in ColabFold and AlphaFold Server.',
    details: [
      'Predictions for haemoglobin, ubiquitin and the barnase-barstar complex.',
      'Group project at FCUP/FFUP (Omics course), with Pedro Afonso and Artur Anselmo.',
    ],
    links: [
      { label: 'Slides and report (in Portuguese)', href: 'https://amarcos20.github.io/FFUP-OMICS-ALPHAFOLD/' },
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FFUP-OMICS-ALPHAFOLD' },
    ],
  },
  {
    id: 'epidemiology',
    title: 'Caffeine and Parkinson\u2019s Disease: Study Protocol',
    category: 'Data & Systems',
    stack: ['Epidemiology', 'Study design', 'GitHub Pages'],
    summary:
      'Protocol for a multicentre case-control study on habitual caffeine intake and the risk of Parkinson\u2019s disease in mainland Portugal.',
    details: [
      'Cases and controls matched 1:3 by sex and age, recruited in 12 Local Health Units.',
      'Planned sample of 827 cases and 2,481 controls, analysed with conditional logistic regression.',
      'This is a protocol: no data were collected. Group project at FCUP/ICBAS (Epidemiology course).',
    ],
    links: [
      { label: 'Read the protocol (in Portuguese)', href: 'https://amarcos20.github.io/FCUP-EPIDEMIOLOGY/' },
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-EPIDEMIOLOGY' },
    ],
  },
  {
    id: 'myc',
    video: 'myc',
    title: 'MYC Gene Portal',
    category: 'Data & Systems',
    stack: ['Web', 'Bioinformatics', 'GitHub Pages'],
    summary:
      'Interactive web portal and automated analysis pipeline exploring the MYC oncogene: structure, function and regulation, its role in development, and its deregulation in cancer.',
    details: [
      'A study of the gene MYC and everything that surrounds it, published as an interactive website.',
      'Covers the gene and its protein, normal functions in transcription regulation, the cell cycle and growth, and how expression is regulated.',
      'Follows MYC through embryonic development, proliferation and differentiation, and into disease: how a proto-oncogene becomes an oncogene through amplification, translocation or mutation.',
      'Backed by an automated analysis pipeline; group project at FCUP with Pedro Afonso and Afonso Silva.',
    ],
    links: [
      { label: 'Live site', href: 'https://amarcos20.github.io/FCUP-BIOINF-GENEMYC/' },
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-BIOINF-GENEMYC' },
    ],
  },
  {
    id: 'public-contracts',
    video: 'contracts',
    title: 'Portuguese Public Contracts ETL',
    category: 'Data & Systems',
    stack: ['Python', 'SQL', 'Flask'],
    summary:
      'Relational database and Flask app modeling 2024 Portuguese public contracts, built by an ETL notebook that cleans, deduplicates and indexes the source data.',
    details: [
      'A Jupyter ETL notebook holds all the transformation, validation and ID-generation logic.',
      'It produces cleaned, deduplicated dimension tables indexed by ID (entities, CPV codes, places of execution) and the final relational SQLite database of 2024 contracts.',
      'A Python server application sits on top of the database for exploration.',
      'Group project at FCUP (database course), with Pedro Afonso, Artur Anselmo and Marcos Torres.',
    ],
    links: [{ label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-CC-DB' }],
  },
]
