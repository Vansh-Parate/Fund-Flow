export type RiskTier = "HIGH" | "MEDIUM" | "LOW";

export type AlertRow = {
  id: number;
  score: number;
  pattern: string;
  cycle: number;
  txSent: number;
  totalSent: number;
  avgGap: number;
  bal: number;
  risk: RiskTier;
};

declare global {
  // Spec: sendPrompt is global, no import.
  // eslint-disable-next-line no-var
  var sendPrompt: (prompt: string) => void;
}

export {};

