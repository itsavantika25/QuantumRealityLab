import { describe, expect, it } from "vitest";
import { bellState } from "./quantum";
import { measureQubit } from "./measurement";
import {
  entangledToPhotonTerms,
  isEntangled,
  mziPathToPhotonTerms,
  reducedPurity,
  marginalPolarization,
} from "./photonState";
import { abs2 } from "./complex";

describe("photonState", () => {
  it("maps MZI path qubit to photon kets with direction and polarization", () => {
    const terms = mziPathToPhotonTerms(
      [{ re: 1 / Math.SQRT2, im: 0 }, { re: 1 / Math.SQRT2, im: 0 }],
      280
    );
    expect(terms).toHaveLength(2);
    expect(terms[0].photons[0].direction).toBe("→");
    expect(terms[1].photons[0].direction).toBe("↓");
    expect(terms[0].photons[0].polarization).toBe("H");
  });

  it("maps Bell state to polarization-entangled photon kets", () => {
    const terms = entangledToPhotonTerms(bellState());
    expect(terms).toHaveLength(2);
    expect(terms[0].photons).toHaveLength(2);
    expect(terms[0].photons[0].polarization).toBe("H");
    expect(terms[0].photons[1].polarization).toBe("H");
    expect(terms[1].photons[0].polarization).toBe("V");
    expect(terms[1].photons[1].polarization).toBe("V");
  });

  it("detects entanglement via reduced purity", () => {
    const bell = bellState();
    expect(isEntangled(bell)).toBe(true);
    expect(reducedPurity(bell, 0)).toBeCloseTo(0.5, 6);
    expect(marginalPolarization(bell, 0)[0]).toBeCloseTo(0.5, 6);
    expect(marginalPolarization(bell, 0)[1]).toBeCloseTo(0.5, 6);
  });
});

describe("measureQubit", () => {
  it("partially collapses Bell state on Alice measurement", () => {
    const bell = bellState();
    const r = measureQubit(bell, 0, () => 0.1);
    expect(r.outcome).toBe(0);
    expect(abs2(r.postState[0])).toBeCloseTo(1, 6);
    expect(abs2(r.postState[1])).toBeLessThan(1e-10);
    expect(abs2(r.postState[2])).toBeLessThan(1e-10);
    expect(abs2(r.postState[3])).toBeLessThan(1e-10);
  });

  it("collapses to |11⟩ when sampling high on qubit 0", () => {
    const bell = bellState();
    const r = measureQubit(bell, 0, () => 0.99);
    expect(r.outcome).toBe(1);
    expect(abs2(r.postState[3])).toBeCloseTo(1, 6);
  });
});
