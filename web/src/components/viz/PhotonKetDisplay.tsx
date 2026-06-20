import { useState } from "react";
import { C } from "../../engine/complex";
import {
  PhotonDescriptor,
  PhotonKetTerm,
  KetViewMode,
  formatAmplitude,
  amplitudeHue,
} from "../../engine/photonState";
import { useLabStore } from "../../store/labStore";
import { vizColor } from "../../theme/vizColors";

const XY_COLOR = "#e6edf3";
const DIR_COLOR = "#e879f9";
const POL_COLOR = "#fb923c";

const VIEW_MODES: { id: KetViewMode; label: string }[] = [
  { id: "polar", label: "Polar" },
  { id: "polartau", label: "Polarτ" },
  { id: "cartesian", label: "Cartesian" },
  { id: "color", label: "Color" },
];

interface Props {
  terms: PhotonKetTerm[];
  viewMode?: KetViewMode;
  onViewModeChange?: (mode: KetViewMode) => void;
  showBasisIcons?: boolean;
}

function PhotonSpan({ p }: { p: PhotonDescriptor }) {
  const colorblind = useLabStore((s) => s.colorblindMode);
  const dotColor =
    p.particle === 0
      ? vizColor("alice", colorblind)
      : p.particle === 1
        ? vizColor("bob", colorblind)
        : vizColor("primary", colorblind);

  return (
    <>
      {p.particle !== undefined && (
        <span style={{ color: dotColor }} className="mr-0.5">
          ●
        </span>
      )}
      <span style={{ color: XY_COLOR }}>{p.xy}</span>{" "}
      <span style={{ color: DIR_COLOR }}>{p.direction}</span>{" "}
      <span style={{ color: POL_COLOR }}>{p.polarization}</span>
    </>
  );
}

function KetTerm({
  term,
  mode,
  mathMode,
}: {
  term: PhotonKetTerm;
  mode: KetViewMode;
  mathMode: boolean;
}) {
  const coeff = formatAmplitude(term.amplitude, mode, mathMode);
  const hue = amplitudeHue(term.amplitude);
  const mag = Math.hypot(term.amplitude.re, term.amplitude.im);

  const inner = (
    <>
      {term.photons.map((p, i) => (
        <span key={i}>
          {i > 0 && " "}
          <PhotonSpan p={p} />
        </span>
      ))}
    </>
  );

  if (mode === "color") {
    return (
      <span
        className="inline-flex items-center rounded px-1"
        style={{
          background: `hsla(${hue}, 70%, 35%, ${0.25 + 0.45 * Math.min(1, mag)})`,
        }}
      >
        {coeff && <span className="mr-1 text-lab-text">{coeff}</span>}
        <span style={{ color: `hsl(${hue}, 80%, 85%)` }}>| {inner} ⟩</span>
      </span>
    );
  }

  return (
    <span>
      {coeff && <span className="text-lab-text">{coeff} </span>}
      <span className="text-lab-muted">| </span>
      {inner}
      <span className="text-lab-muted"> ⟩</span>
    </span>
  );
}

export function PhotonKetDisplay({
  terms,
  viewMode: controlledMode,
  onViewModeChange,
  showBasisIcons = false,
}: Props) {
  const learningMode = useLabStore((s) => s.learningMode);
  const mathMode = learningMode !== "beginner";
  const [internalMode, setInternalMode] = useState<KetViewMode>("polar");
  const mode = controlledMode ?? internalMode;
  const setMode = onViewModeChange ?? setInternalMode;

  if (terms.length === 0) {
    return <p className="font-mono text-sm text-lab-muted">|vacuum⟩</p>;
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1">
        {VIEW_MODES.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`rounded px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide transition ${
              mode === v.id
                ? "bg-lab-primary/15 text-lab-primary"
                : "text-lab-muted hover:text-lab-text"
            }`}
            onClick={() => setMode(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>

      {showBasisIcons && (
        <div className="mb-2 flex gap-3 text-[10px] text-lab-muted">
          <span title="Rectilinear basis">↔ ↕</span>
          <span title="Diagonal basis">⤡ ⤢</span>
          <span title="Circular basis">↻ ↺</span>
        </div>
      )}

      <div className="mb-1 grid grid-cols-3 gap-1 font-mono text-[9px] uppercase tracking-wider">
        <span style={{ color: XY_COLOR }}>XY</span>
        <span style={{ color: DIR_COLOR }}>Direction</span>
        <span style={{ color: POL_COLOR }}>Polarization</span>
      </div>

      <div className="space-y-1 font-mono text-sm leading-relaxed">
        {terms.map((term, i) => (
          <div key={i} className="flex flex-wrap items-center gap-1">
            <KetTerm term={term} mode={mode} mathMode={mathMode} />
            {i < terms.length - 1 && <span className="text-lab-muted">+</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
