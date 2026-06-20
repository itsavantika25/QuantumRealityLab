# Physics validation report — Quantum Reality Lab

## Validation methodology

All simulation mathematics were cross-checked against:

1. **Standard quantum mechanics** — Nielsen & Chuang conventions for single- and two-qubit gates
2. **Project Python engine** — NumPy reference in `python/engine/quantum.py`
3. **Automated test vectors T1–T6** — shared between Python and TypeScript
4. **Batch statistics** — CHSH Monte Carlo (≥10,000 trials) in `python/scripts/validate.py`

## Verified results

| Experiment | Formula / result | Status |
|------------|------------------|--------|
| Beam splitter H\|0⟩ | P₀ = P₁ = 0.5 | ✓ T1 |
| MZI φ = 0 | P₀ = 1, P₁ = 0 | ✓ T2 |
| MZI φ = π | P₀ = 0, P₁ = 1 | ✓ T3 |
| MZI φ = π/2 | P₀ = P₁ = 0.5 | ✓ T4 |
| Bell \|Φ⁺⟩ | amplitudes on \|00⟩, \|11⟩ only | ✓ T5 |
| CHSH optimal | S = 2√2 ≈ 2.828427 | ✓ T6 |

Tolerance: amplitudes 1e−10, CHSH 1e−5.

## Visual models (explicitly labeled)

| Visualization | Physical meaning | Limitation |
|---------------|------------------|------------|
| Photon beam lines | Amplitude-weighted path contribution | Not a classical trajectory |
| Probability cloud | \|α\|² and \|β\|² before measurement | Does not imply hidden position |
| Collapse animation | State vector update after Born sampling | Interpretational; not literal dynamics |
| Bloch sphere | Single-qubit pure state geometry | Global phase omitted |
| Entanglement glow | Correlated joint state | No superluminal signal implied |

## Bell test accuracy

- Analytic CHSH uses `E(a,b) = ⟨A(a) ⊗ B(b)⟩` on \|Φ⁺⟩ with Pauli observables in the x–z plane
- Monte Carlo samples ±1 outcomes with P(+1) = (1 + ⟨O⟩)/2 per qubit
- Classical bound \|S\| ≤ 2 displayed; quantum Tsirelson bound 2√2

## Reproducibility

```bash
cd python && pip install -r requirements.txt && pytest
cd web && npm install && npm test
```

Generated data: `data/mzi_sweep.csv`, `data/chsh_samples.csv`.

## Conclusion

The platform prioritizes correctness over visual appeal. Where visuals simplify quantum mechanics, the UI includes model notes and the math panel shows exact calculated values.
