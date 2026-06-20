interface Props {
  label?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  display?: string;
}

export function LabSlider({ label, min, max, step, value, onChange, display }: Props) {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;

  return (
    <label className="flex flex-col gap-1.5 font-mono text-[10px] text-lab-muted">
      {label && <span>{label}</span>}
      <div className="flex items-center gap-3">
        <input
          type="range"
          className="lab-slider flex-1"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          style={{ ["--pct" as string]: `${pct}%` }}
        />
        {display !== undefined && (
          <span className="w-14 shrink-0 text-right tabular-nums text-lab-primary">{display}</span>
        )}
      </div>
    </label>
  );
}
