"use client";

import { useMemo } from "react";

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r: number, g: number, b: number) {
  const to = (v: number) => v.toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function mix(c1: string, c2: string, t: number) {
  const a = hexToRgb(c1);
  const b = hexToRgb(c2);
  return rgbToHex(Math.round(lerp(a.r, b.r, t)), Math.round(lerp(a.g, b.g, t)), Math.round(lerp(a.b, b.b, t)));
}

function riskColor(score: number): string {
  const s = Math.max(0, Math.min(1, score));
  if (s < 0.25) return mix("#EEF2FF", "#C7D2FE", s / 0.25);
  if (s < 0.5) return mix("#C7D2FE", "#818CF8", (s - 0.25) / 0.25);
  if (s < 0.75) return mix("#818CF8", "#4338CA", (s - 0.5) / 0.25);
  return mix("#4338CA", "#C8302A", (s - 0.75) / 0.25);
}

export function RiskHeatmap() {
  const heatData = useMemo(() => {
    const HIGH_RISK_CELLS = [14, 47, 55, 60, 70, 71, 72, 77, 83, 88, 92, 93, 94, 95, 98];
    return Array.from({ length: 100 }, (_, i) => {
      if (HIGH_RISK_CELLS.includes(i)) return 0.85 + (i % 3) * 0.05;
      if (i % 7 === 0) return 0.45 + (i % 5) * 0.06;
      if (i % 11 === 0) return 0.3 + (i % 4) * 0.04;
      return 0.05 + (i % 6) * 0.025;
    });
  }, []);

  return (
    <div className="bg-white border border-[#E4E6ED] rounded-[8px] shadow-card p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8]">
          ACCOUNT RISK DENSITY
        </div>
        <div className="font-mono text-[9px] text-[#CBD5E1]">
          darker = higher avg fraud score in segment
        </div>
      </div>

      <div className="grid grid-cols-10 gap-[2px]">
        {heatData.map((v, i) => (
          <div
            key={i}
            className="h-[14px] rounded-[2px]"
            style={{ background: riskColor(v) }}
          />
        ))}
      </div>

      <div className="flex items-center gap-4 mt-2">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 border border-[#E4E6ED]" style={{ background: "#EEF2FF" }} />
          <div className="font-mono text-[9px] text-[#475569]">Low</div>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2" style={{ background: "#818CF8" }} />
          <div className="font-mono text-[9px] text-[#475569]">Medium</div>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2" style={{ background: "#4338CA" }} />
          <div className="font-mono text-[9px] text-[#475569]">High</div>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2" style={{ background: "#C8302A" }} />
          <div className="font-mono text-[9px] text-[#475569]">Extreme</div>
        </div>
      </div>
    </div>
  );
}

