"""Figuras de projetos para o site. Usa só números dos repositórios de cada projeto.

Copia as figuras que já existem nos repositórios e desenha as que faltam (montagem, docking, sopros cardíacos).
Uso: python tools/make_figures.py   (a partir de portfolio/; precisa de matplotlib e pandas)
"""
import shutil
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

B = Path(__file__).resolve().parents[2].parent  # ~/bioinf
OUT = Path(__file__).resolve().parents[1] / "public/projects"
OUT.mkdir(exist_ok=True)
plt.rcParams.update({"figure.dpi": 150, "axes.spines.top": False, "axes.spines.right": False, "font.size": 10,
                     "figure.facecolor": "white"})

# ---- figuras que já existem nos repositórios
for src, dst in {
    "genome-structure/docs/img/benchmark_roc.png": "var2fold-roc.png",
    "genome-structure/docs/img/tp53_plddt_profile.png": "var2fold-tp53.png",
    "spatial-transcriptomics/results/en/fig_border_profile.png": "spatial-border-profile.png",
    "spatial-transcriptomics/results/en/fig_showcase_M-ST-12.png": "spatial-showcase.png",
    "spatial-transcriptomics/results/en/fig_markers_validation.png": "spatial-validation.png",
    "foundational-models/viralannotbench/results/en/fig_phase1_summary.png": "viralannotbench-summary.png",
}.items():
    shutil.copy(B / src, OUT / dst)

# ---- montagem híbrida: quatro montagens, a mesma bactéria (resultados.tsv do projeto)
t = pd.read_csv(B / "FCUP-BIOINF-SGM-main/resultados.tsv", sep="\t", index_col=0)
cols = ["Illumina-only", "Nanopore-only", "Hybrid", "GCA_018093205.1"]
lab = ["Illumina", "Nanopore", "Hybrid", "Reference\n(GCA_018093205.1)"]
colr = ["#8A9BA8", "#8A9BA8", "#00A878", "#444444"]
fig, ax = plt.subplots(1, 3, figsize=(11, 3.4))
for a, (row, title, fmt) in zip(ax, [("Num_Contigs", "Contigs", "{:.0f}"), ("N50_bp", "N50 (Mb)", "{:.2f}"), ("BUSCO_Complete_percent", "BUSCO complete (%)", "{:.1f}")]):
    v = [float(t.loc[row, c]) for c in cols]
    if row == "N50_bp":
        v = [x / 1e6 for x in v]
    a.bar(range(4), v, color=colr)
    for i, x in enumerate(v):
        a.text(i, x, fmt.format(x), ha="center", va="bottom", fontsize=9)
    a.set_xticks(range(4), lab, fontsize=7.5)
    a.set_title(title, fontsize=10)
ax[0].set_yscale("log"); ax[0].set_ylim(0.7, 300)
ax[2].set_ylim(80, 103)
fig.suptitle("Staphylococcus aureus: the hybrid assembly keeps Nanopore contiguity and Illumina completeness", fontsize=10, y=1.0)
fig.tight_layout()
fig.savefig(OUT / "assembly-compare.png", bbox_inches="tight")
plt.close(fig)

# ---- CADD: scores de docking dos originais e dos análogos
d = pd.read_csv(B / "cadd/abl-docking-admet/resultados/docking_scores.csv")
fig, ax = plt.subplots(figsize=(6.5, 3.6))
pairs = [("06_orig", "06_mod", "AST-487"), ("35_orig", "35_mod", "Palbociclib")]
for i, (o, m, name) in enumerate(pairs):
    so = float(d.loc[d.composto == o, "score_kcal_mol"].iloc[0]); sm = float(d.loc[d.composto == m, "score_kcal_mol"].iloc[0])
    ax.bar(i * 3, so, color="#8A9BA8"); ax.bar(i * 3 + 1, sm, color="#00A878")
    ax.text(i * 3, so, f"{so}", ha="center", va="top", fontsize=9, color="white", fontweight="bold")
    ax.text(i * 3 + 1, sm, f"{sm}", ha="center", va="top", fontsize=9, color="white", fontweight="bold")
ax.set_xticks([0.5, 3.5], ["AST-487 (06): original and analogue", "Palbociclib (35): original and analogue"])
ax.set_ylabel("docking score (kcal/mol, more negative = better)")
ax.set_title("Abl kinase: docking of the original inhibitors and their modified analogues", fontsize=10)
fig.text(0.5, -0.02, "Docking is a screening tool: it does not demonstrate biological activity.", ha="center", fontsize=8, color="#555")
fig.tight_layout()
fig.savefig(OUT / "cadd-docking.png", bbox_inches="tight")
plt.close(fig)

