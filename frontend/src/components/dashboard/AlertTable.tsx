"use client";

import type { AlertRow } from "../../lib/types";
import { Pill } from "../ui/Pill";

function scoreColor(score: number) {
  if (score > 0.6) return "#C2410C";
  if (score > 0.3) return "#B45309";
  return "#5C7A65";
}

function riskPill(risk: string) {
  if (risk === "HIGH") return "pill-high";
  if (risk === "MEDIUM") return "pill-medium";
  return "pill-low";
}

export function AlertTable({
  alerts,
  selectedId,
  onSelect,
}: {
  alerts: AlertRow[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  return (
    <div id="alerts" className="card overflow-hidden p-0">
      <table className="w-full border-collapse">
        <thead className="bg-[var(--surface)]">
          <tr>
            {[
              { label: "ACCOUNT", w: "w-[140px]" },
              { label: "RISK SCORE", w: "w-[160px]" },
              { label: "PATTERN", w: "w-[180px]" },
              { label: "STATUS", w: "w-[120px]" },
            ].map((c) => (
              <th
                key={c.label}
                className={
                  "px-4 py-3 text-left text-[10px] uppercase tracking-[0.12em] font-medium text-[var(--text-muted)] " +
                  c.w
                }
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
      </table>
      <div className="max-h-[360px] overflow-y-auto scroll-thin">
        <table className="w-full border-collapse">
          <tbody>
            {alerts.map((a) => {
              const isSelected = selectedId === a.id;
              const sc = scoreColor(a.score);
              const fillW = Math.max(0, Math.min(64, a.score * 64));
              return (
                <tr
                  key={a.id}
                  className={
                    "cursor-pointer " + (isSelected ? "selected" : "")
                  }
                  onClick={() => onSelect(a.id)}
                >
                  <td
                    className={
                      "px-4 h-[52px] align-middle " +
                      (isSelected ? "border-l-2 border-l-[var(--text-primary)] pl-[14px]" : "")
                    }
                  >
                    <div className="mono text-[12px] font-medium text-[var(--text-primary)]">{`ACC-${a.id}`}</div>
                  </td>
                  <td className="px-4 h-[52px] align-middle">
                    <div className="flex items-center gap-3">
                      <div className="mono text-[13px] font-medium w-[42px]" style={{ color: sc }}>
                        {a.score.toFixed(2)}
                      </div>
                      <div className="score-bar-track h-[6px] w-[64px]" style={{ background: "var(--border)" }}>
                        <div className="score-bar-fill" style={{ width: `${fillW}px`, background: sc, height: 6 }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 h-[52px] align-middle">
                    <Pill className="pill-pattern">{a.pattern}</Pill>
                  </td>
                  <td className="px-4 h-[52px] align-middle">
                    <Pill className={riskPill(a.risk)}>{a.risk}</Pill>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

