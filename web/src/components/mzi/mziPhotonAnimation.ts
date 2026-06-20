/** Staged Mach–Zehnder photon animation (superposition on both arms after BS₁). */

import {
  D0_OUTPUT,
  D1_OUTPUT,
  LOWER_ARM,
  MZI_LAYOUT,
  UPPER_ARM,
  pointOnPolyline,
  type Point,
} from "./mziGridGeometry";

export type PhotonColorKey = "primary" | "pathUpper" | "pathLower" | "d0" | "d1";

export interface MziPhotonMarker {
  x: number;
  y: number;
  opacity: number;
  colorKey: PhotonColorKey;
  scale?: number;
}

const SOURCE_LEG: Point[] = [MZI_LAYOUT.source, MZI_LAYOUT.bs1];
/** Paths after BS₁ — photon exists on both simultaneously */
const UPPER_LEG: Point[] = UPPER_ARM.slice(1);
const LOWER_LEG: Point[] = LOWER_ARM;

const ARM_AMP = 1 / Math.SQRT2;

/** Timeline weights: source → split arms → merge at BS₂ → detector outputs */
const T_SOURCE = 0.1;
const T_ARMS = 0.58;
const T_MERGE = 0.12;

/**
 * Map progress ∈ [0, 1] to one or more photon markers.
 * After BS₁ the photon travels both arms in parallel (superposition).
 */
export function mziPhotonMarkers(
  progress: number,
  secondBS: boolean,
  p0: number,
  p1: number
): MziPhotonMarker[] {
  const t = Math.max(0, Math.min(1, progress));

  if (t < T_SOURCE) {
    const [x, y] = pointOnPolyline(SOURCE_LEG, t / T_SOURCE);
    return [{ x, y, opacity: 1, colorKey: "primary" }];
  }

  const armT = (t - T_SOURCE) / T_ARMS;

  if (armT < 1) {
    const upper = pointOnPolyline(UPPER_LEG, armT);
    const lower = pointOnPolyline(LOWER_LEG, armT);
    return [
      { x: upper[0], y: upper[1], opacity: ARM_AMP, colorKey: "pathUpper", scale: 0.9 },
      { x: lower[0], y: lower[1], opacity: ARM_AMP, colorKey: "pathLower", scale: 0.9 },
    ];
  }

  if (!secondBS) {
    const upper = pointOnPolyline(UPPER_LEG, 1);
    const lower = pointOnPolyline(LOWER_LEG, 1);
    return [
      { x: upper[0], y: upper[1], opacity: ARM_AMP, colorKey: "pathUpper", scale: 0.9 },
      { x: lower[0], y: lower[1], opacity: ARM_AMP, colorKey: "pathLower", scale: 0.9 },
    ];
  }

  const mergeEnd = T_SOURCE + T_ARMS + T_MERGE;
  if (t < mergeEnd) {
    const mergeT = (t - T_SOURCE - T_ARMS) / T_MERGE;
    const bs2 = MZI_LAYOUT.bs2;
    const upperEnd = pointOnPolyline(UPPER_LEG, 1);
    const lowerEnd = pointOnPolyline(LOWER_LEG, 1);
    const fade = 1 - mergeT * 0.35;
    return [
      {
        x: upperEnd[0] + (bs2[0] - upperEnd[0]) * mergeT,
        y: upperEnd[1] + (bs2[1] - upperEnd[1]) * mergeT,
        opacity: ARM_AMP * fade,
        colorKey: "pathUpper",
        scale: 0.85,
      },
      {
        x: lowerEnd[0] + (bs2[0] - lowerEnd[0]) * mergeT,
        y: lowerEnd[1] + (bs2[1] - lowerEnd[1]) * mergeT,
        opacity: ARM_AMP * fade,
        colorKey: "pathLower",
        scale: 0.85,
      },
    ];
  }

  const outT = (t - mergeEnd) / (1 - mergeEnd);
  const d0 = pointOnPolyline(D0_OUTPUT, outT);
  const d1 = pointOnPolyline(D1_OUTPUT, outT);
  const a0 = Math.sqrt(Math.max(0, p0));
  const a1 = Math.sqrt(Math.max(0, p1));

  return [
    { x: d0[0], y: d0[1], opacity: a0, colorKey: "d0", scale: 0.85 + 0.15 * p0 },
    { x: d1[0], y: d1[1], opacity: a1, colorKey: "d1", scale: 0.85 + 0.15 * p1 },
  ];
}
