import { Suspense, lazy } from "react";
import { TopHeader } from "./TopHeader";
import { BottomNav } from "./BottomNav";
import { BottomDock } from "./BottomDock";
import { ExperimentGuide } from "../ui/ExperimentGuide";
import { PreparedQubitBadge } from "../ui/PreparedQubitBadge";
import { LabAssistant } from "../assistant/LabAssistant";
import { useLabStore } from "../../store/labStore";

const SuperpositionExperiment = lazy(() =>
  import("../experiments/SuperpositionExperiment").then((m) => ({ default: m.SuperpositionExperiment }))
);
const CollapseExperiment = lazy(() =>
  import("../experiments/CollapseExperiment").then((m) => ({ default: m.CollapseExperiment }))
);
const MZIExperiment = lazy(() =>
  import("../experiments/MZIExperiment").then((m) => ({ default: m.MZIExperiment }))
);
const EntanglementExperiment = lazy(() =>
  import("../experiments/EntanglementExperiment").then((m) => ({ default: m.EntanglementExperiment }))
);
const DoubleSlitExperiment = lazy(() =>
  import("../experiments/DoubleSlitExperiment").then((m) => ({ default: m.DoubleSlitExperiment }))
);
const BellExperiment = lazy(() =>
  import("../experiments/BellExperiment").then((m) => ({ default: m.BellExperiment }))
);

function ExperimentView() {
  const experiment = useLabStore((s) => s.experiment);
  switch (experiment) {
    case "superposition":
      return <SuperpositionExperiment />;
    case "collapse":
      return <CollapseExperiment />;
    case "mzi":
      return <MZIExperiment />;
    case "doubleslit":
      return <DoubleSlitExperiment />;
    case "entanglement":
      return <EntanglementExperiment />;
    case "bell":
      return <BellExperiment />;
  }
}

export function LabShell() {
  const textScale = useLabStore((s) => s.textScale);
  const assistantOpen = useLabStore((s) => s.assistantOpen);

  return (
    <div
      className="flex h-screen flex-col gap-2 p-2 md:p-3"
      style={{ fontSize: `${textScale}rem` }}
      role="application"
      aria-label="Quantum Reality Lab"
    >
      <TopHeader />
      <PreparedQubitBadge />

      <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
        <ExperimentGuide />

        <main
          className="glass lab-scroll flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-3"
          aria-live="polite"
        >
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center text-sm text-lab-muted">
                Loading module…
              </div>
            }
          >
            <ExperimentView />
          </Suspense>
        </main>
      </div>

      <BottomDock />
      <BottomNav />

      {assistantOpen && <LabAssistant />}
    </div>
  );
}
