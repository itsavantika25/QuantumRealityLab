import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { CHSH_OPTIMAL_ANGLES, chshExpectation, bellState } from "../../engine/quantum";
import { runChshMonteCarlo } from "../../engine/chshMonteCarlo";
import { useMathPanelStore } from "../../store/mathPanelStore";
import { useLabStore } from "../../store/labStore";
import { vizColor } from "../../theme/vizColors";

export function BellExperiment() {
  const [a, setA] = useState<number>(CHSH_OPTIMAL_ANGLES[0]);
  const [ap, setAp] = useState<number>(CHSH_OPTIMAL_ANGLES[1]);
  const [b, setB] = useState<number>(CHSH_OPTIMAL_ANGLES[2]);
  const [bp, setBp] = useState<number>(CHSH_OPTIMAL_ANGLES[3]);
  const [trials, setTrials] = useState(0);
  const [mcS, setMcS] = useState(0);
  const chartRef = useRef<SVGSVGElement>(null);
  const setPanel = useMathPanelStore((s) => s.setPanel);
  const colorblind = useLabStore((s) => s.colorblindMode);

  const analytic = chshExpectation(bellState(), a, ap, b, bp);

  useEffect(() => {
    setPanel({
      title: "CHSH",
      equation: "S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′)  ·  |S| ≤ 2 classical, 2√2 quantum",
    });
  }, [analytic, mcS, trials, setPanel]);

  useEffect(() => {
    if (!chartRef.current) return;
    const w = chartRef.current.clientWidth || 280;
    const h = 120;
    const svg = d3.select(chartRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${w} ${h}`);
    const data = [
      { label: "Classical", value: 2, c: vizColor("classical", colorblind) },
      { label: "|S| sample", value: Math.abs(mcS), c: vizColor("sample", colorblind) },
      { label: "Quantum max", value: 2 * Math.SQRT2, c: vizColor("quantumMax", colorblind) },
    ];
    const x = d3.scaleBand().domain(data.map((d) => d.label)).range([30, w - 8]).padding(0.25);
    const y = d3.scaleLinear().domain([0, 3.2]).range([h - 24, 8]);
    svg.selectAll("rect").data(data).join("rect")
      .attr("x", (d) => x(d.label) ?? 0).attr("y", (d) => y(d.value))
      .attr("width", x.bandwidth()).attr("height", (d) => y(0) - y(d.value)).attr("fill", (d) => d.c).attr("rx", 3);
  }, [mcS, colorblind]);

  const run = (n: number) => {
    const r = runChshMonteCarlo(Math.floor(n / 4), a, ap, b, bp);
    setTrials((t) => t + n);
    setMcS(r.s);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div>
        <h2 className="mb-3 text-sm font-medium">Bell Inequality (CHSH)</h2>
        <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
          {([["a", a, setA], ["a′", ap, setAp], ["b", b, setB], ["b′", bp, setBp]] as const).map(([lbl, val, set]) => (
            <label key={lbl} className="text-lab-muted">
              {lbl}
              <input type="number" step={0.1} value={val} onChange={(e) => set(+e.target.value)} className="lab-select mt-1 w-full" />
            </label>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-secondary text-xs" onClick={() => { setA(0); setAp(Math.PI/2); setB(Math.PI/4); setBp(3*Math.PI/4); }}>Optimal angles</button>
          <button type="button" className="btn-primary text-xs" onClick={() => run(4000)}>Run 4000 trials</button>
        </div>
        <p className="mt-4 font-mono text-lg text-lab-primary">
          S = {mcS.toFixed(4)}
          <span className="ml-2 text-xs text-lab-muted">analytic {analytic.s.toFixed(4)}</span>
        </p>
      </div>
      <div>
        <p className="panel-title mb-2">Classical vs quantum</p>
        <svg ref={chartRef} className="h-[120px] w-full" />
        <p className="mt-2 font-mono text-[10px] text-lab-muted">Trials: {trials} · Joint A⊗B measurement via Born rule</p>
      </div>
    </div>
  );
}
