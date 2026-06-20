import type { MziBatchResult } from "../../engine/mziBatch";
import { vizColor } from "../../theme/vizColors";

interface Props {
  batch: MziBatchResult | null;
  colorblind?: boolean;
}

export function DetectionStats({ batch, colorblind }: Props) {
  const cb = !!colorblind;
  const d0Color = vizColor("d0", cb);
  const d1Color = vizColor("d1", cb);

  if (!batch) {
    return (
      <div>
        <h3 className="panel-title mb-2">Detection statistics</h3>
        <p className="text-xs text-lab-muted">Run experiment to sample photon clicks via Born rule.</p>
      </div>
    );
  }

  const max = batch.total;
  const w0 = (batch.d0 / max) * 100;
  const w1 = (batch.d1 / max) * 100;

  return (
    <div>
      <h3 className="panel-title mb-2">Detection statistics</h3>
      <p className="mb-3 font-mono text-xs text-lab-muted">
        Total photons: <span className="text-lab-text">{batch.total}</span>
      </p>
      <div className="space-y-2">
        <div>
          <div className="mb-1 flex justify-between font-mono text-[10px]">
            <span style={{ color: d0Color }}>D₀ clicks</span>
            <span>{batch.d0}</span>
          </div>
          <div className="h-2 overflow-hidden rounded bg-white/5">
            <div className="h-full rounded" style={{ width: `${w0}%`, backgroundColor: d0Color }} />
          </div>
          <p className="mt-0.5 font-mono text-[10px] text-lab-muted">
            Expected P₀ = {batch.p0Expected.toFixed(3)}
          </p>
        </div>
        <div>
          <div className="mb-1 flex justify-between font-mono text-[10px]">
            <span style={{ color: d1Color }}>D₁ clicks</span>
            <span>{batch.d1}</span>
          </div>
          <div className="h-2 overflow-hidden rounded bg-white/5">
            <div className="h-full rounded" style={{ width: `${w1}%`, backgroundColor: d1Color }} />
          </div>
          <p className="mt-0.5 font-mono text-[10px] text-lab-muted">
            Expected P₁ = {batch.p1Expected.toFixed(3)}
          </p>
        </div>
      </div>
    </div>
  );
}
