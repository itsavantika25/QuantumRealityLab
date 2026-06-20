import { useMemo } from "react";
import { C, abs2 } from "../../engine/complex";
import { ketNotation } from "../../engine/bloch";
import { BlochSphere } from "./BlochSphere";
import { stateToBloch } from "../../engine/bloch";
import { useLabStore } from "../../store/labStore";
import { PhotonKetDisplay } from "./PhotonKetDisplay";
import { EntanglementVisualizer } from "./EntanglementVisualizer";
import {
  PhotonKetTerm,
  entangledToPhotonTerms,
  mziPathToPhotonTerms,
  isEntangled,
  marginalPolarization,
} from "../../engine/photonState";

export type StateDisplayMode = "qubit" | "photon-mzi" | "photon-entangled";

interface Props {
  labels: string[];
  amplitudes: C[];
  /** When set, renders Flytrap-style photon kets instead of abstract qubit labels */
  displayMode?: StateDisplayMode;
  /** Grid x-pixel for MZI photon position */
  mziGridX?: number;
  /** Tracked measurement outcomes for experiment panel */
  outcomes?: { label: string; value: string }[];
  /** After local measurement, show collapsed polarization */
  measuredAlice?: 0 | 1 | null;
  measuredBob?: 0 | 1 | null;
}

export function QuantumStatePanel({
  labels,
  amplitudes,
  displayMode = "qubit",
  mziGridX = 280,
  outcomes,
  measuredAlice,
  measuredBob,
}: Props) {
  const learningMode = useLabStore((s) => s.learningMode);
  const mathMode = learningMode !== "beginner";
  const ket = ketNotation(labels, amplitudes, mathMode);
  const bloch = labels.length === 2 ? stateToBloch(amplitudes) : null;

  const photonTerms: PhotonKetTerm[] = useMemo(() => {
    if (displayMode === "photon-mzi") {
      return mziPathToPhotonTerms(amplitudes, mziGridX);
    }
    if (displayMode === "photon-entangled") {
      return entangledToPhotonTerms(amplitudes);
    }
    return [];
  }, [displayMode, amplitudes, mziGridX]);

  const entangled = displayMode === "photon-entangled" && isEntangled(amplitudes);
  const showEntanglementViz = displayMode === "photon-entangled";

  return (
    <div className="space-y-4">
      {showEntanglementViz && (
        <section>
          <h3 className="panel-title mb-2">Entanglement</h3>
          <EntanglementVisualizer
            entangled={entangled}
            alicePol={measuredAlice != null ? (measuredAlice === 0 ? "H" : "V") : null}
            bobPol={measuredBob != null ? (measuredBob === 0 ? "H" : "V") : null}
          />
          {entangled && (
            <p className="text-center text-[10px] text-lab-muted">
              Joint state cannot be factored — correlations are non-classical
            </p>
          )}
        </section>
      )}

      <section>
        <h3 className="panel-title mb-2">Experiment outcomes</h3>
        {outcomes && outcomes.length > 0 ? (
          <ul className="space-y-1 font-mono text-xs">
            {outcomes.map((o) => (
              <li key={o.label} className="flex justify-between gap-2">
                <span className="text-lab-muted">{o.label}</span>
                <span>{o.value}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs italic text-lab-muted">Add variables to track</p>
        )}
      </section>

      <section>
        <h3 className="panel-title mb-2">Quantum state</h3>
        {displayMode === "qubit" ? (
          <p className="font-math text-sm leading-relaxed">|ψ⟩ = {ket || "0"}</p>
        ) : (
          <PhotonKetDisplay terms={photonTerms} showBasisIcons={displayMode === "photon-entangled"} />
        )}

        {displayMode === "photon-entangled" && amplitudes.length === 4 && (
          <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[10px]">
            <span>
              P(Alice H) = {marginalPolarization(amplitudes, 0)[0].toFixed(2)}
            </span>
            <span>
              P(Bob H) = {marginalPolarization(amplitudes, 1)[0].toFixed(2)}
            </span>
          </div>
        )}

        {labels.length === 2 && displayMode === "qubit" && (
          <>
            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[10px]">
              <span>
                P({labels[0]}) = {abs2(amplitudes[0]).toFixed(2)}
              </span>
              <span>
                P({labels[1]}) = {abs2(amplitudes[1]).toFixed(2)}
              </span>
            </div>
            {bloch && (
              <div className="mt-3">
                <BlochSphere bloch={bloch} />
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
