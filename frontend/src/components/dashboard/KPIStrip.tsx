"use client";

export function KPIStrip() {
  return (
    <div className="grid grid-cols-4 gap-8">
      <div>
        <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)] mb-1">
          High Risk
        </div>
        <div className="text-[36px] leading-none font-light" style={{ color: "var(--risk-high)" }}>
          {(1527).toLocaleString("en-IN")}
        </div>
        <div className="text-[12px] text-[var(--text-secondary)] mt-1">↑ 12.3% today</div>
      </div>

      <div>
        <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)] mb-1">
          Active Alerts
        </div>
        <div className="text-[36px] leading-none font-light" style={{ color: "var(--risk-medium)" }}>
          {(890).toLocaleString("en-IN")}
        </div>
        <div className="text-[12px] text-[var(--text-secondary)] mt-1">medium risk tier</div>
      </div>

      <div>
        <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)] mb-1">
          Cycle Alerts
        </div>
        <div className="text-[36px] leading-none font-light text-[var(--text-primary)]">
          {(860).toLocaleString("en-IN")}
        </div>
        <div className="text-[12px] text-[var(--text-secondary)] mt-1">round-trip candidates</div>
      </div>

      <div>
        <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)] mb-1">
          ML Avg Score
        </div>
        <div className="text-[36px] leading-none font-light text-[var(--text-primary)]">{(0.77).toFixed(3)}</div>
        <div className="text-[12px] text-[var(--text-secondary)] mt-1">across 10K accts</div>
      </div>
    </div>
  );
}

