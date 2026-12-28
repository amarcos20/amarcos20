"""Gráficos para o site, no estilo do site (fundo escuro, formato horizontal), com os dados reais dos repositórios.

Uso, a partir de portfolio/: python tools/make_site_charts.py <pasta do FCUP-BIOINF-EDNA-16S>
Precisa de matplotlib, pandas, numpy e fonttools[woff] (e de npm install, por causa da fonte).
"""
import sys
import tempfile
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from matplotlib import font_manager

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/projects"
T = Path(sys.argv[1]) / "results/python/tables"
BG, INK, MUTED, GRID = "#0d0f16", "#f4f4f0", "#a3abb5", "#252b36"
FOREST, GARDEN, ACCENT, BLUE = "#00a888", "#e76624", "#b87cf2", "#338ced"

src = ROOT / "node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2"
for w in (400, 600):
    f = instantiateVariableFont(TTFont(src), {"wght": w})
    f.flavor = None
    f["OS/2"].usWeightClass = w
    for r in f["name"].names:
        if r.nameID in (1, 16):
            r.string = f"SG{w}"
    p = Path(tempfile.mkdtemp()) / f"sg{w}.ttf"
    f.save(p)
    font_manager.fontManager.addfont(str(p))
BOLD = {"fontfamily": ["SG600", "DejaVu Sans"]}
plt.rcParams.update({"font.family": ["SG400", "DejaVu Sans"], "font.size": 14, "figure.facecolor": BG, "axes.facecolor": BG, "savefig.facecolor": BG,
                     "text.color": INK, "axes.labelcolor": MUTED, "xtick.color": MUTED, "ytick.color": INK, "axes.edgecolor": GRID,
                     "axes.spines.top": False, "axes.spines.right": False, "axes.spines.left": False, "xtick.major.size": 0, "ytick.major.size": 0,
                     "axes.unicode_minus": False})
tsv = lambda n, **k: pd.read_csv(T / n, sep="\t", **k)


def canvas(title, sub, left=.07, right=.95, bottom=.13, top=.76):
    fig, ax = plt.subplots(figsize=(10, 7.5))
    fig.subplots_adjust(left=left, right=right, bottom=bottom, top=top)
    fig.text(.05, .935, title, fontsize=22, va="top", **BOLD)
    fig.text(.05, .868, sub, fontsize=14, va="top", color=MUTED, linespacing=1.35)
    return fig, ax


def save(fig, name):
    fig.savefig(OUT / name, dpi=150)
    plt.close(fig)


# ---- mapa de semelhança (NMDS do artigo)
n = tsv("nmds_vegan.tsv", index_col=0)
fig, ax = canvas("Forest and garden soils host different bacteria", "Each point is a sequenced library. Closer means a more similar bacterial community.", bottom=.12, left=.05)
from scipy.spatial import ConvexHull
for soil, c in (("Floresta", FOREST), ("Jardim", GARDEN)):
    d = n[n.Solo == soil]
    xy = d[["NMDS1", "NMDS2"]].values
    h = xy[ConvexHull(xy).vertices]
    ax.fill(*h.T, color=c, alpha=.13, lw=0)
    ax.plot(*np.vstack([h, h[:1]]).T, color=c, lw=1.2, alpha=.55)
    for year, m in ((2025, "o"), (2026, "^")):
        q = d[d.Ano == year]
        ax.scatter(q.NMDS1, q.NMDS2, s=230, marker=m, color=c, edgecolor=BG, lw=2, zorder=3)
ax.text(-.19, .175, "Forest", fontsize=19, ha="center", color=INK, **BOLD)
ax.text(-.19, .145, "tight group", fontsize=13.5, ha="center", color=MUTED)
ax.text(.325, .06, "Garden", fontsize=19, ha="left", color=INK, **BOLD)
ax.text(.325, .03, "more varied", fontsize=13.5, ha="left", color=MUTED)
for m, l in (("o", "2025"), ("^", "2026")):
    ax.scatter([], [], marker=m, s=130, color=MUTED, label=l)
