import { C, add, dot, mul, scale } from "./complex";

export type Matrix = C[][];

const I: C = { re: 1, im: 0 };
const Z0: C = { re: 0, im: 0 };

export function matMul(a: Matrix, b: Matrix): Matrix {
  const n = a.length;
  const m = b[0].length;
  const out: Matrix = Array.from({ length: n }, () =>
    Array.from({ length: m }, () => ({ ...Z0 }))
  );
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      let sum: C = { ...Z0 };
      for (let k = 0; k < a[0].length; k++) {
        sum = add(sum, mul(a[i][k], b[k][j]));
      }
      out[i][j] = sum;
    }
  }
  return out;
}

export function matVec(m: Matrix, v: C[]): C[] {
  return matMul(m, v.map((x) => [x])).map((row) => row[0]);
}

export function kron(a: Matrix, b: Matrix): Matrix {
  const out: Matrix = [];
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      const row: C[] = [];
      for (let k = 0; k < a[0].length; k++) {
        for (let l = 0; l < b[0].length; l++) {
          row.push(mul(a[i][k], b[j][l]));
        }
      }
      out.push(row);
    }
  }
  return out;
}

export function norm(v: C[]): number {
  return Math.sqrt(v.reduce((s, x) => s + x.re * x.re + x.im * x.im, 0));
}

export function normalize(v: C[]): C[] {
  const n = norm(v);
  if (n < 1e-14) throw new Error("zero vector");
  return v.map((x) => scale(1 / n, x));
}

export function expectation(v: C[], obs: Matrix): number {
  const ov = matVec(obs, v);
  return dot(v, ov).re;
}

const SQRT2 = Math.SQRT2;

export const H: Matrix = [
  [{ re: 1 / SQRT2, im: 0 }, { re: 1 / SQRT2, im: 0 }],
  [{ re: 1 / SQRT2, im: 0 }, { re: -1 / SQRT2, im: 0 }],
];

export const X: Matrix = [
  [{ re: 0, im: 0 }, { re: 1, im: 0 }],
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
];

export const Z: Matrix = [
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  [{ re: 0, im: 0 }, { re: -1, im: 0 }],
];

export const I2: Matrix = [
  [{ re: 1, im: 0 }, { re: 0, im: 0 }],
  [{ re: 0, im: 0 }, { re: 1, im: 0 }],
];

export const CNOT: Matrix = [
  [I, Z0, Z0, Z0],
  [Z0, I, Z0, Z0],
  [Z0, Z0, Z0, I],
  [Z0, Z0, I, Z0],
];

export function phaseGate(phi: number): Matrix {
  const { re, im } = { re: Math.cos(phi), im: Math.sin(phi) };
  return [
    [{ re: 1, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re, im }],
  ];
}

export function singleOnTwo(qubit: 0 | 1, u: Matrix): Matrix {
  return qubit === 0 ? kron(u, I2) : kron(I2, u);
}

/** Observable cos(θ)Z + sin(θ)X with eigenvalues ±1 */
export function pauli(theta: number): Matrix {
  const co = Math.cos(theta);
  const si = Math.sin(theta);
  return [
    [{ re: co, im: 0 }, { re: si, im: 0 }],
    [{ re: si, im: 0 }, { re: -co, im: 0 }],
  ];
}

export function twoQubitObservable(thetaA: number, thetaB: number): Matrix {
  return kron(pauli(thetaA), pauli(thetaB));
}
