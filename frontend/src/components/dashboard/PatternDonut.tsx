"use client";

import { Chart, type ChartConfiguration } from "chart.js/auto";
import { useEffect, useMemo, useRef } from "react";

export function PatternDonut() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  const data = useMemo(
    () => ({
      labels: ["Structuring", "Layering", "Round-tripping", "Dormant Activation"],
      values: [496, 380, 349, 241, 163],
      colors: ["#D97706", "#4338CA", "#C8302A", "#2563EB", "#0F766E"],
    }),
    []
  );

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    const cfg: ChartConfiguration<"doughnut"> = {
      type: "doughnut",
      data: {
        labels: data.labels,
        datasets: [
          {
            data: data.values,
            backgroundColor: data.colors,
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "65%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (v) => `${v.label}: ${v.raw}`,
            },
          },
        },
      },
    };

    chartRef.current = new Chart(canvasRef.current, cfg);
    return () => chartRef.current?.destroy();
  }, [data]);

  const total = data.values.reduce((a, b) => a + b, 0);

  return (
    <div className="bg-white border border-[#E4E6ED] rounded-[8px] shadow-card p-4">
      <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8] mb-2">
        PATTERN MIX
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-[110px] h-[110px] flex-shrink-0">
          <canvas ref={canvasRef} />
        </div>

        <div className="flex-1">
          {data.labels.map((label, i) => {
            const v = data.values[i] ?? 0;
            const pct = Math.round((v / total) * 100);
            return (
              <div key={label} className="flex items-center gap-2 mb-1.5">
                <div
                  className="w-2 h-2 rounded-[2px]"
                  style={{ background: data.colors[i] }}
                />
                <div className="font-mono text-[10px] text-[#475569]">{label}</div>
                <div className="ml-auto font-mono text-[10px] text-[#0F172A]">
                  {pct}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

