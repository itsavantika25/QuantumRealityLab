"""Run validation experiments and write CSV/plots for the research notebook."""
from __future__ import annotations

import csv
import math
import sys
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from engine.quantum import (
    CHSH_OPTIMAL_ANGLES,
    chsh_value,
    mzi_probabilities,
    sample_chsh_trials,
)

DATA = Path(__file__).resolve().parents[2] / "data"
DATA.mkdir(parents=True, exist_ok=True)


def mzi_sweep():
    phis = np.linspace(0, 2 * math.pi, 200)
    rows = []
    for phi in phis:
        p0, p1 = mzi_probabilities(phi)
        rows.append(
            {
                "phi": phi,
                "p0": p0,
                "p1": p1,
                "theory_p0": math.cos(phi / 2) ** 2,
            }
        )
    path = DATA / "mzi_sweep.csv"
    with path.open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["phi", "p0", "p1", "theory_p0"])
        w.writeheader()
        w.writerows(rows)

    fig, ax = plt.subplots(figsize=(8, 4))
    ax.plot(phis, [r["p0"] for r in rows], label="P(path 0) sim")
    ax.plot(phis, [r["theory_p0"] for r in rows], "--", label="cos²(φ/2)")
    ax.set_xlabel("Phase φ (rad)")
    ax.set_ylabel("Probability")
    ax.set_title("Mach–Zehnder interference fringe")
    ax.legend()
    fig.tight_layout()
    fig.savefig(DATA / "mzi_fringe.png", dpi=150)
    plt.close(fig)
    print(f"MZI sweep -> {path}")


def chsh_batch(n: int = 10_000):
    rng = np.random.default_rng(2026)
    vals, mean = sample_chsh_trials(n, rng)
    path = DATA / "chsh_samples.csv"
    with path.open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["trial", "S"])
        for i, s in enumerate(vals):
            w.writerow([i, s])

    fig, ax = plt.subplots(figsize=(8, 4))
    ax.hist(vals, bins=40, density=True, alpha=0.75, color="#2dd4a0", edgecolor="#111")
    ax.axvline(2, color="#f87171", ls="--", lw=2, label="Classical bound |S|≤2")
    ax.axvline(2 * math.sqrt(2), color="#fbbf24", ls="--", lw=2, label="Quantum max 2√2")
    ax.axvline(mean, color="#fff", ls="-", lw=1.5, label=f"Sample mean {mean:.3f}")
    ax.set_xlabel("CHSH S")
    ax.set_ylabel("Density")
    ax.set_title(f"Bell/CHSH over {n} simulated runs")
    ax.legend()
    fig.tight_layout()
    fig.savefig(DATA / "chsh_histogram.png", dpi=150)
    plt.close(fig)

    exact = chsh_value(*CHSH_OPTIMAL_ANGLES)
    summary = DATA / "chsh_summary.txt"
    summary.write_text(
        f"Deterministic S (optimal angles): {exact:.8f}\n"
        f"Sample mean ({n} runs): {mean:.6f}\n"
        f"Fraction S > 2: {np.mean(vals > 2):.4f}\n"
    )
    print(f"CHSH batch -> {path}, mean={mean:.4f}, exact={exact:.6f}")


if __name__ == "__main__":
    mzi_sweep()
    chsh_batch()
