"use client";

import type { AlertRow } from "../../lib/types";
import { TRACES } from "../../lib/demoData";

function DocIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
      <path
        d="M4 1.8h4l2 2v8.4A1.8 1.8 0 0 1 8.2 14H4A1.8 1.8 0 0 1 2.2 12.2V3.6A1.8 1.8 0 0 1 4 1.8Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 1.8v2h2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.2 6h5.6M4.2 8.4h5.6M4.2 10.8h3.6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DrawerStat({ label, value, valueClassName = "" }: { label: string; value: string; valueClassName?: string }) {
  return (
    <div className="drawer-stat">
      <div className="drawer-stat-label">{label}</div>
      <div className={"drawer-stat-value " + valueClassName}>{value}</div>
    </div>
  );
}

function ShapImpact({
  name,
  impact,
  direction,
}: {
  name: string;
  impact: number;
  direction: "up" | "down" | "none";
}) {
  const clamped = Math.max(0, Math.min(1, impact));
  const width = Math.round(clamped * 100);
  const fillClass = direction === "up" ? "fraud-push" : direction === "down" ? "fraud-suppress" : "";

  return (
    <div className="flex items-center gap-3 h-[36px]">
      <div className="flex-1 min-w-0 text-[12px] text-[var(--text-secondary)] truncate">{name}</div>
      <div className="shap-bar-track">
        <div className={"shap-bar-fill " + fillClass} style={{ width: `${width}px`, height: 6, background: direction === "none" ? "var(--border)" : undefined }} />
      </div>
      <div className="mono text-[12px] text-[var(--text-secondary)] w-[44px] text-right">{clamped.toFixed(2)}</div>
    </div>
  );
}

function TraceTimeline({ lines }: { lines: string[] }) {
  return (
    <div className="mt-3">
      {lines.map((line, idx) => {
        const isLast = idx === lines.length - 1;
        const match = line.match(/₹[^\\s]+/);
        const amount = match ? match[0] : "₹—";
        const parts = line.split(/\s{2,}/);
        const route = parts[0] ?? line;
        const meta = parts.slice(2).join(" · ");

        return (
          <div key={idx} className="relative pl-6 py-2">
            <div
              className="absolute left-0 top-[14px] w-3 h-3 rounded-full"
              style={{ background: "var(--surface)", border: `1px solid var(--border)` }}
            />
            {!isLast ? (
              <div className="absolute left-[5px] top-[26px] w-[1px] h-8" style={{ background: "var(--border)" }} />
            ) : null}

            <div className="flex items-center gap-3">
              <div className="mono text-[12px] text-[var(--text-primary)] truncate">{route}</div>
              <div className="ml-auto mono text-[12px] text-[var(--text-primary)]">{amount}</div>
            </div>
            <div className="mono text-[11px] text-[var(--text-muted)] mt-0.5">{meta}</div>
          </div>
        );
      })}
    </div>
  );
}

export function AccountDrawer({
  account,
  shapReason,
  open,
  onClose,
}: {
  account: AlertRow | null;
  shapReason: string;
  open: boolean;
  onClose: () => void;
}) {
  const accountId = account?.id ?? null;
  const score = account?.score ?? 0;
  const pattern = account?.pattern ?? "";
  const lines =
    account && accountId != null
      ? TRACES[accountId] ?? [`ACC-??? → ACC-${accountId}  ₹—  —  —`, `ACC-${accountId} → ACC-???  ₹—  —  —`]
      : [];

  const shapRows = account
    ? [
        { name: "total_sent", impact: Math.min(account.totalSent / 100000, 1), direction: "up" as const },
        { name: "tx_sent", impact: Math.min(account.txSent / 200, 1), direction: "up" as const },
        { name: "avg_tx_gap", impact: Math.max(0, 1 - account.avgGap / 28), direction: "down" as const },
        { name: "cycle_alerts", impact: Math.min(account.cycle / 10, 1), direction: account.cycle > 0 ? ("up" as const) : ("none" as const) },
        { name: "init_balance", impact: Math.min(account.bal / 600, 1), direction: "down" as const },
      ]
    : [];

  return (
    <div
      className={
        "transition-all duration-200 overflow-hidden " +
        (open && account ? "max-h-[950px] opacity-100" : "max-h-0 opacity-0")
      }
    >
      {account ? (
        <div className="drawer mb-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)] mb-1">
                Selected account
              </div>
              <div className="mono text-[20px] font-medium text-[var(--text-primary)]">{`ACC-${account.id}`}</div>
              <div className="text-[13px] text-[var(--text-secondary)] mt-1 truncate">
                {shapReason
                  ? `Flagged due to ${shapReason}.`
                  : `Flagged for ${pattern.toLowerCase()} behavior with elevated risk signals.`}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                className="flex items-center gap-2 px-3 py-[6px] rounded-[8px] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors mono text-[11px] text-[var(--text-primary)]"
                onClick={() =>
                  globalThis.sendPrompt?.(
                    `Generate FIU STR evidence package for ${accountId} — fraud score ${score}, pattern: ${pattern}, cycle alerts: ${account.cycle}, total sent: ₹${account.totalSent}`
                  )
                }
              >
                <DocIcon />
                <span>Evidence pack</span>
              </button>
              <button
                className="px-[10px] py-[6px] rounded-[8px] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors mono text-[11px] text-[var(--text-secondary)]"
                onClick={onClose}
                aria-label="Close drawer"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3 mt-5">
            <DrawerStat label="Fraud score" value={score.toFixed(2)} valueClassName="risk" />
            <DrawerStat label="Tx sent" value={account.txSent.toLocaleString("en-IN")} />
            <DrawerStat label="Total sent" value={`₹${account.totalSent.toLocaleString("en-IN")}`} />
            <DrawerStat label="Cycle alerts" value={account.cycle > 0 ? account.cycle.toLocaleString("en-IN") : "—"} />
            <DrawerStat label="Avg tx gap" value={`${account.avgGap.toFixed(2)}h`} />
            <DrawerStat label="Init balance" value={`₹${account.bal.toLocaleString("en-IN")}`} />
          </div>

          <div className="grid grid-cols-[1fr_420px] gap-6 mt-6">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Narrative summary
              </div>
              <div className="text-[13px] text-[var(--text-secondary)] mt-2">
                {shapReason
                  ? `This account was flagged because ${shapReason}, consistent with ${pattern.toLowerCase()} signals.`
                  : `This account shows elevated risk signals consistent with ${pattern.toLowerCase()} behavior.`}
              </div>

              <div className="mt-5">
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  Fund flow trace
                </div>
                <TraceTimeline lines={lines} />
              </div>
            </div>

            <div>
              <div className="flex items-end justify-between">
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  SHAP impact
                </div>
                <div className="mono text-[11px] text-[var(--text-muted)]">selected</div>
              </div>
              <div className="mt-3">
                {shapRows.map((r) => (
                  <ShapImpact key={r.name} {...r} />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

