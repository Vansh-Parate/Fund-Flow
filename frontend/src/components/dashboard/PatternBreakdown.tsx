"use client";

import { useMemo } from "react";

type Row = { label: string; value: number; opacity: number };

export function PatternBreakdown() {
  const rows = useMemo<Row[]>(
    () => [
      { label: "Structuring", value: 496, opacity: 1.0 },
      { label: "Layering", value: 380, opacity: 0.8 },
      { label: "Round-tripping", value: 349, opacity: 0.62 },
      { label: "Dormant Activation", value: 241, opacity: 0.45 },
    ],
    []
  );

  const total = rows.reduce((a, b) => a + b.value, 0);
  const max = Math.max(...rows.map((r) => r.value));

  return (
    <div id="patterns" className="card">
      <div className="text-[10px] uppercase tracking-[0.12em] font-medium text-[var(--text-muted)] mb-3">
        Pattern breakdown
      </div>

      <div className="flex flex-col gap-2.5">
        {rows.map((r) => {
          const pct = total > 0 ? (r.value / total) * 100 : 0;
          const w = max > 0 ? (r.value / max) * 100 : 0;
          return (
            <div key={r.label} className="flex items-center gap-3">
              <div className="w-[130px] text-[13px] text-[var(--text-primary)]">{r.label}</div>
              <div className="flex-1 h-[10px] rounded-[6px] overflow-hidden bg-[var(--surface)]">
                <div
                  className="h-full rounded-[6px]"
                  style={{ width: `${w}%`, background: `rgba(194, 65, 12, ${r.opacity})` }}
                />
              </div>
              <div className="w-[110px] flex items-baseline justify-end gap-2">
                <div className="mono text-[12px] text-[var(--text-secondary)]">{r.value.toLocaleString("en-IN")}</div>
                <div className="mono text-[11px] text-[var(--text-muted)]">{pct.toFixed(0)}%</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

