/** Pixel coordinates for 2D Mach–Zehnder grid (viewBox 0 0 720 400). */

export type Point = [number, number];
export type Point3 = [number, number, number];

/** Optical element anchors (2D grid pixels) */
export const MZI_LAYOUT = {
  source: [60, 200] as Point,
  bs1: [140, 200] as Point,
  mirrorUpper: [140, 70] as Point,
  mirrorLower: [140, 330] as Point,
  phaseShifter: [380, 330] as Point,
  bs2: [380, 200] as Point,
  d0: [580, 200] as Point,
  d1: [580, 330] as Point,
};

export const UPPER_ARM: Point[] = [
  MZI_LAYOUT.source,
  MZI_LAYOUT.bs1,
  MZI_LAYOUT.mirrorUpper,
  [380, 70],
  MZI_LAYOUT.bs2,
];

export const LOWER_ARM: Point[] = [
  MZI_LAYOUT.bs1,
  MZI_LAYOUT.mirrorLower,
  MZI_LAYOUT.phaseShifter,
  MZI_LAYOUT.bs2,
];

export const D0_OUTPUT: Point[] = [MZI_LAYOUT.bs2, MZI_LAYOUT.d0];
export const D1_OUTPUT: Point[] = [MZI_LAYOUT.bs2, MZI_LAYOUT.d1];

const GRID_CENTER_X = 360;
const GRID_BEAM_Y = 200;
const GRID_SCALE = 95;

/** Map 2D grid pixels to 3D scene coordinates (y up, bench in xz plane). */
export function gridToScene3D([x, y]: Point, z = 0.08): Point3 {
  return [(x - GRID_CENTER_X) / GRID_SCALE, (GRID_BEAM_Y - y) / GRID_SCALE, z];
}

export function pointsToScene3D(pts: Point[], z = 0.08): Point3[] {
  return pts.map((p) => gridToScene3D(p, z));
}

export function pointOnPolyline(pts: Point[], t: number): Point {
  if (pts.length < 2) return pts[0] ?? [0, 0];
  const segLens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    const len = Math.hypot(dx, dy);
    segLens.push(len);
    total += len;
  }
  let dist = t * total;
  for (let i = 0; i < segLens.length; i++) {
    if (dist <= segLens[i]) {
      const frac = segLens[i] > 0 ? dist / segLens[i] : 0;
      return [
        pts[i][0] + frac * (pts[i + 1][0] - pts[i][0]),
        pts[i][1] + frac * (pts[i + 1][1] - pts[i][1]),
      ];
    }
    dist -= segLens[i];
  }
  return pts[pts.length - 1];
}

export function phiToLambda(phi: number): number {
  return phi / (2 * Math.PI);
}

export function lambdaToPhi(lambda: number): number {
  return lambda * 2 * Math.PI;
}
