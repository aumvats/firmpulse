import type { FMPRatios, FMPIncomeStatement } from "@/types/fmp";
import type { RiskScore, RatioScore, RiskLevel, RiskTrend } from "@/types/report";
import { THRESHOLDS, ratioToSubScore, getStatus } from "./thresholds";

const WEIGHTS: Record<string, number> = {
  currentRatio: 0.15,
  debtToEquity: 0.2,
  revenueGrowthYoY: 0.2,
  netProfitMargin: 0.15,
  quickRatio: 0.15,
  returnOnEquity: 0.15,
};

const RATIO_LABELS: Record<string, { label: string; unit: string }> = {
  currentRatio: { label: "Current Ratio", unit: "x" },
  debtToEquity: { label: "Debt-to-Equity", unit: "x" },
  revenueGrowthYoY: { label: "Revenue Growth (YoY)", unit: "%" },
  netProfitMargin: { label: "Net Profit Margin", unit: "%" },
  quickRatio: { label: "Quick Ratio", unit: "x" },
  returnOnEquity: { label: "Return on Equity", unit: "%" },
};

function calculateRevenueGrowth(statements: FMPIncomeStatement[]): number | null {
  if (statements.length < 5) return null;
  const latest = statements[0]?.revenue;
  // Compare to same quarter last year (4 quarters ago)
  const yearAgo = statements[4]?.revenue;
  if (!latest || !yearAgo || yearAgo === 0) return null;
  return (latest - yearAgo) / Math.abs(yearAgo);
}

export function calculateRiskScore(
  ratios: FMPRatios[],
  incomeStatements: FMPIncomeStatement[],
  prevScore?: number | null
): RiskScore {
  const latestRatios = ratios[0];
  const revenueGrowth = calculateRevenueGrowth(incomeStatements);

  const ratioValues: Record<string, number | null> = {
    currentRatio: latestRatios?.currentRatio ?? null,
    debtToEquity: latestRatios?.debtEquityRatio ?? null,
    revenueGrowthYoY: revenueGrowth,
    netProfitMargin: latestRatios?.netProfitMargin ?? null,
    quickRatio: latestRatios?.quickRatio ?? null,
    returnOnEquity: latestRatios?.returnOnEquity ?? null,
  };

  const ratioScores: RatioScore[] = Object.entries(WEIGHTS).map(([name, weight]) => {
    const value = ratioValues[name];
    const subScore = ratioToSubScore(name, value);
    const status = getStatus(subScore);
    const threshold = THRESHOLDS[name];

    return {
      name,
      label: RATIO_LABELS[name].label,
      value,
      unit: RATIO_LABELS[name].unit,
      subScore,
      weight,
      status,
      thresholdLabel: threshold.label,
    };
  });

  const overall = Math.round(
    ratioScores.reduce((sum, r) => sum + r.subScore * r.weight, 0)
  );

  const level: RiskLevel =
    overall >= 70 ? "low" : overall >= 40 ? "elevated" : "high";

  let trend: RiskTrend = "stable";
  if (prevScore !== null && prevScore !== undefined) {
    const delta = overall - prevScore;
    if (delta >= 10) trend = "improving";
    else if (delta <= -10) trend = "declining";
  }

  return { overall, level, trend, ratios: ratioScores };
}
