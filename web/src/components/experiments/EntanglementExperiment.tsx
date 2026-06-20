import { useEffect, useMemo, useState } from "react";
import { QuantumStatePanel } from "../viz/QuantumStatePanel";
import { ProbabilityBars } from "../viz/ProbabilityBars";
import { measureQubit } from "../../engine/measurement";
import { bellState } from "../../engine/quantum";
import { marginalPolarization, polBitToLabel } from "../../engine/photonState";
import { useMathPanelStore } from "../../store/mathPanelStore";
import { useLabStore } from "../../store/labStore";
import { vizColor } from "../../theme/vizColors";
import type { C } from "../../engine/complex";

export function EntanglementExperiment() {
  const [jointState, setJointState] = useState<C[]>(() => bellState());
  const [alice, setAlice] = useState<0 | 1 | null>(null);
  const [bob, setBob] = useState<0 | 1 | null>(null);
  const [trialCount, setTrialCount] = useState(0);
  const [hhCount, setHhCount] = useState(0);
  const [vvCount, setVvCount] = useState(0);
  const setPanel = useMathPanelStore((s) => s.setPanel);
  const colorblind = useLabStore((s) => s.colorblindMode);
  const aliceColor = vizColor("alice", colorblind);
  const bobColor = vizColor("bob", colorblind);
  const labels = ["|00⟩", "|01⟩", "|10⟩", "|11⟩"];

  const reset = () => {
    setJointState(bellState());
    setAlice(null);
    setBob(null);
    setTrialCount(0);
    setHhCount(0);
    setVvCount(0);
  };

  useEffect(() => {
    setPanel({
      title: "Entanglement",
      equation: "|Φ⁺⟩ = (|HH⟩ + |VV⟩) / √2  →  (|5→H 13↑H⟩ + |5→V 13↑V⟩) / √2",
      note: "Polarization-entangled photons at separated spatial modes. Measuring Alice collapses Bob's state instantly (no signal).",
    });
  }, [alice, bob, setPanel]);

  const measureAlice = () => {
    const r = measureQubit(jointState, 0);
    setJointState(r.postState);
    const aliceBit = r.outcome as 0 | 1;
    setAlice(aliceBit);
    setBob(aliceBit);
    setTrialCount((n) => n + 1);
    if (aliceBit === 0) setHhCount((n) => n + 1);
    else setVvCount((n) => n + 1);
  };

  const outcomes = useMemo(() => {
    const items = [
      { label: "Trials", value: String(trialCount) },
      { label: "P(Alice H)", value: marginalPolarization(jointState, 0)[0].toFixed(2) },
      { label: "P(Bob H)", value: marginalPolarization(jointState, 1)[0].toFixed(2) },
    ];
    if (trialCount > 0) {
      items.push(
        { label: "HH outcomes", value: `${hhCount} (${((100 * hhCount) / trialCount).toFixed(0)}%)` },
        { label: "VV outcomes", value: `${vvCount} (${((100 * vvCount) / trialCount).toFixed(0)}%)` }
      );
    }
    if (alice !== null) {
      items.push({ label: "Alice pol.", value: polBitToLabel(alice) });
      items.push({ label: "Bob pol.", value: bob != null ? polBitToLabel(bob) : "—" });
    }
    return items;
  }, [trialCount, hhCount, vvCount, jointState, alice, bob]);

  return (
    <div className="grid gap-4 pb-4 lg:grid-cols-2">
      <div>
        <h2 className="mb-3 text-sm font-medium">Quantum Entanglement</h2>
        <p className="mb-3 text-xs text-lab-muted">
          Two photons share a joint polarization state. Alice (→) and Bob (↑) are at grid cells 5 and 13.
        </p>
        <div className="flex items-center justify-around rounded border border-lab-border bg-lab-surface py-6">
          <div className="text-center">
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 text-xs"
              style={{ borderColor: aliceColor, color: aliceColor }}
            >
              Alice
              <span className="ml-0.5 text-[9px] opacity-70">→</span>
            </div>
            {alice !== null && (
              <p className="mt-2 font-mono" style={{ color: "#fb923c" }}>
                {polBitToLabel(alice)}
              </p>
            )}
          </div>
          <span className="max-w-[5rem] text-center text-[10px] text-lab-muted">
            Entangled pair — no classical wire
          </span>
          <div className="text-center">
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 text-xs"
              style={{ borderColor: bobColor, color: bobColor }}
            >
              Bob
              <span className="ml-0.5 text-[9px] opacity-70">↑</span>
            </div>
            {bob !== null && (
              <p className="mt-2 font-mono" style={{ color: "#fb923c" }}>
                {polBitToLabel(bob)}
              </p>
            )}
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn-primary" onClick={measureAlice}>
            Measure Alice (H/V basis)
          </button>
          <button type="button" className="btn-secondary" onClick={reset}>
            Reset pair
          </button>
        </div>
      </div>
      <div className="space-y-3">
        <QuantumStatePanel
          labels={labels}
          amplitudes={jointState}
          displayMode="photon-entangled"
          outcomes={outcomes}
          measuredAlice={alice}
          measuredBob={bob}
        />
        <ProbabilityBars labels={labels} amplitudes={jointState} colorblind={colorblind} />
      </div>
    </div>
  );
}
