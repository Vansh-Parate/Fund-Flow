"use client";

import { useMemo, useState } from "react";

import { AccountDrawer } from "../components/dashboard/AccountDrawer";
import { AlertTable } from "../components/dashboard/AlertTable";
import { FilterChips } from "../components/dashboard/FilterChips";
import { KPIStrip } from "../components/dashboard/KPIStrip";
import { PatternBreakdown } from "../components/dashboard/PatternBreakdown";
import { ScoreDistChart } from "../components/dashboard/ScoreDistChart";
import { Topbar } from "../components/dashboard/Topbar";
import { useAccountDetail } from "../hooks/useAccountDetail";
import { useAlerts } from "../hooks/useAlerts";
import { useClock } from "../hooks/useClock";
import { API_BASE, apiPost } from "../lib/api";

export default function DashboardPage() {
  const clockTime = useClock();
  const { activeFilter, setActiveFilter, filteredAlerts, byId } = useAlerts();

  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [reportBusy, setReportBusy] = useState<boolean>(false);

  const selectedAccount = useMemo(() => {
    if (!selectedAccountId) return null;
    return byId.get(selectedAccountId) ?? null;
  }, [byId, selectedAccountId]);

  const { shapReason } = useAccountDetail(selectedAccount);

  return (
    <div className="flex flex-col h-screen bg-[var(--page-bg)]">
      <Topbar
        clockTime={clockTime}
        reportBusy={reportBusy}
        onGenerateReport={async () => {
          const accountId = selectedAccountId ?? filteredAlerts[0]?.id ?? null;
          if (!accountId || reportBusy) return;
          try {
            setReportBusy(true);
            await apiPost<{ account_id: number; path: string }>(`/api/reports/generate/${accountId}`);
            window.open(`${API_BASE}/api/reports/${accountId}/download`, "_blank", "noopener,noreferrer");
          } catch (e) {
            console.error(e);
            window.alert("Failed to generate report. Check backend logs.");
          } finally {
            setReportBusy(false);
          }
        }}
      />
      <main className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
        <div>
          <h1 className="text-[20px] font-medium text-[var(--text-primary)] mb-1">
            Fund Flow Intelligence
          </h1>
          <p className="mono text-[11px] text-[var(--text-muted)]">
            10,000 accounts · LightGBM v4 · Last run: 17 Mar 2026 09:41 IST
          </p>
        </div>

        <KPIStrip />

        <div className="pt-2">
          <FilterChips activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        </div>

        <AccountDrawer
          account={selectedAccount}
          shapReason={shapReason}
          open={drawerOpen}
          onClose={() => {
            setDrawerOpen(false);
            setSelectedAccountId(null);
          }}
        />

        <AlertTable
          alerts={filteredAlerts}
          selectedId={selectedAccountId}
          onSelect={(id) => {
            setSelectedAccountId(id);
            setDrawerOpen(true);
          }}
        />

        <div id="charts" className="grid grid-cols-2 gap-4">
          <ScoreDistChart />
          <PatternBreakdown />
        </div>
      </main>
    </div>
  );
}

