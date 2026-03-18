"use client";

type Props = {
  clockTime: string;
  onGenerateReport: () => void;
  reportBusy?: boolean;
};

function LiveBadge() {
  return (
    <div className="badge-live flex items-center gap-2">
      <span className="relative pl-3">
        <span
          className="absolute left-0 top-[4px] w-2 h-2 rounded-full"
          style={{ background: "var(--risk-low)" }}
        />
        LIVE
      </span>
    </div>
  );
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M5 3h6v6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 3L3 11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Topbar({ clockTime, onGenerateReport, reportBusy }: Props) {
  return (
    <div className="topbar h-14 sticky top-0 z-10">
      <div className="h-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-baseline gap-2">
            <div className="text-[15px] font-medium text-[var(--text-primary)]">
              FundFlow
            </div>
            <div className="mono text-[12px] text-[var(--text-dim)]">/</div>
            <div className="text-[12px] text-[var(--text-secondary)]">
              Intelligence Dashboard
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-5">
            <a className="nav-link active" href="#alerts">
              Alerts
            </a>
            <a className="nav-link" href="#charts">
              Charts
            </a>
            <a className="nav-link" href="#patterns">
              Patterns
            </a>
            <a className="nav-link" href="#reports">
              Reports
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <LiveBadge />
          <div className="mono text-[11px] text-[var(--text-muted)]">{clockTime}</div>
          <button
            className="flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors text-[11px] text-[var(--text-primary)] disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={onGenerateReport}
            disabled={!!reportBusy}
          >
            <span>{reportBusy ? "Generating…" : "Generate report"}</span>
            <ArrowIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

