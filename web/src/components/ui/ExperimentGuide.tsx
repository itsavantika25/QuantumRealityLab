import { LEARNING_CONTENT } from "../../data/experimentContent";
import { useLabStore, type ExperimentId } from "../../store/labStore";
import { LEGEND_BY_EXPERIMENT, vizColor } from "../../theme/vizColors";

export function ExperimentGuide() {
  const experiment = useLabStore((s) => s.experiment);
  const learningMode = useLabStore((s) => s.learningMode);
  const colorblind = useLabStore((s) => s.colorblindMode);
  const guide = LEGEND_BY_EXPERIMENT[experiment];
  const summary = LEARNING_CONTENT[experiment][learningMode].summary;

  return (
    <aside className="glass lab-scroll hidden w-52 shrink-0 flex-col overflow-y-auto p-3 lg:flex xl:w-56" aria-label="Experiment guide">
      <h2 className="panel-title mb-2">{guide.title}</h2>
      <p className="mb-3 text-[11px] leading-relaxed text-lab-muted">{summary}</p>

      <h3 className="panel-title mb-2">Legend{colorblind ? " (CB-safe)" : ""}</h3>
      <ul className="mb-3 space-y-1.5">
        {guide.items.map((item) => (
          <li key={item.label} className="flex items-start gap-2 text-[11px] text-lab-muted">
            <span
              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-sm ring-1 ring-white/10"
              style={{ backgroundColor: vizColor(item.colorKey, colorblind) }}
              aria-hidden
            />
            {item.label}
          </li>
        ))}
      </ul>

      <h3 className="panel-title mb-2">Controls</h3>
      <ul className="space-y-1.5">
        {guide.controls.map((c) => (
          <li key={c} className="text-[11px] leading-snug text-lab-muted">
            · {c}
          </li>
        ))}
      </ul>
    </aside>
  );
}
