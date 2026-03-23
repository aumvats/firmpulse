import { notFound } from "next/navigation";
import { getProfile, getIncomeStatements, getBalanceSheet, getRatios, getKeyMetrics } from "@/lib/api/fmp";
import { getQuote, getTimeSeries } from "@/lib/api/twelvedata";
import { checkCompliance } from "@/lib/api/sanctions";
import { calculateRiskScore } from "@/lib/scoring/riskScore";
import { generateRecommendation } from "@/lib/scoring/recommendation";
import { ReportContent } from "./ReportContent";

interface PageProps {
  params: Promise<{ ticker: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { ticker } = await params;
  return {
    title: `${ticker.toUpperCase()} — Supplier Risk Report | FirmPulse`,
    description: `Risk assessment and financial health report for ${ticker.toUpperCase()}`,
  };
}

export default async function ReportPage({ params }: PageProps) {
  const { ticker } = await params;
  const tickerUpper = ticker.toUpperCase();

  try {
    // Parallel fetch all data
    const [profile, incomeStatements, balanceSheet, ratios, keyMetrics, quote, timeSeries] =
      await Promise.all([
        getProfile(tickerUpper, true),
        getIncomeStatements(tickerUpper, true).catch(() => []),
        getBalanceSheet(tickerUpper, true).catch(() => []),
        getRatios(tickerUpper, true).catch(() => []),
        getKeyMetrics(tickerUpper, true).catch(() => []),
        getQuote(tickerUpper, true),
        getTimeSeries(tickerUpper, true),
      ]);

    // Compliance check
    const compliance = await checkCompliance(
      profile.companyName,
      profile.ceo || null,
      true
    );

    // Country flag
    let countryFlag: string | undefined;
    if (profile.country) {
      try {
        const countryRes = await fetch(
          `https://restcountries.com/v3.1/name/${encodeURIComponent(profile.country)}?fields=flags`,
          { next: { revalidate: 2592000 } }
        );
        if (countryRes.ok) {
          const countries = await countryRes.json();
          countryFlag = countries?.[0]?.flags?.svg;
        }
      } catch {
        // Non-critical — skip flag
      }
    }

    // Calculate risk score
    const riskScore = calculateRiskScore(ratios, incomeStatements);
    const recommendation = generateRecommendation(riskScore);

    return (
      <ReportContent
        profile={profile}
        incomeStatements={incomeStatements}
        keyMetrics={keyMetrics}
        quote={quote}
        timeSeries={timeSeries}
        compliance={compliance}
        riskScore={riskScore}
        recommendation={recommendation}
        countryFlag={countryFlag}
      />
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message.includes("not found") || message.includes("404")) {
      notFound();
    }
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <svg className="w-16 h-16 mx-auto text-error/40 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <h1 className="font-heading text-xl font-semibold text-text-primary mb-2">
          Unable to load report for {tickerUpper}
        </h1>
        <p className="text-text-secondary mb-6">{message}</p>
        <a
          href="/"
          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium"
        >
          Try another ticker
        </a>
      </div>
    );
  }
}
