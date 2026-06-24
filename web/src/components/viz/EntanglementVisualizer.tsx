import { vizColor } from "../../theme/vizColors";
import { useLabStore } from "../../store/labStore";

interface Props {
  entangled: boolean;
  alicePol?: "H" | "V" | null;
  bobPol?: "H" | "V" | null;
}

function WaveIcon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      <path
        d="M2 12c3-6 5-6 8 0s5 6 8 0"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M2 16c3-6 5-6 8 0s5 6 8 0"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

export function EntanglementVisualizer({ entangled, alicePol, bobPol }: Props) {
  const colorblind = useLabStore((s) => s.colorblindMode);
  const aliceColor = vizColor("alice", colorblind);
  const bobColor = vizColor("bob", colorblind);

  return (
    <div className="relative flex items-center justify-center gap-6 py-4">
      {entangled && (
        <div
          className="pointer-events-none absolute inset-x-8 top-1/2 h-12 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 50%, transparent 75%)",
          }}
          aria-hidden
        />
      )}

      <div className="relative z-10 flex flex-col items-center gap-1">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 bg-lab-surface/80"
          style={{ borderColor: aliceColor }}
        >
          <WaveIcon color={aliceColor} />
        </div>
        <span className="text-[10px] text-lab-muted">Alice</span>
        {alicePol && (
          <span className="font-mono text-[10px]" style={{ color: "#FDE047" }}>
            {alicePol}
          </span>
        )}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-1">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 bg-lab-surface/80"
          style={{ borderColor: bobColor }}
        >
          <WaveIcon color={bobColor} />
        </div>
        <span className="text-[10px] text-lab-muted">Bob</span>
        {bobPol && (
          <span className="font-mono text-[10px]" style={{ color: "#FDE047" }}>
            {bobPol}
          </span>
        )}
      </div>
    </div>
  );
}
