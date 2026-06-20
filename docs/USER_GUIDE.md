# Experiment user guide — Quantum Reality Lab

## Getting started

```bash
cd web
npm install
npm run dev
```

Open http://localhost:5173 in Chrome, Edge, Firefox, or Safari.

## Laboratory layout

- **Left panel** — Select experiments, learning mode, accessibility options
- **Center** — 3D holographic lab table with experiment visualization
- **Right panel** — Mathematical transparency (equations, amplitudes, probabilities)
- **Header** — Toggle math panel and lab assistant

## Experiments

### 1. Quantum Superposition

Rotate the qubit on the Bloch sphere using θ, φ sliders or Rx/Ry/Rz buttons. Watch amplitudes and Born probabilities update in sync.

**Learning goal:** A qubit is a continuous superposition until measured.

### 2. Wave Function Collapse

Send a prepared superposition into the detector. Observe the probability cloud before measurement and the definite \|0⟩ or \|1⟩ state after.

**Learning goal:** Measurement samples outcomes via the Born rule; animation shows state update, not physical explosion.

### 3. Mach–Zehnder Interferometer (priority module)

Adjust phase φ between 0 and 2π. Insert or remove the second beam splitter to see interference vs which-path information.

**Learning goal:** Interference comes from amplitudes, not classical paths.

### 4. Quantum Entanglement

Study \|Φ⁺⟩ = (|00⟩ + |11⟩)/√2. Measure Alice and observe correlated Bob outcomes without any connecting signal.

**Learning goal:** Entanglement is joint-state correlation, not hidden communication.

### 5. Bell Inequality Violation

Set detector angles and run Monte Carlo trials. Compare live S with classical bound 2 and quantum maximum 2√2.

**Learning goal:** Quantum correlations exceed any local hidden-variable theory.

## Learning modes

| Mode | Audience |
|------|----------|
| Beginner | Intuitive explanations |
| Advanced | Full amplitudes and equations |
| Research | Hilbert space / tensor notation |

## Accessibility

- Keyboard-focusable controls
- Screen reader labels on charts and panels
- Colorblind-safe chart palette
- Adjustable text size and reduced motion

## For educators

1. Start with **Advanced** or **Research** mode for one lesson on notation
2. Use the math panel to verify every displayed number
3. Discuss visual limitations listed in `docs/PEDAGOGY.md`

## Validation

Run `npm test` in `web/` and `pytest` in `python/` before classroom deployment.
