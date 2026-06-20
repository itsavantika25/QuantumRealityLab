import { C, abs2, dot } from "./complex";
import {
  CNOT,
  H,
  Matrix,
  expectation,
  kron,
  matVec,
  normalize,
  pauli,
  phaseGate,
  singleOnTwo,
  twoQubitObservable,
} from "./matrix";

export const CHSH_OPTIMAL_ANGLES = [0, Math.PI / 2, Math.PI / 4, (3 * Math.PI) / 4] as const;
const SQRT2 = Math.SQRT2;

export class QuantumEngine {
  state: C[];
  readonly nQubits: number;

  constructor(nQubits: 1 | 2 = 1) {
    this.nQubits = nQubits;
    const dim = 2 ** nQubits;
    this.state = Array.from({ length: dim }, (_, i) =>
      i === 0 ? { re: 1, im: 0 } : { re: 0, im: 0 }
    );
  }

  reset(nQubits?: 1 | 2): void {
    const n: 1 | 2 = nQubits ?? (this.nQubits as 1 | 2);
    Object.assign(this, new QuantumEngine(n));
  }

  setState(amplitudes: C[]): void {
    if (amplitudes.length !== this.state.length) throw new Error("length mismatch");
    this.state = normalize([...amplitudes]);
  }

  apply(unitary: Matrix): void {
    this.state = normalize(matVec(unitary, this.state));
  }

  applySingle(qubit: 0 | 1, gate: Matrix): void {
    this.apply(singleOnTwo(qubit, gate));
  }

  probabilities(): number[] {
    return this.state.map((a) => abs2(a));
  }

  measure(rng = Math.random): number {
    const probs = this.probabilities();
    let r = rng();
    for (let i = 0; i < probs.length; i++) {
      r -= probs[i];
      if (r <= 0) return i;
    }
    return probs.length - 1;
  }

  expect(obs: Matrix): number {
    return expectation(this.state, obs);
  }
}

export function mziProbabilities(phi: number): [number, number] {
  const u = matVec(H, matVec(phaseGate(phi), matVec(H, [{ re: 1, im: 0 }, { re: 0, im: 0 }])));
  const p0 = abs2(u[0]);
  const p1 = abs2(u[1]);
  return [p0, p1];
}

export function bellState(): C[] {
  const eng = new QuantumEngine(2);
  eng.applySingle(0, H);
  eng.apply(CNOT);
  return eng.state;
}

export function chshExpectation(
  state: C[],
  a: number,
  ap: number,
  b: number,
  bp: number
): { eAb: number; eAbp: number; eApb: number; eApbp: number; s: number } {
  const eAb = expectation(state, twoQubitObservable(a, b));
  const eAbp = expectation(state, twoQubitObservable(a, bp));
  const eApb = expectation(state, twoQubitObservable(ap, b));
  const eApbp = expectation(state, twoQubitObservable(ap, bp));
  const s = eAb - eAbp + eApb + eApbp;
  return { eAb, eAbp, eApb, eApbp, s };
}

export function chshValue(
  a = CHSH_OPTIMAL_ANGLES[0],
  ap = CHSH_OPTIMAL_ANGLES[1],
  b = CHSH_OPTIMAL_ANGLES[2],
  bp = CHSH_OPTIMAL_ANGLES[3]
): number {
  return chshExpectation(bellState(), a, ap, b, bp).s;
}

export interface TestResult {
  id: string;
  ok: boolean;
  detail: unknown;
}

export function runTestVectors(): TestResult[] {
  const results: TestResult[] = [];
  const eng = new QuantumEngine(1);
  eng.apply(H);
  const p = eng.probabilities();
  results.push({
    id: "T1",
    ok: Math.abs(p[0] - 0.5) < 1e-8 && Math.abs(p[1] - 0.5) < 1e-8,
    detail: p,
  });

  for (const [id, phi, e0, e1] of [
    ["T2", 0, 1, 0],
    ["T3", Math.PI, 0, 1],
    ["T4", Math.PI / 2, 0.5, 0.5],
  ] as const) {
    const [p0, p1] = mziProbabilities(phi);
    results.push({
      id,
      ok: Math.abs(p0 - e0) < 1e-8 && Math.abs(p1 - e1) < 1e-8,
      detail: [p0, p1],
    });
  }

  const psi = bellState();
  const amps = psi.map((z) => Math.hypot(z.re, z.im));
  const bellOk =
    Math.abs(amps[0] - 1 / SQRT2) < 1e-8 &&
    Math.abs(amps[3] - 1 / SQRT2) < 1e-8 &&
    amps[1] < 1e-8 &&
    amps[2] < 1e-8;
  results.push({ id: "T5", ok: bellOk, detail: psi });

  const s = chshValue();
  results.push({
    id: "T6",
    ok: Math.abs(s - 2 * SQRT2) < 1e-5,
    detail: s,
  });

  return results;
}
