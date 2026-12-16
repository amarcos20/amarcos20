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
    status: 'Preprint in preparation',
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
      'Evo 2 40B and ESM-2 3B, to see whether the largest models pass the position baseline.',
      'A conservation baseline that is not a model output, and more genes in the prospective set.',
      'Preprint (bioRxiv): the draft and the list of open items are in the repository.',
    ],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/amr-esm-probe' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/amr-esm-probe/blob/main/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'spatial-crc',
    title: 'Spatial Transcriptomics of Metastatic Colorectal Cancer',
    category: 'Genomics & Pipelines',
    stack: ['Scanpy', 'Squidpy', 'cell2location', 'Visium'],
    status: 'In progress',
    summary:
      'Replication and extension of a 2026 Cancer Cell Visium study (37 FFPE samples, about 14 GB): do myCAF and SPP1+ macrophages form a barrier that excludes CD8+ T cells at the tumour border?',
    details: [
      'Reads the Space Ranger matrices directly (GEO ships no .h5) and infers the tissue of origin of each sample from marker panels: it matches the authors\' annotation in 36 of 37 samples.',
      'Builds a harmonised 22-cell-type scRNA-seq reference from a colorectal atlas and a normal-liver atlas, and trains cell2location signatures with the atlas as batch.',
      'cell2location has run on three liver samples on a local 8 GB GPU, with a QC against the pathologist annotation and marker signatures (tumour-cell fraction 0.61-0.73 inside the tumour against 0.02-0.14 outside, but agreement with tumour markers drops to 0.52 in one sample).',
      'A first barrier test (mixed model on 13 foci from two samples, only two of them micrometastases) is inconclusive and is reported as such. Next: the remaining samples, proximity to the tumour border (paper Fig. 6) and a larger barrier test.',
    ],
    highlights: [
      { k: 'Samples', v: '37 Visium' },
      { k: 'Tissue ID', v: '36 / 37 match' },
      { k: 'Deconvolved', v: '3 samples' },
    ],
    why: [
      'Validate reading and QC with cheap marker-based tissue calls before spending GPU time on deconvolution.',
      'Spot-level deconvolution answers a question that a single gene cannot: which cell types coexist in a 55 um spot.',
      'The statistical unit is the sample, not the spot: neighbouring spots are autocorrelated and would inflate significance.',
      'Two conda environments: cell2location brings its own dependencies, and the 12 GB, no-GPU laptop does the downstream analysis while Colab trains.',
    ],
    learned: [
      'Memory shapes the code: an 8 GB dense matrix does not fit, so the reference is read in blocks and made sparse immediately.',
      'Fractions of a spot sum to 1, so more myCAF in a ring means less CD8 by construction; the barrier test uses CD8 inside the tumour and cells per spot as a control.',
      'Replication starts by reading the method sceptically: the paper uses metaprograms, and testing the barrier with deconvolution is a different question.',
    ],
    next: [
      'Map the remaining liver samples with macro and micro metastases, then run the proximity analysis and compare with the paper.',
      'Test sensitivity to cell2location hyperparameters and add a spatial permutation null.',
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
    stack: ['ESM-2', 'DIAMOND', 'HMMER', 'PHROG'],
    status: 'In progress',
    summary:
      'An independent benchmark of phage protein annotation (PHROG categories) that compares homology, structure and protein language models on identity-stratified splits, CPU cost and pretraining contamination.',
    details: [
      'Phase 1 (feasibility) is done: a 1,000-protein PHROG sample with the whole cluster removed from the reference, ESM-2 8M, 35M and 150M embeddings cached, and CPU timing.',
      'ESM-2 on CPU (16 threads, 12 GB): 18, 6.2 and 1.9 proteins per second for 8M, 35M and 150M, which extrapolates to about 45 minutes, 2.2 h and 7.2 h for 50,000 proteins.',
      'DIAMOND best hit with the cluster removed annotates 482 of 1,000 proteins and gets 83.8% of those right (40.4% overall). A language model has to show value on the proteins DIAMOND leaves unannotated.',
    ],
    highlights: [
      { k: 'Sample', v: '1,000 proteins' },
      { k: 'DIAMOND coverage', v: '0.48' },
      { k: 'Axes', v: '3' },
    ],
    why: [
      'One shared interface (FASTA to CSV with confidence and runtime) so a method is a wrapper and every metric is computed the same way.',
      'Whole clusters leave the reference, otherwise homology wins by memory; phase 2 stratifies by identity to show where each method stops working.',
      'Coverage and accuracy are reported separately, and an explicit unannotated answer is allowed.',
      'Three axes: divergence, CPU cost and pretraining contamination. A method should be reasonable on all three.',
    ],
    learned: [
      'Cost is part of the result: a benchmark that only measures accuracy always favours the biggest model.',
      'Defining the interface first saves work later.',
    ],
    next: [
      'ESM-2 650M and 3B on the GPU machine; PyHMMER, Pharokka and Phold baselines.',
      'Pre-register splits and metrics before running any neural method; audit contamination against the OpenGenome2 phage subset.',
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
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-BIOINF-EDNA-16S' },
      { label: 'Architecture note (PDF)', href: 'https://github.com/amarcos20/FCUP-BIOINF-EDNA-16S/blob/master/ARCHITECTURE.pdf' },
    ],
  },
  {
    id: 'pocket-gemma',
    title: 'Gemma no Bolso',
    category: 'AI & Deep Learning',
    stack: ['Gemma 4 E2B', 'LoRA', 'LiteRT-LM', 'Kotlin'],
    status: 'In progress',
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
      'Expand the dataset to 500+ examples once v1 passes the evaluation; then preference tuning.',
      'Local retrieval and per-context adapters, which are designed but not built.',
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
    links: [{ label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-CADD' }],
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
