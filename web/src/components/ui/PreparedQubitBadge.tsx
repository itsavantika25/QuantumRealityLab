import { ketNotation } from "../../engine/bloch";
import { useQuantumStore } from "../../store/quantumStore";
import { useLabStore } from "../../store/labStore";

export function PreparedQubitBadge() {
  const preparedQubit = useQuantumStore((s) => s.preparedQubit);
  const experiment = useLabStore((s) => s.experiment);
  const ket = ketNotation(["|0⟩", "|1⟩"], preparedQubit, false);

  const linked =
    experiment === "collapse"
      ? "Uses your prepared qubit from Superposition"
      : experiment === "superposition"
        ? "Editing the shared prepared qubit"
        : experiment === "mzi"
          ? "MZI source fixed at |0⟩ (standard optics setup)"
          : experiment === "entanglement" || experiment === "bell"
            ? "Two-qubit Bell prep — independent of single-qubit state"
            : null;

  if (!linked) return null;

  return (
    <div className="glass shrink-0 px-3 py-2 font-mono text-[10px] text-lab-muted">
      <span className="text-lab-primary">Prepared qubit:</span> {ket}
      <span className="ml-2 text-lab-muted/80">· {linked}</span>
    </div>
  );
}
