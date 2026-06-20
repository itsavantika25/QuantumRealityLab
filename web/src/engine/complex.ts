export type C = { re: number; im: number };

export const c = (re: number, im = 0): C => ({ re, im });

export function add(a: C, b: C): C {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function mul(a: C, b: C): C {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function scale(s: number, a: C): C {
  return { re: s * a.re, im: s * a.im };
}

export function conj(a: C): C {
  return { re: a.re, im: -a.im };
}

export function abs2(a: C): number {
  return a.re * a.re + a.im * a.im;
}

export function abs(a: C): number {
  return Math.sqrt(abs2(a));
}

export function expi(phi: number): C {
  return { re: Math.cos(phi), im: Math.sin(phi) };
}

export function dot(a: C[], b: C[]): C {
  let re = 0;
  let im = 0;
  for (let i = 0; i < a.length; i++) {
    const ac = conj(a[i]);
    const m = mul(ac, b[i]);
    re += m.re;
    im += m.im;
  }
  return { re, im };
}