ax.legend(frameon=False, loc="upper left", ncol=2, labelcolor=MUTED, handletextpad=.2, borderaxespad=0)
ax.set(xlim=(-.32, .46), ylim=(-.25, .365), xticks=[], yticks=[], aspect="equal")
ax.spines["bottom"].set_visible(False)
fig.text(.05, .045, "NMDS on Bray-Curtis distances, genus level (stress 0.06). Porto Botanical Garden.", fontsize=12, color=MUTED)
save(fig, "edna-nmds.png")

# ---- robustez: R2 em todas as configurações
P = tsv("P1_parametros.tsv")
groups = [("identidade x cobertura", "Identity and coverage"), ("definição de identidade", "Identity counting indels"), ("filtro de abundância", "Abundance filter"),
          ("janela, leituras aparadas", "Length window, trimmed"), ("janela, leituras brutas", "Length window, raw"), ("base de dados", "Database (SILVA)"), ("classificador", "Classifier (Emu)")]
fig, ax = canvas("The separation holds across settings", "Share of the variation between libraries explained by soil type (R²), 2025.\nEach dot is one analysis setting.", left=.31, top=.75, bottom=.14)
ref = P.R2.iloc[0]
ax.axvline(ref, color=ACCENT, lw=1.6)
ax.text(ref, -.72, f"reference {ref:.2f}", ha="center", va="bottom", fontsize=13, color=INK)
for i, (k, _) in enumerate(groups):
    v = P[(P.grupo == k) & P.R2.notna()].R2.sort_values().values
    jit = np.resize([0, .16, -.16], len(v)) if len(v) > 6 else np.zeros(len(v))
    ax.axhline(i, color=GRID, lw=1, zorder=0)
    ax.scatter(v, i + jit, s=95, color=BLUE, edgecolor=BG, lw=1.4, zorder=3)
ax.set_yticks(range(len(groups)), [g[1] for g in groups])
ax.set(ylim=(len(groups) - .5, -.7), xlim=(0, 1), xticks=[0, .25, .5, .75, 1])
ax.set_xticklabels(["0", "0.25", "0.50", "0.75", "1"])
ax.set_xlabel("R² of soil type (PERMANOVA)", labelpad=10)
save(fig, "edna-robustness.png")

# ---- limiar de identidade
q = P[(P.grupo == "identidade x cobertura") & (P.cobertura == 90)].sort_values("identidade")
fig, ax = canvas("The bacterial profile does depend on the settings", "The stricter the match to the database, the fewer reads get a name,\nand the more Pseudomonadota seems to dominate.", left=.09, right=.76, top=.74, bottom=.15)
ax.grid(axis="y", color=GRID, lw=1); ax.set_axisbelow(True)
ax.axvline(95, color=MUTED, lw=1.2, ls=(0, (4, 4)))
ax.text(94.8, 101, "threshold used", ha="right", va="top", fontsize=12.5, color=MUTED)
for k, c, l in (("pct_Pseudomonadota", GARDEN, "Pseudomonadota\n% of named reads"), ("pct_classificadas", BLUE, "Reads that get a name\n% of all reads")):
    ax.plot(q.identidade, q[k], color=c, lw=3, marker="o", ms=10, mec=BG, mew=2)
    ax.text(99.7, max(q[k].iloc[-1], 3), l.split("\n")[0], fontsize=14, va="bottom", color=INK, **BOLD)
    ax.text(99.7, max(q[k].iloc[-1], 3) - 1.5, l.split("\n")[1], fontsize=12.5, va="top", color=MUTED)
    for x in (80, 95):
        r = q[q.identidade == x][k].iloc[0]
        ax.text(x + (.1 if x == 80 else -.35 if k != "pct_classificadas" else .4), r + 4.5, f"{r:.0f}%", fontsize=14, ha="right" if x == 95 and k != "pct_classificadas" else "left", color=INK, **BOLD)
