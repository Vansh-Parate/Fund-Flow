import { useMemo } from "react";

import type { AlertRow } from "../lib/types";
import { SHAP_MAP, TRACES } from "../lib/demoData";

export function useAccountDetail(account: AlertRow | null) {
  const shapReason = useMemo(() => {
    if (!account) return "";
    return SHAP_MAP[account.id] ?? "";
  }, [account]);

  const traceLines = useMemo(() => {
    if (!account) return [];
    return (
      TRACES[account.id] ?? [
        `ACC-??? → ACC-${account.id}  ₹—   —   —`,
        `ACC-${account.id} → ACC-??? ₹—   —   —`,
      ]
    );
  }, [account]);

  return { shapReason, traceLines };
}

