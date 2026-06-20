import { C, abs2 } from "./complex";
import { formatComplex } from "./bloch";

export type Direction = "→" | "←" | "↑" | "↓";
export type Polarization = "H" | "V" | "D" | "A";
export type KetViewMode = "polar" | "polartau" | "cartesian" | "color";

export interface PhotonDescriptor {
  xy: number;
  direction: Direction;
  polarization: Polarization;
  /** Particle color index for entangled pairs (0 = Alice, 1 = Bob) */
  particle?: 0 | 1;
}

export interface PhotonKetTerm {
  amplitude: C;
  photons: PhotonDescriptor[];
}

/** Map grid pixel x-coordinate to Flytrap-style cell index */
export function pixelToGrid(x: number): number {
  return Math.round(x / 20);
}

const POL_FROM_BIT: Polarization[] = ["H", "V"];

/** MZI path qubit: |0⟩ upper arm (→), |1⟩ lower arm (↓) at given grid cell */
export function mziPathToPhotonTerms(
  amplitudes: C[],
  gridX: number,
  polarization: Polarization = "H"
): PhotonKetTerm[] {
  const xy = pixelToGrid(gridX);
  const configs: { idx: number; direction: Direction }[] = [
    { idx: 0, direction: "→" },
    { idx: 1, direction: "↓" },
  ];
  return configs
    .filter(({ idx }) => abs2(amplitudes[idx]) > 1e-12)
    .map(({ idx, direction }) => ({
      amplitude: amplitudes[idx],
      photons: [{ xy, direction, polarization }],
    }));
}

/** Two-qubit state as polarization-entangled photons at spatially separated modes */
export function entangledToPhotonTerms(
  amplitudes: C[],
  aliceGrid = 5,
  bobGrid = 13
): PhotonKetTerm[] {
  const basis: { idx: number; alicePol: Polarization; bobPol: Polarization }[] = [
    { idx: 0, alicePol: "H", bobPol: "H" },
    { idx: 1, alicePol: "H", bobPol: "V" },
    { idx: 2, alicePol: "V", bobPol: "H" },
    { idx: 3, alicePol: "V", bobPol: "V" },
  ];
  return basis
    .filter(({ idx }) => abs2(amplitudes[idx]) > 1e-12)
    .map(({ idx, alicePol, bobPol }) => ({
      amplitude: amplitudes[idx],
      photons: [
        { xy: aliceGrid, direction: "→", polarization: alicePol, particle: 0 },
        { xy: bobGrid, direction: "↑", polarization: bobPol, particle: 1 },
      ],
    }));
}

export function formatAmplitude(z: C, mode: KetViewMode, mathMode: boolean): string {
  const mag = Math.hypot(z.re, z.im);
  if (mag < 1e-6) return "";
  const phase = Math.atan2(z.im, z.re);

  switch (mode) {
    case "cartesian":
      return mathMode ? formatComplex(z, 3) : `${z.re.toFixed(3)}${z.im >= 0 ? "+" : ""}${z.im.toFixed(3)}i`;
    case "polartau": {
      const tau = phase / (2 * Math.PI);
      return mathMode
        ? `${mag.toFixed(3)} e^{i${phase.toFixed(2)}}`
        : `${mag.toFixed(3)} ${tau.toFixed(2)}λ`;
    }
    case "color":
      return mag.toFixed(3);
    case "polar":
    default:
      return mathMode
        ? formatComplex(z, 3)
        : Math.abs(phase) > 0.01
          ? `${mag.toFixed(3)} e^{i${phase.toFixed(2)}}`
          : mag.toFixed(3);
  }
}

export function amplitudeHue(z: C): number {
  const phase = Math.atan2(z.im, z.re);
  return ((phase + Math.PI) / (2 * Math.PI)) * 360;
}

/** Purity of reduced single-qubit state; 1 = separable, <1 = entangled */
export function reducedPurity(state: C[], qubit: 0 | 1): number {
  const probs =
    qubit === 0
      ? [abs2(state[0]) + abs2(state[1]), abs2(state[2]) + abs2(state[3])]
      : [abs2(state[0]) + abs2(state[2]), abs2(state[1]) + abs2(state[3])];
  return probs[0] ** 2 + probs[1] ** 2;
}

export function isEntangled(state: C[]): boolean {
  return state.length === 4 && reducedPurity(state, 0) < 1 - 1e-6;
}

/** Marginal polarization distribution for one party */
export function marginalPolarization(state: C[], qubit: 0 | 1): [number, number] {
  if (qubit === 0) {
    return [abs2(state[0]) + abs2(state[1]), abs2(state[2]) + abs2(state[3])];
  }
  return [abs2(state[0]) + abs2(state[2]), abs2(state[1]) + abs2(state[3])];
}

export function polBitToLabel(bit: 0 | 1): Polarization {
  return POL_FROM_BIT[bit];
}