ax.set(ylim=(-2, 102), xlim=(79.5, 99.4), yticks=[0, 25, 50, 75, 100], xticks=[80, 85, 90, 95, 99])
ax.set_yticklabels(["0", "25", "50", "75", "100%"], color=MUTED); ax.set_xticklabels([f"{x}%" for x in (80, 85, 90, 95, 99)])
ax.set_xlabel("Minimum identity to the reference sequence", labelpad=10)
save(fig, "edna-identity.png")

# ---- géneros por solo
g = tsv("composicao_genero.tsv", index_col=0).drop(index="Outros").head(8)
fo = [b for b in g.columns if n.Solo[b] == "Floresta"]; ga = [b for b in g.columns if n.Solo[b] == "Jardim"]
fig, ax = canvas("Who lives in each soil", "Eight most abundant genera. Dots are libraries, bars are the mean of each soil.", left=.23, top=.75, bottom=.14)
for i, name in enumerate(g.index):
    ax.axhline(i, color=GRID, lw=1, zorder=0)
    for cols, c, dy in ((fo, FOREST, -.17), (ga, GARDEN, .17)):
        v = g.loc[name, cols]
        ax.scatter(v, [i + dy] * len(v), s=85, color=c, alpha=.75, edgecolor=BG, lw=1.2, zorder=3)
        ax.plot([v.mean()] * 2, [i + dy - .17, i + dy + .17], color=INK, lw=3, zorder=4, solid_capstyle="round")
ax.set_yticks(range(len(g)), g.index)
for t in ax.get_yticklabels():
    t.set_fontstyle("normal")
for c, l in ((FOREST, "Forest"), (GARDEN, "Garden")):
    ax.scatter([], [], s=110, color=c, label=l)
ax.legend(frameon=False, loc="lower right", labelcolor=INK, handletextpad=.2)
ax.set(ylim=(len(g) - .45, -.55), xlim=(-.3, 17), xticks=[0, 5, 10, 15]); ax.set_xticklabels(["0", "5", "10", "15%"])
ax.set_xlabel("Relative abundance", labelpad=10)
save(fig, "edna-genera.png")

# ---- sopros cardíacos (valores do README do projeto)
rows = [("Bi-GRU, 4 seeds", .767, .043, ACCENT), ("2D CNN, 4 seeds", .763, .032, BLUE), ("Challenge winner,\nre-implemented", .750, .030, "#7b8591"),
        ("Bi-GRU, no augmentation", .731, None, "#7b8591"), ("CNN, no augmentation", .712, None, "#7b8591"), ("Starting MLP", .648, .026, "#7b8591")]
fig, ax = canvas("On par with our rebuild of the Challenge winner", "Weighted accuracy in 5-fold cross-validation, 753 patients.\nLines show the spread between folds.", left=.29, right=.9, top=.75, bottom=.14)
for i, (l, v, e, c) in enumerate(rows):
    ax.axhline(i, color=GRID, lw=1, zorder=0)
    if e:
        ax.plot([v - e, v + e], [i, i], color=c, lw=4, alpha=.45, solid_capstyle="round")
    ax.scatter(v, i, s=260, color=c, edgecolor=BG, lw=2, zorder=3)
    ax.text(.875, i, f"{v:.3f}", va="center", ha="right", fontsize=16, color=INK, **BOLD)
ax.axvline(.5, color=MUTED, lw=1.2, ls=(0, (4, 4))); ax.text(.505, len(rows) - .57, "always answering “Present”", fontsize=12, color=MUTED, va="bottom")
ax.set_yticks(range(len(rows)), [r[0] for r in rows])
ax.set(ylim=(len(rows) - .5, -.6), xlim=(.49, .88), xticks=[.5, .6, .7, .8]); ax.set_xticklabels(["0.5", "0.6", "0.7", "0.8"])
save(fig, "murmur-wa.png")
