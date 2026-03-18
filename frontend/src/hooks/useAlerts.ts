import { useMemo, useState } from "react";
import type { AlertRow } from "../lib/types";
import { ALERTS } from "../lib/demoData";

export function useAlerts() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filteredAlerts = useMemo(() => {
    if (activeFilter === "all") return ALERTS;
    return ALERTS.filter((a) => a.pattern === activeFilter);
  }, [activeFilter]);

  const byId = useMemo(() => {
    const m = new Map<number, AlertRow>();
    for (const a of ALERTS) m.set(a.id, a);
    return m;
  }, []);

  return { activeFilter, setActiveFilter, filteredAlerts, allAlerts: ALERTS, byId };
}

