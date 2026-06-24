import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { probBarPalette } from "../../theme/vizColors";
import { C, abs2 } from "../../engine/complex";

interface Props {
  labels: string[];
  amplitudes: C[];
  colorblind?: boolean;
}

export function ProbabilityBars({ labels, amplitudes, colorblind }: Props) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const probs = amplitudes.map((a) => abs2(a));
    const width = ref.current.clientWidth || 280;
    const height = 120;
    const margin = { top: 8, right: 8, bottom: 28, left: 36 };
    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    const x = d3.scaleBand().domain(labels).range([margin.left, width - margin.right]).padding(0.25);
    const y = d3.scaleLinear().domain([0, 1]).range([height - margin.bottom, margin.top]);
    const palette = probBarPalette(!!colorblind);

    svg
      .append("g")
      .selectAll("rect")
      .data(probs)
      .join("rect")
      .attr("x", (_, i) => x(labels[i]) ?? 0)
      .attr("y", (d) => y(d))
      .attr("width", x.bandwidth())
      .attr("height", (d) => y(0) - y(d))
      .attr("fill", (_, i) => palette[i % palette.length])
      .attr("rx", 4);

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickSize(0))
      .selectAll("text")
      .attr("fill", "#64748B")
      .style("font-size", "11px");

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format(".0%")))
      .selectAll("text")
      .attr("fill", "#64748B");
  }, [labels, amplitudes, colorblind]);

  return (
    <svg ref={ref} className="h-[120px] w-full" role="img" aria-label="Probability distribution bar chart" />
  );
}
