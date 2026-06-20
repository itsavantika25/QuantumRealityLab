/** Single source of truth for chart, 3D, and legend colors — every key is unique per mode. */

export type VizColorKey =
  | "primary"
  | "source"
  | "pathUpper"
  | "pathLower"
  | "detector"
  | "d0"
  | "d1"
  | "stateVector"
  | "outcome"
  | "alice"
  | "bob"
  | "classical"
  | "quantumMax"
  | "sample";

const NORMAL: Record<VizColorKey, string> = {
  primary: "#00F2FF", // photon
  source: "#8A2BE2",
  pathUpper: "#2D5BFF",
  pathLower: "#FF3131",
  detector: "#39FF14",
  d0: "#39FF14", // D₀ fringe / detector (green)
  d1: "#FFD700", // D₁ fringe / detector (gold — not same as red path)
  stateVector: "#67E8F9",
  outcome: "#39FF14",
  alice: "#00F2FF",
  bob: "#8A2BE2",
  classical: "#8b949e",
  quantumMax: "#A855F7",
  sample: "#00F2FF",
};

/** Okabe–Ito — each MZI legend swatch gets its own hue in CB mode */
const COLORBLIND: Record<VizColorKey, string> = {
  primary: "#56B4E9", // photon (sky blue)
  source: "#CC79A7", // pink
  pathUpper: "#0072B2", // blue
  pathLower: "#D55E00", // orange
  detector: "#009E73",
  d0: "#009E73", // green — D₀ data
  d1: "#E69F00", // amber — D₁ data (not orange path)
  stateVector: "#56B4E9",
  outcome: "#009E73",
  alice: "#0072B2",
  bob: "#CC79A7",
  classical: "#999999",
  quantumMax: "#009E73",
  sample: "#E69F00",
};

export function vizColor(key: VizColorKey, colorblind = false): string {
  return colorblind ? COLORBLIND[key] : NORMAL[key];
}

export function probBarPalette(colorblind: boolean): string[] {
  return colorblind
    ? ["#0072B2", "#E69F00", "#009E73", "#CC79A7"]
    : ["#00F2FF", "#2D5BFF", "#8A2BE2", "#FFD700"];
}

export interface LegendItem {
  colorKey: VizColorKey;
  label: string;
}

export const LEGEND_BY_EXPERIMENT: Record<
  string,
  { title: string; items: LegendItem[]; controls: string[] }
> = {
  superposition: {
    title: "This experiment",
    items: [{ colorKey: "stateVector", label: "State vector on Bloch sphere" }],
    controls: ["θ and φ sliders rotate |ψ⟩", "Rx / Ry / Rz apply gate rotations", "Shared with Collapse tab"],
  },
  collapse: {
    title: "This experiment",
    items: [
      { colorKey: "stateVector", label: "Probability cloud (before measure)" },
      { colorKey: "outcome", label: "Definite |0⟩ or |1⟩ (after measure)" },
    ],
    controls: ["Measure samples via Born rule", "Uses qubit prepared in Superposition"],
  },
  mzi: {
    title: "Optical bench legend",
    items: [
      { colorKey: "source", label: "Photon source (starts |0⟩)" },
      { colorKey: "pathUpper", label: "Upper path (optical arm)" },
      { colorKey: "pathLower", label: "Lower path (optical arm)" },
      { colorKey: "d0", label: "D₀ fringe & detector" },
      { colorKey: "d1", label: "D₁ fringe & detector" },
    ],
    controls: [
      "Phase in λ (click shifter or slider)",
      "Play / Step photon · Run 1024 shots",
      "Grid or 3D bench toggle",
    ],
  },
  entanglement: {
    title: "This experiment",
    items: [
      { colorKey: "alice", label: "Alice qubit" },
      { colorKey: "bob", label: "Bob qubit" },
    ],
    controls: ["Joint state (|HH⟩+|VV⟩)/√2 in polarization basis", "Measure Alice → Bob collapses to same H/V"],
  },
  bell: {
    title: "This experiment",
    items: [
      { colorKey: "classical", label: "Classical bound |S| ≤ 2" },
      { colorKey: "sample", label: "Your sampled S" },
      { colorKey: "quantumMax", label: "Quantum maximum 2√2" },
    ],
    controls: ["Set detector angles a, a′, b, b′", "Run trials → CHSH parameter S"],
  },
};
