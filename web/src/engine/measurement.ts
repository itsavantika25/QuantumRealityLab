import { C, abs2 } from "./complex";
import { H, I2, kron, matVec, normalize, phaseGate, expectation, pauli } from "./matrix";

export interface MeasurementResult {
  outcome: number;
  probability: number;
  preState: C[];
  postState: C[];
}

/** Projective measurement in computational basis (Born rule). Post-state is normalized |outcome⟩. */
export function measureComputational(
  state: C[],
  rng: () => number = Math.random
): MeasurementResult {
  const probs = state.map((a) => abs2(a));
  let r = rng();
  let outcome = probs.length - 1;
  for (let i = 0; i < probs.length; i++) {
    r -= probs[i];
    if (r <= 0) {
      outcome = i;
      break;
    }
  }
  const post = state.map((_, i) =>
    i === outcome ? { re: 1, im: 0 } : { re: 0, im: 0 }
  );
  return {
    outcome,
    probability: probs[outcome],
    preState: [...state],
    postState: normalize(post),
  };
}

export interface MziStage {
  label: string;
  amplitudes: C[];
  matrix: string;
}

export function mziStages(phi: number): MziStage[] {
  const s0: C[] = [{ re: 1, im: 0 }, { re: 0, im: 0 }];
  const afterH1 = matVec(H, s0);
  const afterPhase = matVec(phaseGate(phi), afterH1);
  const afterH2 = matVec(H, afterPhase);
  return [
    { label: "Source |0⟩", amplitudes: s0, matrix: "|0⟩" },
    { label: "After BS₁ (H)", amplitudes: afterH1, matrix: "H" },
    { label: `Phase φ on |1⟩`, amplitudes: afterPhase, matrix: `Phase(φ)` },
    { label: "After BS₂ (H)", amplitudes: afterH2, matrix: "H" },
  ];
}

export function mziPathAmplitudes(phi: number): { upper: C; lower: C } {
  const stages = mziStages(phi);
  const final = stages[stages.length - 1].amplitudes;
  return { upper: final[0], lower: final[1] };
}

export function singleQubitExpectation(state: C[], qubit: 0 | 1, theta: number): number {
  const obs = qubit === 0 ? kron(pauli(theta), I2) : kron(I2, pauli(theta));
  return expectation(state, obs);
}

export function samplePauliBit(exp: number, rng: () => number): 1 | -1 {
  const pPlus = (1 + exp) / 2;
  return rng() < pPlus ? 1 : -1;
}

/** Projective measurement on one qubit of a two-qubit state (partial collapse). */
export function measureQubit(
  state: C[],
  qubit: 0 | 1,
  rng: () => number = Math.random
): MeasurementResult {
  if (state.length !== 4) throw new Error("measureQubit requires a 2-qubit state");

  const probs: [number, number] =
    qubit === 0
      ? [abs2(state[0]) + abs2(state[1]), abs2(state[2]) + abs2(state[3])]
      : [abs2(state[0]) + abs2(state[2]), abs2(state[1]) + abs2(state[3])];

  let r = rng();
  let outcome: 0 | 1 = 1;
  for (let i = 0; i < 2; i++) {
    r -= probs[i];
    if (r <= 0) {
      outcome = i as 0 | 1;
      break;
    }
  }

  const post = state.map((amp, idx) => {
    const bit = qubit === 0 ? (idx >> 1) : (idx & 1);
    return bit === outcome ? amp : { re: 0, im: 0 };
  });

  return {
    outcome,
    probability: probs[outcome],
    preState: [...state],
    postState: normalize(post),
  };
}
