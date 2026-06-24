import { EXPERIMENTS } from "../../data/experimentContent";
import { useLabStore, type ExperimentId } from "../../store/labStore";

const SHORT: Record<ExperimentId, string> = {
  superposition: "Superposition",
  collapse: "Collapse",
  mzi: "Mach–Zehnder",
  doubleslit: "Multi-Slit",
  entanglement: "Entanglement",
  bell: "Bell Inequality",
};

export function BottomNav() {
  const { experiment, setExperiment } = useLabStore();

  return (
    <nav
      className="glass flex shrink-0 flex-wrap items-center gap-1 px-3 py-2"
      aria-label="Experiment modules"
    >
      {(Object.keys(SHORT) as ExperimentId[]).map((id) => (
        <button
          key={id}
          type="button"
          className={`rounded px-3 py-1.5 font-mono text-[10px] uppercase tracking-wide transition ${
            experiment === id
              ? "bg-lab-primary/15 text-lab-primary"
              : "text-lab-muted hover:text-lab-text"
          }`}
          onClick={() => setExperiment(id)}
          aria-current={experiment === id ? "page" : undefined}
        >
          {SHORT[id]}
        </button>
      ))}
      <span className="ml-auto hidden text-[10px] text-lab-muted sm:inline">
        {EXPERIMENTS.find((e) => e.id === experiment)?.subtitle}
      </span>
    </nav>
  );
}
