import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

export interface TelemetryPoint {
  epoch: number;
  avgStability: number;
  creationEnergy: number;
  meshSync: number;
  synthCutoffHz: number;
  activeNodes: number;
}

interface TelemetryChartD3Props {
  data: TelemetryPoint[];
}

export const TelemetryChartD3: React.FC<TelemetryChartD3Props> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    const container = containerRef.current;
    if (!svgEl || !container) return;

    const totalWidth = Math.max(360, container.clientWidth || 680);
    const totalHeight = 210;
    const margin = { top: 14, right: 52, bottom: 26, left: 40 };
    const width = totalWidth - margin.left - margin.right;
    const height = totalHeight - margin.top - margin.bottom;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${totalWidth} ${totalHeight}`);

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    if (data.length === 0) {
      g.append("text")
        .attr("x", width / 2)
        .attr("y", height / 2)
        .attr("text-anchor", "middle")
        .attr("fill", "#64748b")
        .attr("font-size", "12px")
        .text("Collecting epoch telemetry...");
      return;
    }

    const minEpoch = data[0].epoch;
    const maxEpoch =
      data[data.length - 1].epoch > minEpoch
        ? data[data.length - 1].epoch
        : minEpoch + 1;

    const x = d3.scaleLinear().domain([minEpoch, maxEpoch]).range([0, width]);
    const yPct = d3.scaleLinear().domain([0, 100]).range([height, 0]);
    const yHz = d3.scaleLinear().domain([200, 1500]).range([height, 0]);

    // Gridlines
    g.append("g")
      .attr("class", "grid")
      .call(
        d3
          .axisLeft(yPct)
          .ticks(4)
          .tickSize(-width)
          .tickFormat(() => "")
      )
      .call((sel) => sel.select(".domain").remove())
      .call((sel) =>
        sel
          .selectAll("line")
          .attr("stroke", "rgba(51, 65, 85, 0.45)")
          .attr("stroke-dasharray", "2,3")
      );

    // X Axis (Epoch)
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat((d) => `E${Math.round(Number(d))}`))
      .call((sel) => sel.select(".domain").attr("stroke", "#334155"))
      .call((sel) => sel.selectAll("line").attr("stroke", "#334155"))
      .call((sel) =>
        sel
          .selectAll("text")
          .attr("fill", "#94a3b8")
          .attr("font-size", "10px")
          .attr("font-family", "'JetBrains Mono', monospace")
      );

    // Left Y Axis (%)
    g.append("g")
      .call(d3.axisLeft(yPct).ticks(4).tickFormat((d) => `${d}%`))
      .call((sel) => sel.select(".domain").attr("stroke", "#334155"))
      .call((sel) => sel.selectAll("line").attr("stroke", "#334155"))
      .call((sel) =>
        sel
          .selectAll("text")
          .attr("fill", "#94a3b8")
          .attr("font-size", "10px")
          .attr("font-family", "'JetBrains Mono', monospace")
      );

    // Right Y Axis (Hz)
    g.append("g")
      .attr("transform", `translate(${width},0)`)
      .call(d3.axisRight(yHz).ticks(4).tickFormat((d) => `${d}Hz`))
      .call((sel) => sel.select(".domain").attr("stroke", "#334155"))
      .call((sel) => sel.selectAll("line").attr("stroke", "#334155"))
      .call((sel) =>
        sel
          .selectAll("text")
          .attr("fill", "#c084fc")
          .attr("font-size", "10px")
          .attr("font-family", "'JetBrains Mono', monospace")
      );

    // Line generators
    const makePctLine = (getter: (d: TelemetryPoint) => number) =>
      d3
        .line<TelemetryPoint>()
        .x((d) => x(d.epoch))
        .y((d) => yPct(getter(d)))
        .curve(d3.curveMonotoneX);

    const hzLine = d3
      .line<TelemetryPoint>()
      .x((d) => x(d.epoch))
      .y((d) => yHz(Math.max(200, Math.min(1500, d.synthCutoffHz))))
      .curve(d3.curveMonotoneX);

    const series: {
      path: string | null;
      color: string;
      width: number;
      dashed?: boolean;
    }[] = [
      {
        path: makePctLine((d) => d.creationEnergy)(data),
        color: "#fbbf24",
        width: 1.6,
        dashed: true,
      },
      {
        path: makePctLine((d) => d.meshSync)(data),
        color: "#22d3ee",
        width: 1.6,
        dashed: true,
      },
      {
        path: makePctLine((d) => d.avgStability)(data),
        color: "#38bdf8",
        width: 2.2,
      },
      {
        path: hzLine(data),
        color: "#c084fc",
        width: 2.0,
      },
    ];

    for (const s of series) {
      if (!s.path) continue;
      const p = g
        .append("path")
        .attr("fill", "none")
        .attr("stroke", s.color)
        .attr("stroke-width", s.width)
        .attr("d", s.path);
      if (s.dashed) {
        p.attr("stroke-dasharray", "4,3").attr("opacity", 0.75);
      }
    }
  }, [data]);

  const latest = data[data.length - 1];

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">
            Real-Time Telemetry &amp; Synth Frequency Shifts (D3)
          </h3>
          <p className="text-[11px] text-slate-400">
            Rolling 60-epoch trace of simulation stability, energy, mesh sync, and audio filter frequency
          </p>
        </div>

        {latest && (
          <div className="flex flex-wrap gap-3 text-[11px] font-mono-code">
            <span className="text-sky-400">
              Stab: {latest.avgStability.toFixed(1)}%
            </span>
            <span className="text-amber-300">
              Energy: {Math.round(latest.creationEnergy)}%
            </span>
            <span className="text-cyan-300">
              Sync: {Math.round(latest.meshSync)}%
            </span>
            <span className="text-purple-400">
              Synth: {Math.round(latest.synthCutoffHz)} Hz
            </span>
          </div>
        )}
      </div>

      <div ref={containerRef} className="w-full">
        <svg ref={svgRef} className="w-full h-[210px] overflow-visible" />
      </div>

      <div className="flex flex-wrap gap-4 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-sky-400 inline-block" /> Avg Stability (%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-amber-400 inline-block" /> Creation Energy (%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-cyan-400 inline-block" /> Mesh Sync (%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-purple-400 inline-block" /> Synth Cutoff (Hz)
        </span>
      </div>
    </div>
  );
};
