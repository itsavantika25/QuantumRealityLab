import { C, abs2, conj, mul } from "./complex";
import { Matrix, matVec, normalize } from "./matrix";

export interface BlochVector {
  x: number;
  y: number;
  z: number;
}

/** Bloch coordinates from single-qubit state |ψ⟩ = α|0⟩ + β|1⟩ */
export function stateToBloch(state: C[]): BlochVector {
  const [a, b] = state;
  const ab = mul(conj(a), b);
  return {
    x: 2 * ab.re,
    y: 2 * ab.im,
    z: abs2(a) - abs2(b),
  };
}

/** Construct normalized state from Bloch angles (θ, φ) with |ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩ */
export function blochToState(theta: number, phi: number): C[] {
  const c = Math.cos(theta / 2);
  const s = Math.sin(theta / 2);
  return normalize([
    { re: c, im: 0 },
    { re: s * Math.cos(phi), im: s * Math.sin(phi) },
  ]);
}

export function rotationRx(angle: number): Matrix {
  const c = Math.cos(angle / 2);
  const s = Math.sin(angle / 2);
  return [
    [{ re: c, im: 0 }, { re: 0, im: -s }],
    [{ re: 0, im: -s }, { re: c, im: 0 }],
  ];
}

export function rotationRy(angle: number): Matrix {
  const c = Math.cos(angle / 2);
  const s = Math.sin(angle / 2);
  return [
    [{ re: c, im: 0 }, { re: -s, im: 0 }],
    [{ re: s, im: 0 }, { re: c, im: 0 }],
  ];
}

export function rotationRz(angle: number): Matrix {
  const { re: er, im: ei } = { re: Math.cos(angle / 2), im: Math.sin(angle / 2) };
  const { re: cr, im: ci } = { re: Math.cos(-angle / 2), im: Math.sin(-angle / 2) };
  return [
    [{ re: er, im: ei }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: cr, im: ci }],
  ];
}

export function applyGate(state: C[], gate: Matrix): C[] {
  return normalize(matVec(gate, state));
}

export function formatComplex(z: C, precision = 3): string {
  if (Math.abs(z.im) < 1e-10) return z.re.toFixed(precision);
  if (Math.abs(z.re) < 1e-10) return `${z.im.toFixed(precision)}i`;
  const sign = z.im >= 0 ? "+" : "−";
  return `${z.re.toFixed(precision)} ${sign} ${Math.abs(z.im).toFixed(precision)}i`;
}

export function ketNotation(labels: string[], amplitudes: C[], mathMode: boolean): string {
  const terms: string[] = [];
  for (let i = 0; i < labels.length; i++) {
    const amp = amplitudes[i];
    if (abs2(amp) < 1e-12) continue;
    const mag = Math.sqrt(abs2(amp));
    const phase = Math.atan2(amp.im, amp.re);
    if (mathMode) {
      terms.push(`${formatComplex(amp)} ${labels[i]}`);
    } else if (Math.abs(phase) > 0.01) {
      terms.push(`${mag.toFixed(3)} e^{i${phase.toFixed(2)}} ${labels[i]}`);
    } else {
      terms.push(`${mag.toFixed(3)} ${labels[i]}`);
    }
  }
  return terms.length ? terms.join(" + ") : "0";
}
