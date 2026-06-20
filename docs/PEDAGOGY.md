# Visual simulation: merits and demerits

This document supports the Synapse 2026 research angle: *to what extent can visual simulations represent the probabilistic nature of quantum mechanics without overstating physical reality?*

## What the simulator shows accurately

| Feature | Mathematical basis |
|---------|-------------------|
| MZI fringe \(P_0 = \cos^2(\phi/2)\) | Unitary \(H \cdot \text{Phase}(\phi) \cdot H\) on \(\|0\rangle\) |
| Bell state amplitudes | \(H \otimes I\) then CNOT on \(\|00\rangle\) |
| CHSH \(S = 2\sqrt{2}\) | Expectations of \(A(\theta)\otimes B(\theta')\) on \(\|\Phi^+\rangle\) |
| Measurement statistics | Born rule from \(|\langle i|\psi\rangle|^2\) |

Batch runs in `python/scripts/validate.py` (≥10,000 CHSH trials) confirm \(S > 2\) with sample mean near \(2\sqrt{2}\).

## Visual simplifications (demerits — document in final paper)

1. **Classical beam paths**  
   Animated lines on the canvas suggest a photon “taking” an arm. Quantum mechanically, paths are not trajectories; only detection probabilities are physical.  
   *Mitigation:* Disclaimer in UI; ket/amplitude panel always visible.

2. **Low-dimensional picture**  
   Two paths map to one qubit. Real multi-mode optics lives in larger Hilbert spaces; tensors and entanglement structure are compressed.  
   *Mitigation:* Math mode shows complex amplitudes; paper cites dimensionality limits from preliminary submission.

3. **Instantaneous collapse animation**  
   Measurement is drawn as a discrete click → definite outcome. This can reinforce “hidden definite path before detection.”  
   *Mitigation:* Label as “update of knowledge / state vector,” not a cartoon particle stopping.

4. **CHSH chart as single number**  
   Students may think \(S\) is measured in one combined experiment rather than four correlation settings.  
   *Mitigation:* Term-by-term display \(E(a,b)\), … in Bell tab.

5. **Color = phase**  
   Hue encodes global phase of each ket component, which is not directly observable.  
   *Mitigation:* Math mode shows \(re + im\,i\) explicitly.

## Recommended classroom use

- Start with **Math mode** for one lesson, then enable visual mode.
- Ask students to predict \(P_0\) before moving \(\phi\), then compare to formula.
- After CHSH demo, ask: “Could a classical hidden-variable sheet give \(S > 2\)?”

## Reproducibility

```bash
cd python && pip install -r requirements.txt && pytest && python scripts/validate.py
cd web && npm install && npm test && npm run build
```

Figures: `data/mzi_fringe.png`, `data/chsh_histogram.png`.
