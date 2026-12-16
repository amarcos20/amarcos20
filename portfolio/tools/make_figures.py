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
    "foundational-models/viralannotbench/results/en/fig_map_categories.png": "viralannotbench-map.png",
    "foundational-models/viralannotbench/results/en/fig_map_homology.png": "viralannotbench-homology.png",
    "foundational-models/viralannotbench/results/en/fig_confusion.png": "viralannotbench-confusion.png",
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
ax.set_xlabel("examples"); ax.set_title(f"Pocket Gemma: the {sum(cnt.values())} European Portuguese examples of dataset v1, by category", fontsize=9)
fig.tight_layout(); fig.savefig(OUT / "pocket-gemma-dataset.png", bbox_inches="tight"); plt.close(fig)

# ---- eDNA: ordenação (NMDS), clustering de Bray-Curtis e bolhas de géneros (dados reais do projeto)
import numpy as np
from matplotlib.patches import Polygon
from scipy.cluster.hierarchy import dendrogram, linkage
from scipy.spatial import ConvexHull
from scipy.spatial.distance import squareform

T = E / "tables"
meta = pd.read_csv(T / "metadados.tsv", sep="\t").set_index("Barcode")
HAB = {"Floresta": "Forest", "Jardim": "Garden"}
HCOL = {"Forest": "#2E7D32", "Garden": "#E08A00"}

nm = pd.read_csv(T / "nmds_vegan.tsv", sep="\t", index_col=0)
nm["hab"] = nm["Solo"].map(HAB)
fig, ax = plt.subplots(figsize=(8, 5.2))
for h, g in nm.groupby("hab"):
    xy = g[["NMDS1", "NMDS2"]].to_numpy()
    if len(xy) >= 3:
        hull = ConvexHull(xy)
        ax.add_patch(Polygon(xy[hull.vertices], closed=True, facecolor=HCOL[h], alpha=0.13, edgecolor=HCOL[h], lw=1.2, ls="--"))
    for (_, r), (x, y) in zip(g.iterrows(), xy):
        ax.scatter(x, y, s=330 if r.Ano == 2025 else 230, marker="o" if r.Ano == 2025 else "^", color=HCOL[h], edgecolor="white", lw=1.5, zorder=3)
        ax.annotate(r.Biblioteca.replace(" · ", "\n"), (x, y), textcoords="offset points", xytext=(0, 14), ha="center", fontsize=7, color="#333")
ax.scatter([], [], marker="o", color="#888", s=80, label="2025"); ax.scatter([], [], marker="^", color="#888", s=80, label="2026")
for h in HCOL:
    ax.scatter([], [], marker="s", color=HCOL[h], s=80, label=h)
ax.legend(frameon=False, loc="best", fontsize=9, ncol=2)
ax.set_xlabel("NMDS 1"); ax.set_ylabel("NMDS 2"); ax.set_xticks([]); ax.set_yticks([])
ax.set_title("Which soils are alike? Libraries placed by community similarity (Bray-Curtis NMDS)", fontsize=10)
fig.tight_layout(); fig.savefig(OUT / "edna-nmds.png", bbox_inches="tight"); plt.close(fig)

D = pd.read_csv(T / "bray.tsv", sep="\t", index_col=0)
Z = linkage(squareform(D.to_numpy(), checks=False), "average")
fig = plt.figure(figsize=(7.6, 6.2))
axd = fig.add_axes([0.05, 0.28, 0.17, 0.62]); dn = dendrogram(Z, orientation="left", no_labels=True, ax=axd, color_threshold=0, above_threshold_color="#555")
axd.axis("off")
order = dn["leaves"][::-1]
Dm = D.to_numpy()[np.ix_(order, order)]
axh = fig.add_axes([0.24, 0.28, 0.62, 0.62]); im = axh.imshow(Dm, cmap="YlGnBu_r", vmin=0, vmax=D.to_numpy().max())
names = [D.index[i] for i in order]
axh.set_xticks(range(len(names)), [f"{meta.loc[n, 'Solo'] and HAB[meta.loc[n, 'Solo']]} {n[-4:]}" for n in names], rotation=60, ha="right", fontsize=7)
axh.set_yticks([])
axb = fig.add_axes([0.87, 0.28, 0.03, 0.62]); axb.imshow([[0 if HAB[meta.loc[n, "Solo"]] == "Forest" else 1] for n in names], cmap=matplotlib.colors.ListedColormap([HCOL["Forest"], HCOL["Garden"]]), aspect="auto"); axb.axis("off")
cb = fig.colorbar(im, cax=fig.add_axes([0.24, 0.1, 0.62, 0.025]), orientation="horizontal"); cb.set_label("Bray-Curtis dissimilarity (dark = similar)", fontsize=8)
fig.suptitle("Clustering of the libraries by community composition\n(side bar: green = forest soil, orange = garden soil)", fontsize=10, y=0.97)
fig.savefig(OUT / "edna-cluster.png", bbox_inches="tight"); plt.close(fig)

g = pd.read_csv(T / "composicao_genero.tsv", sep="\t", index_col=0)
g = g.drop(index=[i for i in g.index if i.lower().startswith(("outros", "other"))])
g = g.loc[g.sum(axis=1).sort_values(ascending=False).index[:10]]
fig, ax = plt.subplots(figsize=(8.6, 4.6))
cols = list(g.columns)
for j, c in enumerate(cols):
    for i, gen in enumerate(g.index):
        ax.scatter(j, i, s=g.loc[gen, c] * 60, color=HCOL[HAB[meta.loc[c, "Solo"]]], alpha=0.75, edgecolor="white", lw=0.8)
ax.set_xticks(range(len(cols)), [c.replace("barcode", "bc").replace("_", "\n") for c in cols], fontsize=7)
ax.set_yticks(range(len(g.index)), list(g.index), fontsize=8, style="italic"); ax.invert_yaxis()
ax.set_xlim(-0.6, len(cols) - 0.4); ax.grid(alpha=0.2)
ax.set_title("Who lives here? The ten most abundant genera (bubble = relative abundance; green forest, orange garden)", fontsize=9)
fig.tight_layout(); fig.savefig(OUT / "edna-genera.png", bbox_inches="tight"); plt.close(fig)
print(sorted(p.name for p in OUT.iterdir()))
