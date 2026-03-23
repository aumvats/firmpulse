export interface ThresholdBand {
  label: string;
  healthyMin: number;
  warningMin: number;
  criticalBelow: number;
  inverse?: boolean; // true = lower is better (e.g., debt-to-equity)
}

export const THRESHOLDS: Record<string, ThresholdBand> = {
  currentRatio: {
    label: "Healthy: > 1.5x",
    healthyMin: 1.5,
    warningMin: 1.0,
    criticalBelow: 0.5,
  },
  debtToEquity: {
    label: "Healthy: < 1.0x",
    healthyMin: 1.0,
    warningMin: 1.5,
    criticalBelow: 3.0,
    inverse: true,
  },
  revenueGrowthYoY: {
    label: "Healthy: > 5%",
    healthyMin: 0.05,
    warningMin: 0,
    criticalBelow: -0.1,
  },
  netProfitMargin: {
    label: "Healthy: > 5%",
    healthyMin: 0.05,
    warningMin: 0,
    criticalBelow: -0.05,
  },
  quickRatio: {
    label: "Healthy: > 1.0x",
    healthyMin: 1.0,
    warningMin: 0.5,
    criticalBelow: 0.3,
  },
  returnOnEquity: {
    label: "Healthy: > 10%",
    healthyMin: 0.1,
    warningMin: 0,
    criticalBelow: -0.1,
  },
};

// Convert a raw ratio value to a 0–100 sub-score
export function ratioToSubScore(ratioName: string, value: number | null): number {
  if (value === null || value === undefined || isNaN(value)) return 50; // neutral if missing

  switch (ratioName) {
    case "currentRatio":
      if (value >= 2.0) return 100;
      if (value >= 1.5) return 80;
      if (value >= 1.0) return 50;
      if (value >= 0.5) return 25;
      return 0;

    case "debtToEquity":
      if (value <= 0.5) return 100;
      if (value <= 1.0) return 80;
      if (value <= 1.5) return 60;
      if (value <= 3.0) return 30;
      return 0;

    case "revenueGrowthYoY":
      if (value >= 0.15) return 100;
      if (value >= 0.05) return 75;
      if (value >= 0) return 50;
      if (value >= -0.1) return 25;
      return 0;

    case "netProfitMargin":
      if (value >= 0.15) return 100;
      if (value >= 0.05) return 70;
      if (value >= 0) return 40;
      return 0;

    case "quickRatio":
      if (value >= 1.5) return 100;
      if (value >= 1.0) return 70;
      if (value >= 0.5) return 40;
      return 0;

    case "returnOnEquity":
      if (value >= 0.2) return 100;
      if (value >= 0.1) return 75;
      if (value >= 0) return 40;
      return 0;

    default:
      return 50;
  }
}

export function getStatus(subScore: number): "healthy" | "warning" | "critical" {
  if (subScore >= 60) return "healthy";
  if (subScore >= 30) return "warning";
  return "critical";
}
