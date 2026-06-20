# Mathematical derivations — Quantum Reality Lab

## 1. Single-qubit superposition

\[
|\psi\rangle = \alpha|0\rangle + \beta|1\rangle, \quad |\alpha|^2 + |\beta|^2 = 1
\]

**Born rule:** \(P(0) = |\alpha|^2\), \(P(1) = |\beta|^2\)

**Bloch vector:**

\[
x = 2\,\mathrm{Re}(\alpha^*\beta), \quad y = 2\,\mathrm{Im}(\alpha^*\beta), \quad z = |\alpha|^2 - |\beta|^2
\]

**Parametrization:**

\[
|\psi\rangle = \cos\frac{\theta}{2}|0\rangle + e^{i\phi}\sin\frac{\theta}{2}|1\rangle
\]

## 2. Mach–Zehnder interferometer

Path encoding: \(|0\rangle\) upper arm, \(|1\rangle\) lower arm.

\[
U_{\mathrm{MZI}} = H \cdot \mathrm{Phase}(\phi) \cdot H
\]

With \(| \psi_0 \rangle = |0\rangle\):

\[
|\psi_{\mathrm{out}}\rangle = H \,\mathrm{Phase}(\phi)\, H |0\rangle
\]

\[
P_0(\phi) = \cos^2(\phi/2), \quad P_1(\phi) = \sin^2(\phi/2)
\]

Removing BS₂ leaves which-path information and destroys full interference (educational toggle).

## 3. Bell state

\[
|\Phi^+\rangle = \frac{1}{\sqrt{2}}(|00\rangle + |11\rangle)
\]

Preparation: \((H \otimes I)\,\mathrm{CNOT}\) on \(|00\rangle\).

## 4. CHSH inequality

Observables \(A(\theta) = \cos\theta\, Z + \sin\theta\, X\).

\[
S = E(a,b) - E(a,b') + E(a',b) + E(a',b')
\]

On \(|\Phi^+\rangle\) with optimal angles \(a=0, a'=\pi/2, b=\pi/4, b'=\pi/4\):

\[
S_{\mathrm{quantum}} = 2\sqrt{2}
\]

Classical local hidden variables: \(|S| \leq 2\).

## 5. Measurement (projective)

For outcome \(i\):

\[
P(i) = |\langle i | \psi \rangle|^2
\]

Post-measurement pure state (Lüders rule):

\[
|\psi'\rangle = \frac{|i\rangle\langle i | \psi \rangle}{\||i\rangle\langle i | \psi \rangle\|} = |i\rangle
\]

## References

- Nielsen & Chuang, *Quantum Computation and Quantum Information*
- Griffiths & Schroeter, *Introduction to Quantum Mechanics*
- Clauser, Horne, Shimony, Holt (1969) — CHSH inequality
- Project conventions: `docs/PHYSICS_SPEC.md`
