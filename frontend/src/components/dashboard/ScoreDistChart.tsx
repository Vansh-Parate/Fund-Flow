"use client";

import { Chart, type ChartConfiguration } from "chart.js/auto";
import { useEffect, useRef } from "react";

export function ScoreDistChart() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    const labels = [
      "0–0.1",
      "0.1–0.2",
      "0.2–0.3",
      "0.3–0.4",
      "0.4–0.5",
      "0.5–0.6",
      "0.6–0.7",
      "0.7–0.8",
      "0.8–0.9",
      "0.9–1.0",
    ];
    const data = [1907, 2943, 2102, 676, 112, 102, 205, 312, 372, 638];

    const thresholdIndex = labels.findIndex((l) => l.startsWith("0.6"));

    const thresholdPlugin = {
      id: "thresholdLine",
      afterDatasetsDraw(chart: Chart) {
        if (thresholdIndex < 0) return;
        const { ctx, chartArea, scales } = chart;
        const x = (scales.x as any).getPixelForTick(thresholdIndex);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#A8A29E";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, chartArea.top);
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#A8A29E";
        ctx.font = '10px "Geist Mono"';
        ctx.textAlign = "left";
        ctx.fillText("Investigation threshold", x + 6, chartArea.top + 12);
        ctx.restore();
      },
    };

    const cfg: ChartConfiguration<"line"> = {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            data,
            borderColor: "#C2410C",
            backgroundColor: "rgba(194, 65, 12, 0.06)",
            fill: true,
            pointRadius: 0,
            tension: 0.35,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (v) => ` ${Number(v.raw).toLocaleString("en-IN")} accounts`,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: "#A8A29E",
              font: { size: 9, family: "Geist Mono" },
              maxRotation: 45,
              autoSkip: false,
            },
            grid: { color: "rgba(226, 223, 216, 0.6)" },
          },
          y: {
            ticks: {
              color: "#A8A29E",
              font: { size: 9, family: "Geist Mono" },
            },
            grid: { color: "rgba(226, 223, 216, 0.6)" },
          },
        },
      },
      plugins: [thresholdPlugin as any],
    };

    chartRef.current = new Chart(canvasRef.current, cfg);
    return () => chartRef.current?.destroy();
  }, []);

  return (
    <div className="card">
      <div className="text-[10px] uppercase tracking-[0.12em] font-medium text-[var(--text-muted)] mb-2">
        Score distribution
      </div>
      <div className="relative w-full h-[180px]">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

