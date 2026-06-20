# Physics conventions — Quantum Reality Lab

## Qubit–path mapping (single photon, 2 paths)

| Path ket | Computational basis |
|----------|---------------------|
| \|0⟩     | upper / transmit arm |
| \|1⟩     | lower / reflect arm  |

Initial source: \|0⟩ (photon on upper arm).

## Standard gates (column-vector convention \|ψ⟩ = [α₀, α₁]ᵀ)

- **H** (50:50 beam splitter): `[[1,1],[1,-1]] / sqrt(2)`
- **Phase φ** on path \|1⟩: `diag(1, e^{iφ})`
- **X**: `[[0,1],[1,0]]` (path swap / mirror)
- **Z**: `diag(1, -1)`

## Mach–Zehnder (MZI)

Circuit: `|0⟩ → H → Phase(φ) on |1⟩ → H → measure Z on each path`

Detector 0 (path \|0⟩) probability: `P₀(φ) = cos²(φ/2)`  
Detector 1 (path \|1⟩) probability: `P₁(φ) = sin²(φ/2)`

## Two-qubit Bell state

`|\Phi^+\rangle = (|00⟩ + |11⟩) / √2`  
Prep: `H ⊗ I` then `CNOT` on qubits (0 control, 1 target).

Index ordering: `|00⟩, |01⟩, |10⟩, |11⟩` → indices 0–3.

## CHSH (spin-½ / Pauli measurements)

Alice settings `a, a'`, Bob settings `b, b'` → observables `A(a), B(b)` with eigenvalues ±1.

`E(a,b) = ⟨A(a) ⊗ B(b)⟩` on the Bell state.

`S = E(a,b) - E(a,b') + E(a',b) + E(a',b')` (standard CHSH combination for our Pauli-angle convention on |Φ⁺⟩)

**Optimal quantum angles (radians):**  
a = 0, a' = π/2, b = π/4, b' = 3π/4  
→ `S_max = 2√2 ≈ 2.828`, classical bound `|S| ≤ 2`.

## Pauli measurement from angle θ (in x–z plane)

`A(θ) = cos(θ) Z + sin(θ) X`  
Expectation on pure state: `⟨ψ|A|ψ⟩`.

## Test vectors (shared Python / TypeScript)

| ID | Description | Expected |
|----|-------------|----------|
| T1 | H\|0⟩ | equal 0.5/0.5 probs |
| T2 | MZI φ=0 | P₀=1, P₁=0 |
| T3 | MZI φ=π | P₀=0, P₁=1 |
| T4 | MZI φ=π/2 | P₀=P₁=0.5 |
| T5 | Bell prep | \|00⟩ and \|11⟩ amp 1/√2 |
| T6 | CHSH optimal | S ≈ 2.828427 |

Tolerance: `1e-10` for amplitudes, `1e-8` for S.
