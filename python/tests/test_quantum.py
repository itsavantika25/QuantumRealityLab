import math

import numpy as np
import pytest

from engine.quantum import (
    CHSH_OPTIMAL_ANGLES,
    H,
    QuantumEngine,
    bell_state,
    chsh_value,
    mzi_probabilities,
    run_test_vectors,
    sample_chsh_trials,
)


def test_all_vectors():
    for r in run_test_vectors():
        assert r["ok"], f"{r['id']} failed: {r['detail']}"


def test_h_unitary():
    assert np.allclose(H @ H.conj().T, np.eye(2))


def test_mzi_fringe_analytic():
    phis = np.linspace(0, 2 * math.pi, 50)
    for phi in phis:
        p0, p1 = mzi_probabilities(phi)
        assert abs(p0 - math.cos(phi / 2) ** 2) < 1e-10
        assert abs(p1 - math.sin(phi / 2) ** 2) < 1e-10
        assert abs(p0 + p1 - 1) < 1e-10


def test_chsh_optimal():
    s = chsh_value(*CHSH_OPTIMAL_ANGLES)
    assert abs(s - 2 * math.sqrt(2)) < 1e-6


def test_chsh_samples_near_quantum():
    vals, mean = sample_chsh_trials(5000, np.random.default_rng(42))
    assert abs(mean - 2 * math.sqrt(2)) < 0.2
    # Each trial yields integer S in [-4, 4]; quantum runs cluster above classical 2
    assert np.mean(vals > 2) > 0.4


def test_engine_normalization():
    eng = QuantumEngine(2)
    eng.apply_single(0, H)
    assert abs(np.linalg.norm(eng.state) - 1) < 1e-12
