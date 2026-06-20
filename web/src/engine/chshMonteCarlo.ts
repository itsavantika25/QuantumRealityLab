import { C, abs2 } from "./complex";
import { expectation, twoQubitObservable } from "./matrix";
import { bellState } from "./quantum";

export interface ChshTrial {
  setting: "ab" | "abp" | "apb" | "apbp";
  outcome: 1 | -1;
}

export interface ChshMonteCarloResult {
  trials: ChshTrial[];
  counts: { ab: number; abp: number; apb: number; apbp: number };
  correlations: { eAb: number; eAbp: number; eApb: number; eApbp: number };
  s: number;
  classicalBound: number;
  quantumMax: number;
}

/** Sample ±1 eigenvalue of joint observable A(θ_a) ⊗ B(θ_b) via Born rule on (1 ± ⟨O⟩)/2. */
export function sampleJointPauli(
  state: C[],
  thetaA: number,
  thetaB: number,
  rng: () => number = Math.random
): 1 | -1 {
  const exp = expectation(state, twoQubitObservable(thetaA, thetaB));
  const pPlus = Math.max(0, Math.min(1, (1 + exp) / 2));
  return rng() < pPlus ? 1 : -1;
}

function correlation(trials: ChshTrial[], setting: ChshTrial["setting"]): number {
  const subset = trials.filter((t) => t.setting === setting);
  if (!subset.length) return 0;
  return subset.reduce((s, t) => s + t.outcome, 0) / subset.length;
}

export function runChshMonteCarlo(
  nTrialsPerSetting: number,
  a: number,
  ap: number,
  b: number,
  bp: number,
  rng: () => number = Math.random
): ChshMonteCarloResult {
  const psi = bellState();
  const settings: Array<{ key: ChshTrial["setting"]; aAngle: number; bAngle: number }> = [
    { key: "ab", aAngle: a, bAngle: b },
    { key: "abp", aAngle: a, bAngle: bp },
    { key: "apb", aAngle: ap, bAngle: b },
    { key: "apbp", aAngle: ap, bAngle: bp },
  ];
  const trials: ChshTrial[] = [];
  const counts = { ab: 0, abp: 0, apb: 0, apbp: 0 };

  for (const { key, aAngle, bAngle } of settings) {
    for (let i = 0; i < nTrialsPerSetting; i++) {
      const outcome = sampleJointPauli(psi, aAngle, bAngle, rng);
      trials.push({ setting: key, outcome });
      counts[key]++;
    }
  }

  const eAb = correlation(trials, "ab");
  const eAbp = correlation(trials, "abp");
  const eApb = correlation(trials, "apb");
  const eApbp = correlation(trials, "apbp");
  const s = eAb - eAbp + eApb + eApbp;

  return {
    trials,
    counts,
    correlations: { eAb, eAbp, eApb, eApbp },
    s,
    classicalBound: 2,
    quantumMax: 2 * Math.SQRT2,
  };
}
