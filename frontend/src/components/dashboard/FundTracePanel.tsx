"use client";

import type { AlertRow } from "../../lib/types";
import { TRACES } from "../../lib/demoData";

const DOT_COLORS = ["#C8302A", "#D97706", "#4338CA", "#0F766E", "#2563EB"];

export function FundTracePanel({ account }: { account: AlertRow | null }) {
  if (!account) {
    return (
      <div className="bg-white border border-[#E4E6ED] rounded-[8px] shadow-card p-4">
        <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8] mb-2">
          FUND TRACE
        </div>
        <div className="h-[120px] flex items-center justify-center font-mono text-[11px] text-[#CBD5E1]">
          ← Select an account to trace fund flow
        </div>
      </div>
    );
  }

  const lines =
    TRACES[account.id] ?? [
      `ACC-??? → ACC-${account.id}  ₹—   —   —`,
      `ACC-${account.id} → ACC-??? ₹—   —   —`,
    ];

  return (
    <div className="bg-white border border-[#E4E6ED] rounded-[8px] shadow-card p-4">
      <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8] mb-2">
        FUND TRACE
      </div>

      <div className="flex flex-col">
        {lines.map((line, idx) => {
          const color = DOT_COLORS[idx % DOT_COLORS.length];
          const isLast = idx === lines.length - 1;
          return (
            <div key={idx} className="relative">
              <div className="flex items-center gap-2 py-[7px]">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                <div className="font-mono text-[11px] text-[#0F172A] flex-1">
                  {line}
                </div>
                <div className="font-mono text-[10px] text-[#94A3B8] flex-shrink-0">
                  {""}
                </div>
              </div>
              {!isLast ? (
                <div
                  className="absolute left-[3.5px] top-[26px] w-[1px] h-4"
                  style={{ background: "#E4E6ED" }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

