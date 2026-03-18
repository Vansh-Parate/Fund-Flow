import type { AlertRow } from "./types";

export const ALERTS: AlertRow[] = [
  { id: 476, score: 1.0, pattern: "Dormant Activation", cycle: 5, txSent: 185, totalSent: 104074, avgGap: 1.08, bal: 577.75, risk: "HIGH" },
  { id: 588, score: 1.0, pattern: "Dormant Activation", cycle: 5, txSent: 185, totalSent: 99735, avgGap: 1.08, bal: 553.73, risk: "HIGH" },
  { id: 774, score: 1.0, pattern: "Dormant Activation", cycle: 5, txSent: 125, totalSent: 14258, avgGap: 1.53, bal: 118.04, risk: "HIGH" },
  { id: 609, score: 1.0, pattern: "Structuring", cycle: 0, txSent: 124, totalSent: 15416, avgGap: 1.54, bal: 128.34, risk: "HIGH" },
  { id: 707, score: 1.0, pattern: "Fan-out", cycle: 0, txSent: 100, totalSent: 18775, avgGap: 1.92, bal: 187.75, risk: "HIGH" },
  { id: 113, score: 1.0, pattern: "Layering", cycle: 0, txSent: 45, totalSent: 2360, avgGap: 3.91, bal: 157.39, risk: "HIGH" },
  { id: 1203, score: 0.94, pattern: "Round-tripping", cycle: 5, txSent: 178, totalSent: 88211, avgGap: 1.09, bal: 521.4, risk: "HIGH" },
  { id: 2841, score: 0.91, pattern: "Layering", cycle: 5, txSent: 165, totalSent: 71483, avgGap: 1.12, bal: 489.2, risk: "HIGH" },
  { id: 3302, score: 0.88, pattern: "Structuring", cycle: 3, txSent: 142, totalSent: 62104, avgGap: 1.15, bal: 342.8, risk: "HIGH" },
  { id: 4456, score: 0.84, pattern: "Round-tripping", cycle: 5, txSent: 130, totalSent: 54230, avgGap: 1.23, bal: 298.1, risk: "HIGH" },
  { id: 5671, score: 0.76, pattern: "Fan-out", cycle: 2, txSent: 88, totalSent: 22100, avgGap: 2.1, bal: 215.5, risk: "HIGH" },
  { id: 6234, score: 0.72, pattern: "Layering", cycle: 1, txSent: 76, totalSent: 18430, avgGap: 2.45, bal: 189.9, risk: "HIGH" },
  { id: 7102, score: 0.68, pattern: "Structuring", cycle: 0, txSent: 62, totalSent: 14200, avgGap: 3.1, bal: 242.6, risk: "HIGH" },
  { id: 8043, score: 0.45, pattern: "Dormant Activation", cycle: 0, txSent: 34, totalSent: 8900, avgGap: 4.8, bal: 320.4, risk: "MEDIUM" },
  { id: 9187, score: 0.38, pattern: "Round-tripping", cycle: 1, txSent: 28, totalSent: 6240, avgGap: 5.2, bal: 278.8, risk: "MEDIUM" },
];

export const SHAP_MAP: Record<number, string> = {
  476: "high total_sent (↑), high cycle_alerts (↑), low avg_tx_gap (↓)",
  588: "high cycle_alerts (↑), high tx_sent (↑), low INIT_BALANCE (↓)",
  774: "high tx_sent (↑), low avg_tx_gap (↓), high cycle_alerts (↑)",
  609: "low avg_tx_gap (↓), high tx_received (↑), high total_sent (↑)",
  707: "high tx_sent (↑), high total_received (↑), high cycle_alerts (↑)",
  113: "high tx_sent (↑), low avg_tx_gap (↓), high cycle_alerts (↑)",
  1203: "high cycle_alerts (↑), high total_sent (↑), low avg_tx_gap (↓)",
  2841: "high tx_sent (↑), low avg_tx_gap (↓), high total_sent (↑)",
  3302: "low avg_tx_gap (↓), high cycle_alerts (↑), high total_sent (↑)",
  4456: "high cycle_alerts (↑), high tx_sent (↑), high total_sent (↑)",
  5671: "high tx_sent (↑), high total_sent (↑), low avg_tx_gap (↓)",
  6234: "high tx_sent (↑), low avg_tx_gap (↓), low INIT_BALANCE (↓)",
  7102: "low avg_tx_gap (↓), high total_sent (↑), high tx_received (↑)",
  8043: "high total_sent (↑), low avg_tx_gap (↓), high tx_received (↑)",
  9187: "high cycle_alerts (↑), low avg_tx_gap (↓), high tx_sent (↑)",
};

export const TRACES: Record<number, string[]> = {
  476: [
    "ACC-311 → ACC-476   ₹52,000   IMPS   09:14",
    "ACC-476 → ACC-8822  ₹48,500   NEFT   09:31",
    "ACC-8822 → ACC-476  ₹44,200   UPI    10:02",
    "ACC-476 → ACC-2031  ₹41,000   Wire   10:18",
  ],
  588: [
    "ACC-204 → ACC-588   ₹38,000   UPI    11:05",
    "ACC-588 → ACC-7741  ₹35,500   IMPS   11:22",
    "ACC-7741 → ACC-588  ₹32,000   NEFT   12:01",
  ],
  1203: [
    "ACC-091 → ACC-1203  ₹76,000   Wire   08:22",
    "ACC-1203 → ACC-5541 ₹72,300   NEFT   08:45",
    "ACC-5541 → ACC-1203 ₹68,100   IMPS   09:11",
    "ACC-1203 → ACC-3302 ₹64,400   UPI    09:33",
  ],
};

