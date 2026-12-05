export type Category = 'AI & Deep Learning' | 'Genomics & Pipelines' | 'Drug Design' | 'Data & Systems'

export interface Project {
  id: string
  video: string
  title: string
  category: Category
  stack: string[]
  summary: string
  details: string[]
  highlights?: { k: string; v: string }[]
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
    stack: ['Python', 'AlphaFold', 'AlphaGenome'],
    summary:
      'End-to-end CLI pipeline mapping genetic variants to AlphaGenome regulatory effects and AlphaFold 3D protein structures in a single command, benchmarked on 300 expert-reviewed ClinVar variants.',
    details: [
      'Starts from a variant, a VCF, a region or just a gene symbol (known pathogenic variants are pulled from ClinVar) and links three data sources.',
      'Ensembl VEP / REST resolves the gene, consequence, protein position and UniProt accession, plus ClinVar significance, gnomAD frequency and the AlphaMissense score.',
      'AlphaGenome scores each variant over up to 1 Mb of context: expression, chromatin accessibility, histone marks, TF binding, methylation, splicing and 3D contacts.',
      'The AlphaFold Protein Structure Database supplies the predicted structure, with per-residue pLDDT at the mutated residue, shown in an interactive 3D viewer.',
      'Benchmarked on 300 expert-reviewed missense variants in six genes (BRCA1, BRCA2, TP53, MSH2, MLH1, PTEN; 150 pathogenic, 150 benign).',
    ],
    highlights: [
      { k: 'Benchmark', v: '300 ClinVar variants' },
      { k: 'pLDDT AUC', v: '0.82' },
      { k: 'Splicing AUC', v: '0.67' },
    ],
    links: [
      { label: 'GitHub repository', href: 'https://github.com/amarcos20/var2fold' },
      { label: 'Live demo', href: 'https://amarcos20.github.io/var2fold/' },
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
    links: [{ label: 'GitHub repository', href: 'https://github.com/amarcos20/nf-diagnose-mcp' }],
  },
  {
    id: 'heart-murmur',
    video: 'murmur',
    title: 'Heart Murmur Detection with Deep Learning',
    category: 'AI & Deep Learning',
    stack: ['PyTorch', '2D CNN', 'Bi-GRU'],
    summary:
      'Classifies heart murmurs from phonocardiograms (CirCor DigiScope / PhysioNet 2022) using log-mel spectrograms, achieving 0.789 weighted accuracy with a bidirectional GRU and outperforming the Challenge winner re-implementation.',
    details: [
      'Patient-level classification of murmur (Present / Unknown / Absent), evaluated with the PhysioNet Challenge 2022 weighted accuracy; always predicting Present gives 0.50.',
      'A 4-block strided 2D CNN and a 2-layer bidirectional GRU receive the same input (log-mel spectrograms of 4 s windows) and the same training and evaluation.',
      'The single-seed Bi-GRU reached 0.789 on the test fold. As a 4-seed ensemble it scores 0.767 ± 0.043 in 5-fold CV and 0.814 on the test fold.',
      'Compared on the same folds against the starting MLP (0.648) and a re-implementation of HearHeart, the Challenge winner (0.750).',
      'Data augmentation clearly helps; adding age and height did not pass the adoption rule.',
    ],
    highlights: [
      { k: 'Bi-GRU WA', v: '0.789' },
      { k: 'vs. winner re-impl.', v: '0.750' },
      { k: 'Patients', v: '942' },
    ],
    links: [{ label: 'GitHub repository', href: 'https://github.com/amarcos20/FCUP-DL-ML2' }],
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
