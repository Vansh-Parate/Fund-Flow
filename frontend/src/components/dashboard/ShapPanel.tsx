"use client";

import type { AlertRow } from "../../lib/types";
import { Pill } from "../ui/Pill";

function featureRow({
  name,
  impact,
  direction,
}: {
  name: string;
  impact: number;
  direction: "up" | "down" | "none";
}) {
  const clamped = Math.max(0, Math.min(1, impact));
  const width = clamped * 80;
  const fill =
    direction === "up" ? "#C8302A" : direction === "down" ? "#0F766E" : "#CBD5E1";
  const arrow = direction === "up" ? "↑" : direction === "down" ? "↓" : "—";
  const arrowColor =
    direction === "up" ? "#C8302A" : direction === "down" ? "#0F766E" : "#CBD5E1";

  return (
    <div className="flex items-center gap-2 py-[6px] border-b border-[#F0F1F5]">
      <div className="flex-1 min-w-0 font-mono text-[11px] text-[#475569] truncate">
        {name}
      </div>
      <div className="w-[80px] h-[6px] bg-[#F0F1F5] rounded-[3px] flex-shrink-0">
        <div
          className="h-[6px] rounded-[3px]"
          style={{ width: `${width}px`, background: fill }}
        />
      </div>
      <div
        className="w-[12px] text-center font-mono text-[11px] flex-shrink-0"
        style={{ color: arrowColor }}
      >
        {arrow}
      </div>
    </div>
  );
}

export function ShapPanel({ account }: { account: AlertRow | null }) {
  const rows = account
    ? [
        {
          name: "total_sent",
          impact: Math.min(account.totalSent / 100000, 1),
          direction: "up" as const,
        },
        {
          name: "tx_sent",
          impact: Math.min(account.txSent / 200, 1),
          direction: "up" as const,
        },
        {
          name: "avg_tx_gap",
          impact: Math.max(0, 1 - account.avgGap / 28),
          direction: "down" as const,
        },
        {
          name: "cycle_alerts",
          impact: Math.min(account.cycle / 10, 1),
          direction: account.cycle > 0 ? ("up" as const) : ("none" as const),
        },
        {
          name: "INIT_BALANCE",
          impact: Math.min(account.bal / 600, 1),
          direction: "down" as const,
        },
      ]
    : [];

  return (
    <div className="bg-white border border-[#E4E6ED] rounded-[8px] shadow-card p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8]">
          SHAP FEATURE IMPACT
        </div>
        <Pill className="bg-indigo-bg border-indigo-border text-indigo font-mono text-[9px]">
          SELECTED
        </Pill>
      </div>

      {!account ? (
        <div className="h-[120px] flex items-center justify-center font-mono text-[11px] text-[#CBD5E1]">
          ← Select an account to view SHAP feature impacts
        </div>
      ) : (
        <div>
          {rows.map((r) => (
            <div key={r.name}>{featureRow(r)}</div>
          ))}
        </div>
      )}
    </div>
  );
}

