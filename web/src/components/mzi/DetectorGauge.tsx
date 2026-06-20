interface Props {
  label: string;
  probability: number;
  color: string;
  x: number;
  y: number;
  clicks?: number;
  showClicks?: boolean;
}

export function DetectorGauge({ label, probability, color, x, y, clicks, showClicks }: Props) {
  const r = 28;
  const pct = Math.round(probability * 100);
  const circumference = 2 * Math.PI * r;
  const dash = (probability * circumference).toFixed(2);

  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r={r + 6} fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.08)" />
      <circle
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={5}
      />
      <circle
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeDasharray={`${dash} ${circumference.toFixed(2)}`}
        strokeLinecap="round"
        transform="rotate(-90)"
      />
      <text textAnchor="middle" dominantBaseline="middle" fill="#e6edf3" fontSize={11} fontFamily="JetBrains Mono, monospace">
        {showClicks && clicks !== undefined ? clicks : `${pct}%`}
      </text>
      <text textAnchor="middle" y={r + 16} fill="#8b949e" fontSize={10}>
        {label}
      </text>
    </g>
  );
}
