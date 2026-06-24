import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { mziFringeCurve } from "../../engine/mziBatch";
import { vizColor } from "../../theme/vizColors";

interface Props {
  currentPhi: number;
  colorblind?: boolean;
}

export function InterferenceChart({ currentPhi, colorblind }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const curve = mziFringeCurve(120);
  const cb = !!colorblind;
  const d0Color = vizColor("d0", cb);
  const d1Color = vizColor("d1", cb);

  useEffect(() => {
    if (!ref.current) return;
    const width = ref.current.clientWidth || 280;
    const height = 140;
    const m = { top: 8, right: 8, bottom: 28, left: 36 };
    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    const x = d3.scaleLinear().domain([0, 2 * Math.PI]).range([m.left, width - m.right]);
    const y = d3.scaleLinear().domain([0, 1]).range([height - m.bottom, m.top]);

    const line = d3
      .line<{ phi: number; p0: number }>()
      .x((d) => x(d.phi))
      .y((d) => y(d.p0));

    const line1 = d3
      .line<{ phi: number; p1: number }>()
      .x((d) => x(d.phi))
      .y((d) => y(d.p1));

    svg.append("path").datum(curve).attr("fill", "none").attr("stroke", d0Color).attr("stroke-width", 1.5).attr("d", line);
    svg.append("path").datum(curve).attr("fill", "none").attr("stroke", d1Color).attr("stroke-width", 1.5).attr("d", line1);

    svg
      .append("line")
      .attr("x1", x(currentPhi))
      .attr("x2", x(currentPhi))
      .attr("y1", m.top)
      .attr("y2", height - m.bottom)
      .attr("stroke", vizColor("primary", cb))
      .attr("stroke-dasharray", "3,3")
      .attr("opacity", 0.7);

    svg
      .append("g")
      .attr("transform", `translate(0,${height - m.bottom})`)
      .call(d3.axisBottom(x).ticks(4).tickFormat((d) => `${(Number(d) / Math.PI).toFixed(1)}π`))
      .selectAll("text")
      .attr("fill", "#64748B")
      .style("font-size", "9px");

    svg
      .append("g")
      .attr("transform", `translate(${m.left},0)`)
      .call(d3.axisLeft(y).ticks(4).tickFormat(d3.format(".0%")))
      .selectAll("text")
      .attr("fill", "#64748B");
  }, [currentPhi, cb, d0Color, d1Color, curve]);

  return (
    <div>
      <h3 className="panel-title mb-2">Interference pattern</h3>
      <svg ref={ref} className="h-[140px] w-full" role="img" aria-label="Probability vs phase shift" />
      <div className="mt-1 flex gap-4 font-mono text-[10px] text-lab-muted">
        <span style={{ color: d0Color }}>— D₀</span>
        <span style={{ color: d1Color }}>— D₁</span>
      </div>
    </div>
  );
}
