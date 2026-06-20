# Quantum Reality Lab — Architecture

## Overview

Quantum Reality Lab is a browser-based interactive quantum mechanics platform built as a React single-page application with a custom TypeScript quantum simulation engine validated against a Python reference implementation.

## Stack

| Layer | Technology |
|-------|------------|
| UI | React 18, TypeScript, TailwindCSS |
| 3D | Three.js, React Three Fiber, @react-three/drei |
| Animation | CSS transitions, R3F scene updates |
| Charts | D3.js |
| Math display | Custom complex linear algebra |
| State | Zustand |

## Directory structure

```
web/src/
  engine/           — Quantum simulation core (complex numbers, matrices, gates)
  store/            — Zustand stores (lab UI, math panel)
  components/
    mzi/            — Mach–Zehnder grid/3D bench
    experiments/    — Five experiment modules
    viz/            — Bloch sphere, photon kets, probability bars
    ui/             — Learning layer, sliders, guides
    assistant/      — Educational lab assistant
    layout/         — App shell, header
  data/             — Verified educational content
python/engine/      — Reference validation engine (NumPy)
docs/               — Physics spec, validation, derivations, user guide
```

## Data flow

1. User selects an experiment via `labStore`.
2. Experiment component computes quantum state using `engine/`.
3. Results sync to `mathPanelStore` for the transparency panel.
4. Visualizations (Bloch sphere, D3 bars, R3F optical bench) render from the same state vectors.

## Performance

- Lazy-loaded experiment modules
- Canvas DPR capped at 2
- Reduced-motion and accessibility toggles
- Target 60 FPS on desktop GPUs

## Validation pipeline

```bash
cd python && pytest && python scripts/validate.py
cd web && npm test && npm run build
```

Shared test vectors T1–T6 in `docs/PHYSICS_SPEC.md` must pass in both engines.
