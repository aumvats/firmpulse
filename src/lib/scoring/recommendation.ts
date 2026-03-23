import type { RiskScore, RiskRecommendation } from "@/types/report";

export function generateRecommendation(score: RiskScore): RiskRecommendation {
  const flaggedRatios = score.ratios
    .filter((r) => r.status === "critical" || r.status === "warning")
    .sort((a, b) => a.subScore - b.subScore)
    .slice(0, 2)
    .map((r) => r.label);

  if (score.overall >= 70 && score.trend !== "declining") {
    return {
      text: "Low Risk — Monitor routinely",
      action: "monitor",
      flaggedRatios,
    };
  }

  if (score.overall >= 70 && score.trend === "declining") {
    return {
      text: "Watch — Declining indicators. Review at next vendor assessment.",
      action: "watch",
      flaggedRatios,
    };
  }

  if (score.overall >= 40) {
    const concerns = flaggedRatios.length > 0
      ? ` Key concerns: ${flaggedRatios.join(", ")}.`
      : "";
    return {
      text: `Elevated Risk — Consider qualifying backup supplier.${concerns}`,
      action: "qualify-backup",
      flaggedRatios,
    };
  }

  return {
    text: "High Risk — Recommend reducing exposure. Evaluate alternative suppliers immediately.",
    action: "reduce-exposure",
    flaggedRatios,
  };
}
