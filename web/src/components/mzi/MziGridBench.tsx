import { vizColor } from "../../theme/vizColors";
import { DetectorGauge } from "./DetectorGauge";
import { LOWER_ARM, D0_OUTPUT, D1_OUTPUT, UPPER_ARM, phiToLambda } from "./mziGridGeometry";
import { mziPhotonMarkers, type PhotonColorKey } from "./mziPhotonAnimation";

interface Props {
  phi: number;
  secondBS: boolean;
  progress: number;
  p0: number;
  p1: number;
  colorblind: boolean;
  onPhaseShifterClick?: () => void;
}

function polyline(points: [number, number][]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
}

function photonFill(key: PhotonColorKey, c: Record<PhotonColorKey, string>): string {
  return c[key];
}

export function MziGridBench({
  phi,
  secondBS,
  progress,
  p0,
  p1,
  colorblind,
  onPhaseShifterClick,
}: Props) {
  const c = {
    source: vizColor("source", colorblind),
    pathUpper: vizColor("pathUpper", colorblind),
    pathLower: vizColor("pathLower", colorblind),
    d0: vizColor("d0", colorblind),
    d1: vizColor("d1", colorblind),
    primary: vizColor("primary", colorblind),
  };

  const lambda = phiToLambda(phi);
  const photons = mziPhotonMarkers(progress, secondBS, p0, p1);
  const beamOpacityUpper = 0.25 + 0.65 * p0;
  const beamOpacityLower = 0.25 + 0.65 * p1;

  return (
    <svg
      viewBox="0 0 720 400"
      className="h-full w-full"
      role="img"
      aria-label="Mach-Zehnder optical grid"
    >
      <defs>
        <pattern id="dotGrid" width={20} height={20} patternUnits="userSpaceOnUse">
          <circle cx={2} cy={2} r={1} fill="rgba(255,255,255,0.07)" />
        </pattern>
      </defs>
      <rect width={720} height={400} fill="#0a0a12" />
      <rect width={720} height={400} fill="url(#dotGrid)" />

      <path
        d={polyline(UPPER_ARM)}
        fill="none"
        stroke={c.pathUpper}
        strokeWidth={2}
        opacity={beamOpacityUpper}
      />
      <path
        d={polyline(LOWER_ARM)}
        fill="none"
        stroke={c.pathLower}
        strokeWidth={2}
        opacity={beamOpacityLower}
      />
      {secondBS && (
        <>
          <path
            d={polyline(D0_OUTPUT)}
            fill="none"
            stroke={c.d0}
            strokeWidth={2}
            opacity={0.35 + 0.55 * p0}
          />
          <path
            d={polyline(D1_OUTPUT)}
            fill="none"
            stroke={c.d1}
            strokeWidth={2}
            opacity={0.35 + 0.55 * p1}
          />
        </>
      )}

      <polygon points="40,200 55,190 55,210" fill={c.source} />
      <text x={36} y={225} fill="#8b949e" fontSize={9}>
        source
      </text>

      <rect x={125} y={185} width={30} height={30} fill="rgba(136,153,170,0.5)" transform="rotate(45 140 200)" stroke="#8899aa" />
      <text x={140} y={168} textAnchor="middle" fill="#8b949e" fontSize={8}>
        BS₁
      </text>

      <rect x={125} y={58} width={30} height={8} fill="#c0c8d0" transform="rotate(-35 140 62)" />
      <rect x={125} y={328} width={30} height={8} fill="#c0c8d0" transform="rotate(35 140 332)" />

      <g
        className="cursor-pointer"
        onClick={onPhaseShifterClick}
        onContextMenu={(e) => {
          e.preventDefault();
          onPhaseShifterClick?.();
        }}
      >
        <rect x={365} y={318} width={30} height={24} rx={4} fill="rgba(0,242,255,0.12)" stroke={c.primary} strokeWidth={1} />
        <text x={380} y={334} textAnchor="middle" fill={c.primary} fontSize={10} fontFamily="JetBrains Mono, monospace">
          {lambda.toFixed(2)}λ
        </text>
        <text x={380} y={352} textAnchor="middle" fill="#8b949e" fontSize={8}>
          click to adjust phase
        </text>
      </g>

      {secondBS && (
        <>
          <rect x={365} y={185} width={30} height={30} fill="rgba(136,153,170,0.5)" transform="rotate(45 380 200)" stroke="#8899aa" />
          <text x={380} y={168} textAnchor="middle" fill="#8b949e" fontSize={8}>
            BS₂
          </text>
        </>
      )}

      {photons.map((photon, i) => (
        <circle
          key={i}
          cx={photon.x}
          cy={photon.y}
          r={5 * (photon.scale ?? 1)}
          fill={photonFill(photon.colorKey, c)}
          opacity={Math.min(1, photon.opacity * 1.25)}
        />
      ))}

      <DetectorGauge label="D₀" probability={p0} color={c.d0} x={580} y={200} />
      <DetectorGauge label="D₁" probability={p1} color={c.d1} x={580} y={330} />
    </svg>
  );
}
