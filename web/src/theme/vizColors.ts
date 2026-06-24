/**
 * Single source of truth for chart, 3D, and legend colors.
 *
 * RULE: Within each experiment's legend, every item MUST map to a
 *       visually distinct color. No two legend entries share a hue.
 *
 * The "Clinical High-End Research" palette:
 *   Primary  #FDE047  (yellow)
 *   Secondary #0D9488  (teal)
 *   Tertiary #94A3B8  (slate)
 *   Neutral  #0F172A  (dark navy)
 */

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

/**
 * NORMAL palette — every key that appears together in one experiment
 * has a unique, visually distinct color:
 *
 *   MZI:      source(teal) / pathUpper(sky) / pathLower(rose) / d0(green) / d1(orange)
 *   DoubleSlit: primary(yellow) / source(teal)
 *   Bell:       classical(slate) / sample(yellow) / quantumMax(violet)
 *   Entangle:   alice(sky) / bob(rose)
 *   Collapse:   stateVector(yellow) / outcome(green)
 */
const NORMAL: Record<VizColorKey, string> = {
  primary: "#FDE047",    // photon in flight — yellow
  source: "#0D9488",     // photon source — teal
  pathUpper: "#38BDF8",  // upper arm — sky blue
  pathLower: "#FB7185",  // lower arm — rose pink
  detector: "#4ADE80",   // generic detector — green
  d0: "#4ADE80",         // D₀ detector — green
  d1: "#F97316",         // D₁ detector — orange  (distinct from d0 green)
  stateVector: "#FDE047",// Bloch vector — yellow
  outcome: "#4ADE80",    // measurement outcome — green
  alice: "#38BDF8",      // Alice qubit — sky blue
  bob: "#FB7185",        // Bob qubit — rose
  classical: "#94A3B8",  // classical bound — slate
  quantumMax: "#A78BFA", // quantum max — violet
  sample: "#FDE047",     // sampled S — yellow
};

/**
 * Colorblind-safe palette.
 * Based on Okabe–Ito (deuteranopia/protanopia safe), adjusted to
 * look harmonious against the dark navy background.
 *
 * Key difference from NORMAL: avoids red-green confusion, uses
 * blue-orange-pink separation instead.
 */
const COLORBLIND: Record<VizColorKey, string> = {
  primary: "#FFD166",    // photon — warm gold (distinct from BG)
  source: "#118AB2",     // source — cerulean blue
  pathUpper: "#73D2DE",  // upper arm — light cyan
  pathLower: "#EF476F",  // lower arm — red-pink (distinguishable from cyan)
  detector: "#06D6A0",   // detector — mint green
  d0: "#06D6A0",         // D₀ — mint green
  d1: "#FFD166",         // D₁ — warm gold  (orange for CB, distinct from green)
  stateVector: "#FFD166",
  outcome: "#06D6A0",
  alice: "#73D2DE",      // Alice — cyan
  bob: "#EF476F",        // Bob — red-pink
  classical: "#A0A0A0",  // classical — neutral gray
  quantumMax: "#118AB2", // quantum max — cerulean
  sample: "#FFD166",     // sample — warm gold
};

export function vizColor(key: VizColorKey, colorblind = false): string {
  return colorblind ? COLORBLIND[key] : NORMAL[key];
}

export function probBarPalette(colorblind: boolean): string[] {
  return colorblind
    ? ["#73D2DE", "#FFD166", "#06D6A0", "#EF476F"]
    : ["#FDE047", "#38BDF8", "#0D9488", "#FB7185"];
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
  doubleslit: {
    title: "This experiment",
    items: [
      { colorKey: "primary", label: "Photon in flight" },
      { colorKey: "source", label: "Photon source" },
    ],
    controls: ["Select 1–6 slits with the buttons", "Adjust slit width, spacing, and wavelength", "Toggle theory curve overlay"],
  },
};
