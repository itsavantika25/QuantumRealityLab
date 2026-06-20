import { useEffect, useState } from "react";
import { QuantumStatePanel } from "../viz/QuantumStatePanel";
import { BlochSphere } from "../viz/BlochSphere";
import { ProbabilityBars } from "../viz/ProbabilityBars";
import { LabSlider } from "../ui/LabSlider";
import {
  applyGate,
  blochToState,
  rotationRx,
  rotationRy,
  rotationRz,
  stateToBloch,
} from "../../engine/bloch";
import { useMathPanelStore } from "../../store/mathPanelStore";
import { useLabStore } from "../../store/labStore";
import { useQuantumStore } from "../../store/quantumStore";
import type { C } from "../../engine/complex";

export function SuperpositionExperiment() {
  const preparedQubit = useQuantumStore((s) => s.preparedQubit);
  const setPreparedQubit = useQuantumStore((s) => s.setPreparedQubit);
  const [theta, setTheta] = useState(Math.PI / 3);
  const [phi, setPhi] = useState(Math.PI / 4);
  const [state, setState] = useState<C[]>(() => [...preparedQubit]);
  const setPanel = useMathPanelStore((s) => s.setPanel);
  const colorblind = useLabStore((s) => s.colorblindMode);
  const bloch = stateToBloch(state);

  useEffect(() => {
    const next = blochToState(theta, phi);
    setState(next);
    setPreparedQubit(next);
  }, [theta, phi, setPreparedQubit]);

  useEffect(() => {
    setPanel({
      title: "Superposition",
      equation: "|ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩",
      matrix: "Shared with Collapse tab · MZI/Bell use their own fixed setups",
    });
  }, [setPanel]);

  const rotate = (axis: "x" | "y" | "z") => {
    const gate = axis === "x" ? rotationRx(Math.PI / 4) : axis === "y" ? rotationRy(Math.PI / 4) : rotationRz(Math.PI / 4);
    const next = applyGate(state, gate);
    setState(next);
    setPreparedQubit(next);
    const b = stateToBloch(next);
    setTheta(Math.acos(Math.max(-1, Math.min(1, b.z))));
    setPhi(Math.atan2(b.y, b.x));
  };

  return (
    <div className="grid gap-4 pb-4 lg:grid-cols-2">
      <div>
        <h2 className="mb-1 text-sm font-medium">Quantum Superposition</h2>
        <p className="mb-3 text-[10px] text-lab-muted">Prepare a qubit here — Collapse tab uses this state</p>
        <BlochSphere bloch={bloch} />
        <div className="mt-3 flex gap-2">
          {(["x", "y", "z"] as const).map((a) => (
            <button key={a} type="button" className="btn-secondary text-xs" onClick={() => rotate(a)}>
              R{a}(π/4)
            </button>
          ))}
        </div>
        <div className="mt-4 space-y-3">
          <LabSlider label="θ" min={0} max={Math.PI} step={0.02} value={theta} onChange={setTheta} display={theta.toFixed(2)} />
          <LabSlider label="φ" min={-Math.PI} max={Math.PI} step={0.02} value={phi} onChange={setPhi} display={phi.toFixed(2)} />
        </div>
      </div>
      <div className="space-y-3">
        <QuantumStatePanel labels={["|0⟩", "|1⟩"]} amplitudes={state} />
        <ProbabilityBars labels={["|0⟩", "|1⟩"]} amplitudes={state} colorblind={colorblind} />
      </div>
    </div>
  );
}
