import type { FMPProfile, FMPIncomeStatement, FMPBalanceSheet, FMPRatios, FMPKeyMetrics } from "./fmp";
import type { TwelveDataQuote, TwelveDataTimeSeriesValue } from "./twelvedata";
import type { ComplianceCheck } from "./sanctions";

export type RiskLevel = "low" | "elevated" | "high";
export type RiskTrend = "improving" | "stable" | "declining";

export interface RatioScore {
  name: string;
  label: string;
  value: number | null;
  unit: string;
  subScore: number;
  weight: number;
  status: "healthy" | "warning" | "critical";
  thresholdLabel: string;
}

export interface RiskScore {
  overall: number;
  level: RiskLevel;
  trend: RiskTrend;
  ratios: RatioScore[];
}

export interface RiskRecommendation {
  text: string;
  action: "monitor" | "watch" | "qualify-backup" | "reduce-exposure";
  flaggedRatios: string[];
}

export interface RiskReport {
  profile: FMPProfile;
  incomeStatements: FMPIncomeStatement[];
  balanceSheet: FMPBalanceSheet[];
  ratios: FMPRatios[];
  keyMetrics: FMPKeyMetrics[];
  quote: TwelveDataQuote | null;
  timeSeries: TwelveDataTimeSeriesValue[];
  compliance: ComplianceCheck;
  riskScore: RiskScore;
  recommendation: RiskRecommendation;
  countryFlag?: string;
}

export interface WatchlistEntry {
  id: string;
  user_id: string;
  ticker: string;
  added_at: string;
  notes: string | null;
  prev_score: number | null;
  last_score: number | null;
  last_refreshed_at: string | null;
  // Populated client-side from cached data:
  companyName?: string;
  sector?: string;
  riskLevel?: RiskLevel;
  recommendation?: string;
  complianceStatus?: string;
  stockDelta?: number;
  logoUrl?: string;
}
