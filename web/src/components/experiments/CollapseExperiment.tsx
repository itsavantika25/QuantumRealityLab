import { useEffect, useState } from "react";
import { QuantumStatePanel } from "../viz/QuantumStatePanel";
import { ProbabilityBars } from "../viz/ProbabilityBars";
import { measureComputational, type MeasurementResult } from "../../engine/measurement";
import { useMathPanelStore } from "../../store/mathPanelStore";
import { useLabStore } from "../../store/labStore";
import { useQuantumStore } from "../../store/quantumStore";
import { vizColor } from "../../theme/vizColors";

export function CollapseExperiment() {
  const preparedQubit = useQuantumStore((s) => s.preparedQubit);
  const [result, setResult] = useState<MeasurementResult | null>(null);
  const setPanel = useMathPanelStore((s) => s.setPanel);
  const colorblind = useLabStore((s) => s.colorblindMode);
  const cloudColor = vizColor("stateVector", colorblind);
  const outcomeColor = vizColor("outcome", colorblind);
  const displayState = result ? result.postState : preparedQubit;

  useEffect(() => {
    setPanel({
      title: "Measurement",
      equation: "P(i) = |⟨i|ψ⟩|²",
      note: "Uses the qubit you prepared in Superposition. Reset and re-open this tab after changing it there.",
    });
  }, [result, setPanel]);

  return (
    <div className="grid gap-4 pb-4 lg:grid-cols-2">
      <div>
        <h2 className="mb-1 text-sm font-medium">Wave Function Collapse</h2>
        <p className="mb-3 text-[10px] text-lab-muted">Measuring your shared prepared qubit from Superposition</p>
        <div className="flex min-h-[200px] flex-col items-center justify-center rounded border border-lab-border bg-lab-surface p-6">
          {!result ? (
            <div
              className="h-24 w-24 rounded-full border-2 bg-opacity-5"
              style={{ borderColor: cloudColor, backgroundColor: `${cloudColor}15` }}
            />
          ) : (
            <div
              className="flex h-24 w-24 items-center justify-center rounded-full border-2 font-math text-xl text-lab-text"
              style={{ borderColor: outcomeColor, boxShadow: `0 0 16px ${outcomeColor}40` }}
            >
              {result.outcome === 0 ? "|0⟩" : "|1⟩"}
            </div>
          )}
          <p className="mt-4 text-xs text-lab-muted">
            {result ? `Outcome ${result.outcome} · P = ${result.probability.toFixed(4)}` : "Superposition before detection"}
          </p>
          <div className="mt-4 flex gap-2">
            <button type="button" className="btn-primary" disabled={!!result} onClick={() => setResult(measureComputational(preparedQubit))}>
              Measure
            </button>
            {result && (
              <button type="button" className="btn-secondary" onClick={() => setResult(null)}>
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="space-y-3">
        <QuantumStatePanel labels={["|0⟩", "|1⟩"]} amplitudes={displayState} />
        <ProbabilityBars labels={["|0⟩", "|1⟩"]} amplitudes={displayState} colorblind={colorblind} />
      </div>
    </div>
  );
}