# ---- sopros cardíacos: WA em validação cruzada (valores do README do projeto)
rows = [("Starting MLP", 0.648, 0.026, "#8A9BA8"), ("HearHeart\n(winner, re-impl.)", 0.750, 0.030, "#8A9BA8"),
        ("CNN without\naugmentation", 0.712, None, "#9FB7C8"), ("CNN 2D", 0.763, 0.032, "#1F77B4"),
        ("Bi-GRU without\naugmentation", 0.731, None, "#9FC8B0"), ("Bi-GRU (4 seeds)", 0.767, 0.043, "#00A878")]
fig, ax = plt.subplots(figsize=(9, 3.8))
for i, (n, v, e, c) in enumerate(rows):
    ax.bar(i, v, color=c, yerr=e, capsize=3, ecolor="#333")
    ax.text(i, 0.505, f"{v:.3f}", ha="center", va="bottom", fontsize=9, color="white", fontweight="bold")
ax.set_xticks(range(len(rows)), [r[0] for r in rows], fontsize=8)
ax.set_ylim(0.5, 0.82); ax.set_ylabel("weighted accuracy (5-fold CV; always 'Present' = 0.50)")
ax.set_title("Heart murmur detection: the gain came from data and the decision rule, not the network", fontsize=10)
fig.tight_layout()
fig.savefig(OUT / "murmur-wa.png", bbox_inches="tight")
plt.close(fig)

# ---- eDNA 16S: profundidade por biblioteca e composição por filo
E = B / "eDna_SGM/eDna_SGM/results/python"
q = pd.read_csv(E / "fastq_qc.tsv", sep="\t")
q = q[q.amostra.str.match(r"barcode(0[1-9]|10)_20")].sort_values("amostra")
fig, ax = plt.subplots(figsize=(8, 4))
colr = ["#8A9BA8" if "2025" in a else "#00A878" for a in q.amostra]
ax.barh(range(len(q)), q.n_reads, color=colr)
ax.set_xscale("log"); ax.set_yticks(range(len(q)), [a.replace("barcode", "bc") for a in q.amostra], fontsize=7)
ax.axvline(100, color="#C0392B", ls="--", lw=1); ax.text(100, len(q) - 0.4, " 100 reads", color="#C0392B", fontsize=8, va="top")
ax.set_xlabel("reads per library (log scale)")
ax.set_title("Soil 16S libraries: 2025 (grey) is deep, 6 of the 10 libraries in 2026 (green) have under 100 reads", fontsize=9)
fig.tight_layout(); fig.savefig(OUT / "edna-depth.png", bbox_inches="tight"); plt.close(fig)

f = pd.read_csv(E / "tables/composicao_filo.tsv", sep="\t", index_col=0)
top = f.mean(axis=1).sort_values(ascending=False).index[:7]
f = pd.concat([f.loc[top], f.drop(top).sum().rename("Other")], axis=1).T if False else pd.concat([f.loc[top], pd.DataFrame(f.drop(top).sum()).T.rename(index={0: "Other"})])
fig, ax = plt.subplots(figsize=(8.5, 4))
bottom = pd.Series(0.0, index=f.columns)
cm = plt.get_cmap("tab10")
for i, ph in enumerate(f.index):
    ax.bar(range(f.shape[1]), f.loc[ph], bottom=bottom, color=cm(i) if ph != "Other" else "#CCCCCC", label=ph, width=0.85)
    bottom += f.loc[ph]
ax.set_xticks(range(f.shape[1]), [c.replace("barcode", "bc").replace("_", "\n") for c in f.columns], fontsize=7)
ax.set_ylabel("relative abundance (%)"); ax.set_ylim(0, 100)
ax.legend(frameon=False, bbox_to_anchor=(1.01, 1), loc="upper left", fontsize=8)
ax.set_title("Phylum composition of the libraries that pass the depth filter", fontsize=10)
fig.tight_layout(); fig.savefig(OUT / "edna-phyla.png", bbox_inches="tight"); plt.close(fig)

# ---- Gemma no Bolso: composição do dataset v1 por categoria
import json
from collections import Counter
cnt = Counter(json.loads(l)["categoria"] for l in open(B / "pocket-gemma/data/dataset_v1.jsonl"))
en = {"explicacoes": "explanations", "resumos": "summaries", "tarefas": "task lists", "codigo": "code", "json": "JSON output",
      "estudo": "study help", "reescrita": "rewriting", "limites": "stating limits", "conversa": "conversation"}
items = sorted(cnt.items(), key=lambda kv: kv[1])
fig, ax = plt.subplots(figsize=(6.5, 3.8))
ax.barh([en[k] for k, _ in items], [v for _, v in items], color="#00A878")
for i, (_, v) in enumerate(items):
    ax.text(v, i, f" {v}", va="center", fontsize=9)
ax.set_xlabel("examples"); ax.set_title(f"Gemma no Bolso: the {sum(cnt.values())} European Portuguese examples of dataset v1, by category", fontsize=9)
fig.tight_layout(); fig.savefig(OUT / "pocket-gemma-dataset.png", bbox_inches="tight"); plt.close(fig)
print(sorted(p.name for p in OUT.iterdir()))
