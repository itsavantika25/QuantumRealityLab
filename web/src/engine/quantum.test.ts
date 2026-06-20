import { describe, expect, it } from "vitest";
import { blochToState, stateToBloch } from "./bloch";
import { runChshMonteCarlo } from "./chshMonteCarlo";
import { measureComputational } from "./measurement";
import { runMziBatch, mziFringeCurve } from "./mziBatch";
import { CHSH_OPTIMAL_ANGLES, chshValue, mziProbabilities, runTestVectors } from "./quantum";

describe("quantum engine", () => {
  it("passes all test vectors T1–T6", () => {
    for (const r of runTestVectors()) {
      expect(r.ok, `${r.id}: ${JSON.stringify(r.detail)}`).toBe(true);
    }
  });

  it("MZI analytic fringe P₀ = cos²(φ/2)", () => {
    for (const phi of [0, Math.PI / 4, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      const [p0, p1] = mziProbabilities(phi);
      expect(p0).toBeCloseTo(Math.cos(phi / 2) ** 2, 8);
      expect(p1).toBeCloseTo(Math.sin(phi / 2) ** 2, 8);
      expect(p0 + p1).toBeCloseTo(1, 8);
    }
  });

  it("MZI fringe curve matches theory at every sample", () => {
    for (const pt of mziFringeCurve(100)) {
      expect(pt.p0).toBeCloseTo(Math.cos(pt.phi / 2) ** 2, 8);
    }
  });

  it("MZI batch converges to Born probabilities", () => {
    const phi = Math.PI / 2;
    const [p0] = mziProbabilities(phi);
    const rng = () => 0.49;
    const batch = runMziBatch(1000, phi, rng);
    expect(batch.d0).toBe(1000);
    expect(batch.p0Expected).toBeCloseTo(0.5, 8);

    let d0 = 0;
    const fair = runMziBatch(10000, phi);
    d0 = fair.d0;
    expect(d0 / 10000).toBeCloseTo(p0, 1);
  });

  it("CHSH quantum bound (analytic)", () => {
    expect(chshValue()).toBeCloseTo(2 * Math.SQRT2, 5);
  });

  it("CHSH Monte Carlo converges near 2√2", () => {
    const [a, ap, b, bp] = CHSH_OPTIMAL_ANGLES;
    const result = runChshMonteCarlo(2500, a, ap, b, bp);
    expect(result.s).toBeCloseTo(2 * Math.SQRT2, 0);
    expect(Math.abs(result.s)).toBeGreaterThan(2);
  });

  it("Bloch vector lies on unit sphere", () => {
    const state = blochToState(Math.PI / 3, Math.PI / 5);
    const { x, y, z } = stateToBloch(state);
    expect(x * x + y * y + z * z).toBeCloseTo(1, 8);
  });

  it("computational measurement respects Born rule", () => {
    const state = blochToState(Math.PI / 2, 0);
    let zeros = 0;
    for (let i = 0; i < 1000; i++) {
      if (measureComputational(state, () => 0.3).outcome === 0) zeros++;
    }
    expect(zeros).toBe(1000);
  });
});
