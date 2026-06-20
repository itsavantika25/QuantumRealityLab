import { useLabStore, type LearningMode } from "../../store/labStore";

const MODES: { id: LearningMode; label: string }[] = [
  { id: "beginner", label: "Beginner" },
  { id: "advanced", label: "Advanced" },
  { id: "research", label: "Research" },
];

export function TopHeader() {
  const { learningMode, setLearningMode, toggleAssistant, colorblindMode, setColorblindMode } = useLabStore();

  return (
    <header className="glass flex shrink-0 items-center justify-between gap-4 px-5 py-3">
      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-lab-primary">
          Quantum Reality Lab
        </p>
        <p className="truncate text-xs text-lab-muted">Explore · Experiment · Understand</p>
      </div>

      <p className="hidden text-[10px] text-lab-muted md:block">
        Switch experiments using the bar at the bottom
      </p>

      <div className="flex items-center gap-3">
        <label className="hidden items-center gap-2 sm:flex">
          <span className="panel-title">Mode</span>
          <select
            value={learningMode}
            onChange={(e) => setLearningMode(e.target.value as LearningMode)}
            className="lab-select"
          >
            {MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <label className="hidden items-center gap-1 sm:flex">
          <input type="checkbox" checked={colorblindMode} onChange={(e) => setColorblindMode(e.target.checked)} />
          <span className="text-[10px] text-lab-muted">CB-safe</span>
        </label>
        <button type="button" className="btn-ghost" onClick={toggleAssistant} aria-label="Help">
          ?
        </button>
      </div>
    </header>
  );
}
