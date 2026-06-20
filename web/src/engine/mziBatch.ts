import { mziProbabilities } from "./quantum";

export interface MziBatchResult {
  phi: number;
  total: number;
  d0: number;
  d1: number;
  p0Expected: number;
  p1Expected: number;
}

/** Monte Carlo photon detection at fixed φ using Born rule P₀ = cos²(φ/2). */
export function runMziBatch(
  n: number,
  phi: number,
  rng: () => number = Math.random
): MziBatchResult {
  const [p0Expected, p1Expected] = mziProbabilities(phi);
  let d0 = 0;
  for (let i = 0; i < n; i++) {
    if (rng() < p0Expected) d0++;
  }
  return {
    phi,
    total: n,
    d0,
    d1: n - d0,
    p0Expected,
    p1Expected,
  };
}

export interface FringePoint {
  phi: number;
  p0: number;
  p1: number;
}

/** Analytic interference curves for charting (200 points, 0 to 2π). */
export function mziFringeCurve(steps = 200): FringePoint[] {
  const points: FringePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const phi = (i / steps) * 2 * Math.PI;
    const [p0, p1] = mziProbabilities(phi);
    points.push({ phi, p0, p1 });
  }
  return points;
}
