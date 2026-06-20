import { LEARNING_CONTENT } from "../../data/experimentContent";
import { useLabStore } from "../../store/labStore";
import { useMathPanelStore } from "../../store/mathPanelStore";

export function BottomDock() {
  const experiment = useLabStore((s) => s.experiment);
  const learningMode = useLabStore((s) => s.learningMode);
  const { equation, matrix, note } = useMathPanelStore();
  const content = LEARNING_CONTENT[experiment][learningMode];

  return (
    <div className="lab-scroll grid max-h-[140px] shrink-0 gap-2 overflow-y-auto lg:max-h-none lg:grid-cols-3">
      <section className="glass p-3">
        <h3 className="panel-title mb-2">Explanation</h3>
        <p className="text-xs leading-relaxed text-lab-muted">{content.detail}</p>
      </section>
      <section className="glass p-3">
        <h3 className="panel-title mb-2">Equation</h3>
        <p className="font-math text-sm text-lab-primary">{equation}</p>
        {matrix && <p className="mt-2 font-mono text-[10px] text-lab-muted">{matrix}</p>}
      </section>
      <section className="glass p-3">
        <h3 className="panel-title mb-2">Notes</h3>
        <p className="text-xs leading-relaxed text-lab-muted">
          {note ?? "All values computed from unitary evolution and Born rule."}
        </p>
      </section>
    </div>
  );
}
