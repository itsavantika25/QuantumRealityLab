"""Small-state quantum engine for MZI and Bell/CHSH experiments."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List, Sequence, Tuple

import numpy as np

SQRT2 = math.sqrt(2)
CHSH_OPTIMAL_ANGLES = (0.0, math.pi / 2, math.pi / 4, 3 * math.pi / 4)


@dataclass(frozen=True)
class Complex:
    re: float
    im: float

    def to_numpy(self) -> complex:
        return complex(self.re, self.im)


def _c(re: float, im: float = 0.0) -> complex:
    return complex(re, im)


# --- Standard gates (2×2) ---
H = np.array([[1, 1], [1, -1]], dtype=complex) / SQRT2
X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.array([[1, 0], [0, -1]], dtype=complex)
I2 = np.eye(2, dtype=complex)

CNOT = np.array(
    [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]], dtype=complex
)


def phase_gate(phi: float) -> np.ndarray:
    return np.diag([1.0, np.exp(1j * phi)]).astype(complex)


def kron(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    return np.kron(a, b)


def single_on_two(qubit: int, u: np.ndarray) -> np.ndarray:
    if qubit == 0:
        return kron(u, I2)
    return kron(I2, u)


def pauli_from_angle(theta: float) -> np.ndarray:
    """Observable A(θ) = cos(θ) Z + sin(θ) X with eigenvalues ±1."""
    return math.cos(theta) * Z + math.sin(theta) * X


def two_qubit_observable(theta_a: float, theta_b: float) -> np.ndarray:
    return kron(pauli_from_angle(theta_a), pauli_from_angle(theta_b))


class QuantumEngine:
    """N-qubit state vector simulator (n ≤ 2 for this project)."""

    def __init__(self, n_qubits: int = 1):
        if n_qubits not in (1, 2):
            raise ValueError("Only 1 or 2 qubits supported")
        self.n_qubits = n_qubits
        dim = 2**n_qubits
        self.state = np.zeros(dim, dtype=complex)
        self.state[0] = 1.0

    def reset(self, n_qubits: int | None = None) -> None:
        n = n_qubits if n_qubits is not None else self.n_qubits
        self.__init__(n)

    def set_state(self, amplitudes: Sequence[complex]) -> None:
        vec = np.asarray(amplitudes, dtype=complex)
        if vec.shape != self.state.shape:
            raise ValueError("Amplitude length mismatch")
        norm = np.linalg.norm(vec)
        if norm < 1e-14:
            raise ValueError("Zero state")
        self.state = vec / norm

    def apply(self, unitary: np.ndarray) -> None:
        if unitary.shape != (len(self.state), len(self.state)):
            raise ValueError("Unitary dimension mismatch")
        self.state = unitary @ self.state
        self._normalize()

    def apply_single(self, qubit: int, gate: np.ndarray) -> None:
        self.apply(single_on_two(qubit, gate))

    def probabilities(self) -> np.ndarray:
        return np.abs(self.state) ** 2

    def measure(self, rng: np.random.Generator | None = None) -> int:
        probs = self.probabilities()
        gen = rng if rng is not None else np.random.default_rng()
        return int(gen.choice(len(probs), p=probs))

    def measure_and_collapse(self, outcome: int | None = None) -> int:
        probs = self.probabilities()
        if outcome is None:
            outcome = self.measure()
        self.state = np.zeros_like(self.state)
        self.state[outcome] = 1.0
        return outcome

    def expectation(self, observable: np.ndarray) -> float:
        """⟨ψ|O|ψ⟩ for Hermitian O."""
        return float(np.real(np.vdot(self.state, observable @ self.state)))

    def _normalize(self) -> None:
        n = np.linalg.norm(self.state)
        if n > 1e-14:
            self.state /= n


def mzi_state(phi: float) -> np.ndarray:
    """Full MZI unitary evolution on |0⟩."""
    u = H @ phase_gate(phi) @ H
    return u @ np.array([1.0, 0.0], dtype=complex)


def mzi_probabilities(phi: float) -> Tuple[float, float]:
    amps = mzi_state(phi)
    p = np.abs(amps) ** 2
    return float(p[0]), float(p[1])


def bell_state() -> np.ndarray:
    eng = QuantumEngine(2)
    eng.apply_single(0, H)
    eng.apply(CNOT)
    return eng.state.copy()


def chsh_expectation(
    state: np.ndarray, a: float, ap: float, b: float, bp: float
) -> Tuple[float, float, float, float, float]:
    e_ab = float(np.real(np.vdot(state, two_qubit_observable(a, b) @ state)))
    e_abp = float(np.real(np.vdot(state, two_qubit_observable(a, bp) @ state)))
    e_apb = float(np.real(np.vdot(state, two_qubit_observable(ap, b) @ state)))
    e_apbp = float(
        np.real(np.vdot(state, two_qubit_observable(ap, bp) @ state))
    )
    # CHSH combination for |Φ⁺⟩ with Pauli settings (a, a′, b, b′)
    s = e_ab - e_abp + e_apb + e_apbp
    return e_ab, e_abp, e_apb, e_apbp, s


def chsh_value(
    a: float = CHSH_OPTIMAL_ANGLES[0],
    ap: float = CHSH_OPTIMAL_ANGLES[1],
    b: float = CHSH_OPTIMAL_ANGLES[2],
    bp: float = CHSH_OPTIMAL_ANGLES[3],
) -> float:
    psi = bell_state()
    *_, s = chsh_expectation(psi, a, ap, b, bp)
    return s


def _measure_joint_pauli(
    eng: QuantumEngine, theta_a: float, theta_b: float, rng: np.random.Generator
) -> int:
    """Single joint measurement of A(theta_a) tensor B(theta_b), outcome in {+1, -1}."""
    obs = two_qubit_observable(theta_a, theta_b)
    evals, evecs = np.linalg.eigh(obs)
    probs: List[float] = []
    outcomes: List[int] = []
    for k in range(len(evals)):
        amp = np.vdot(evecs[:, k], eng.state)
        p = float(np.abs(amp) ** 2)
        if p > 1e-12:
            probs.append(p)
            outcomes.append(1 if evals[k] > 0 else -1)
    probs_arr = np.array(probs) / sum(probs)
    return int(rng.choice(outcomes, p=probs_arr))


def sample_chsh_trials(
    n: int, rng: np.random.Generator | None = None
) -> Tuple[np.ndarray, float]:
    """Stochastic CHSH: fresh Bell pair per setting, joint Pauli measurement."""
    gen = rng if rng is not None else np.random.default_rng()
    a, ap, b, bp = CHSH_OPTIMAL_ANGLES
    settings = [(a, b), (a, bp), (ap, b), (ap, bp)]
    s_vals = np.zeros(n)
    for i in range(n):
        terms = []
        for j, (ta, tb) in enumerate(settings):
            sign = -1 if j == 1 else 1
            eng = QuantumEngine(2)
            eng.set_state(bell_state())
            outcome = _measure_joint_pauli(eng, ta, tb, gen)
            terms.append(sign * outcome)
        s_vals[i] = sum(terms)
    return s_vals, float(np.mean(s_vals))


def _measure_pauli(
    eng: QuantumEngine, qubit: int, theta: float, rng: np.random.Generator
) -> int:
    """Projective measurement in eigenbasis of cos(θ)Z + sin(θ)X → ±1."""
    obs = pauli_from_angle(theta)
    if eng.n_qubits == 1:
        full = obs
    else:
        full = single_on_two(qubit, obs)
    # Eigen-decomposition for 2×2 or 4×4 Hermitian
    evals, evecs = np.linalg.eigh(full)
    probs = []
    outcomes = []
    for k in range(len(evals)):
        proj = np.outer(evecs[:, k], evecs[:, k].conj())
        p = max(0.0, eng.expectation(proj))
        if p > 1e-12:
            probs.append(p)
            outcomes.append(1 if evals[k] > 0 else -1)
    probs = np.array(probs) / sum(probs)
    return int(rng.choice(outcomes, p=probs))


def run_test_vectors() -> List[dict]:
    """Return test results for cross-language validation."""
    results = []

    eng = QuantumEngine(1)
    eng.apply(H)
    p = eng.probabilities()
    results.append(
        {
            "id": "T1",
            "ok": abs(p[0] - 0.5) < 1e-8 and abs(p[1] - 0.5) < 1e-8,
            "detail": p.tolist(),
        }
    )

    for tid, phi, exp0, exp1 in [
        ("T2", 0.0, 1.0, 0.0),
        ("T3", math.pi, 0.0, 1.0),
        ("T4", math.pi / 2, 0.5, 0.5),
    ]:
        p0, p1 = mzi_probabilities(phi)
        results.append(
            {
                "id": tid,
                "ok": abs(p0 - exp0) < 1e-8 and abs(p1 - exp1) < 1e-8,
                "detail": [p0, p1],
            }
        )

    psi = bell_state()
    amps = np.abs(psi)
    bell_ok = (
        abs(amps[0] - 1 / SQRT2) < 1e-8
        and abs(amps[3] - 1 / SQRT2) < 1e-8
        and amps[1] < 1e-8
        and amps[2] < 1e-8
    )
    results.append({"id": "T5", "ok": bell_ok, "detail": psi.tolist()})

    s = chsh_value()
    results.append(
        {
            "id": "T6",
            "ok": abs(s - 2 * SQRT2) < 1e-6,
            "detail": s,
        }
    )

    return results
