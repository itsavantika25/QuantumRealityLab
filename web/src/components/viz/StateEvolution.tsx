import { formatComplex } from "../../engine/bloch";
import type { MziStage } from "../../engine/measurement";

interface Props {
  stages: MziStage[];
}

export function StateEvolution({ stages }: Props) {
  return (
    <div className="shrink-0">
      <h3 className="panel-title mb-3">State evolution</h3>
      <div className="lab-scroll flex items-start gap-2 overflow-x-auto pb-2">
        {stages.map((s, i) => (
          <div key={s.label} className="flex shrink-0 items-center gap-2">
            <div className="glass min-w-[120px] px-3 py-2">
              <p className="text-[10px] text-lab-muted">{s.label}</p>
              <p className="mt-1 font-math text-[11px] leading-snug text-lab-text">
                α={formatComplex(s.amplitudes[0], 2)}
              </p>
              <p className="font-math text-[11px] leading-snug text-lab-text">
                β={formatComplex(s.amplitudes[1], 2)}
              </p>
            </div>
            {i < stages.length - 1 && (
              <span className="text-lab-muted" aria-hidden>
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
