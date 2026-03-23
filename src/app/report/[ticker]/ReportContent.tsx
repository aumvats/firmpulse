"use client";

import { useRouter } from "next/navigation";
import type { FMPProfile, FMPIncomeStatement, FMPKeyMetrics } from "@/types/fmp";
import type { TwelveDataQuote, TwelveDataTimeSeriesValue } from "@/types/twelvedata";
import type { ComplianceCheck } from "@/types/sanctions";
import type { RiskScore, RiskRecommendation } from "@/types/report";
import { CompanyHeader } from "@/components/features/CompanyHeader";
import { RiskScoreBadge } from "@/components/features/RiskScoreBadge";
import { ComplianceBadge } from "@/components/features/ComplianceBadge";
import dynamic from "next/dynamic";
import { RatioGaugeGrid } from "@/components/features/RatioGaugeGrid";
import { PDFExportButton } from "@/components/features/PDFExportButton";

const RevenueSparkline = dynamic(
  () => import("@/components/features/RevenueSparkline").then((m) => m.RevenueSparkline),
  { ssr: false }
);
const StockChart = dynamic(
  () => import("@/components/features/StockChart").then((m) => m.StockChart),
  { ssr: false }
);
const KeyMetricsCards = dynamic(
  () => import("@/components/features/KeyMetricsCards").then((m) => m.KeyMetricsCards),
  { ssr: false }
);
import { SearchInput } from "@/components/features/SearchInput";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ReportContentProps {
  profile: FMPProfile;
  incomeStatements: FMPIncomeStatement[];
  keyMetrics: FMPKeyMetrics[];
  quote: TwelveDataQuote | null;
  timeSeries: TwelveDataTimeSeriesValue[];
  compliance: ComplianceCheck;
  riskScore: RiskScore;
  recommendation: RiskRecommendation;
  countryFlag?: string;
}

export function ReportContent({
  profile,
  incomeStatements,
  keyMetrics,
  quote,
  timeSeries,
  compliance,
  riskScore,
  recommendation,
  countryFlag,
}: ReportContentProps) {
  const router = useRouter();

  function handleAddToWatchlist() {
    router.push(`/login?redirect=/dashboard&add=${profile.symbol}`);
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Top Navigation */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-border sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
          <a href="/" className="font-heading text-lg font-bold text-primary shrink-0 tracking-tight hover:text-primary-hover transition-colors duration-fast">
            FirmPulse
          </a>
          <div className="flex-1 max-w-md">
            <SearchInput
              size="sm"
              onSelect={(ticker) => router.push(`/report/${ticker}`)}
              placeholder="Search another company..."
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <PDFExportButton ticker={profile.symbol} />
            <Button size="sm" onClick={handleAddToWatchlist}>
              Track {profile.symbol}
            </Button>
          </div>
        </div>
      </header>

      {/* Report Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-24">
        <div id="report-printable" className="space-y-6 stagger">
          {/* Company Header */}
          <Card className="animate-slide-up">
            <CompanyHeader
              profile={profile}
              quote={quote}
              countryFlag={countryFlag}
            />
          </Card>

          {/* Risk Score + Compliance */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-slide-up [animation-delay:60ms]">
            <div className="lg:col-span-2">
              <RiskScoreBadge
                score={riskScore.overall}
                level={riskScore.level}
                recommendation={recommendation.text}
                trend={riskScore.trend}
              />
            </div>
            <Card className="flex items-center">
              <div>
                <h2 className="font-heading text-sm font-semibold text-text-primary mb-3">
                  Compliance Screening
                </h2>
                <ComplianceBadge compliance={compliance} />
              </div>
            </Card>
          </div>

          {/* Ratio Gauges */}
          <div className="animate-slide-up [animation-delay:120ms]">
            <RatioGaugeGrid ratios={riskScore.ratios} />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-slide-up [animation-delay:180ms]">
            <RevenueSparkline statements={incomeStatements} />
            <StockChart timeSeries={timeSeries} quote={quote} />
          </div>

          {/* Key Metrics */}
          <div className="animate-slide-up [animation-delay:240ms]">
            <KeyMetricsCards metrics={keyMetrics} />
          </div>
        </div>
      </main>

      {/* Sticky Banner */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-border py-3 px-4 z-40 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <p className="text-sm text-text-secondary">
            Track {profile.symbol} on your watchlist — create a free account.
          </p>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => router.push("/login")}>
              Sign Up Free
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
