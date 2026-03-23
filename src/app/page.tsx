"use client";

import { useRouter } from "next/navigation";
import { SearchInput } from "@/components/features/SearchInput";
import { Card } from "@/components/ui/Card";

const EXAMPLE_TICKERS = [
  { ticker: "AAPL", name: "Apple Inc." },
  { ticker: "TSLA", name: "Tesla, Inc." },
  { ticker: "MSFT", name: "Microsoft Corp." },
  { ticker: "AMZN", name: "Amazon.com" },
];

const PERSONAS = [
  {
    title: "Procurement Managers",
    description: "Monitor supplier financial health before it impacts your supply chain. Get risk scores, recommendations, and compliance screening.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
  },
  {
    title: "B2B Sales Teams",
    description: "Qualify prospects in 30 seconds. Check financial health before investing pipeline time on companies that can't buy.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
  },
  {
    title: "Business Consultants",
    description: "Generate polished risk briefs in 10 seconds. Look like a $500/hour analyst with one-click PDF exports for client meetings.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
      </svg>
    ),
  },
];

export default function LandingPage() {
  const router = useRouter();

  function handleSelect(ticker: string) {
    router.push(`/report/${ticker}`);
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-border bg-white/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <span className="font-heading text-xl font-bold text-primary tracking-tight">FirmPulse</span>
          <nav aria-label="Main navigation" className="flex items-center gap-4">
            <a href="/login" className="text-sm text-text-secondary hover:text-text-primary transition-colors duration-fast">
              Sign In
            </a>
            <a
              href="/login"
              className="text-sm font-medium text-white bg-primary hover:bg-primary-hover px-4 py-2 rounded-md transition-all duration-fast shadow-sm hover:shadow active:scale-[0.97]"
            >
              Sign Up Free
            </a>
          </nav>
        </div>
      </header>

      <main>
      {/* Hero */}
      <section className="py-24 sm:py-32 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="animate-slide-up font-heading text-4xl sm:text-5xl font-bold text-text-primary leading-tight mb-5 tracking-tight">
            Supplier Risk Intelligence
            <br />
            <span className="text-primary">in Seconds</span>
          </h1>
          <p className="animate-slide-up [animation-delay:80ms] text-lg text-text-secondary max-w-xl mx-auto mb-10 leading-relaxed">
            Enter a stock ticker — get a risk-scored supplier assessment with actionable recommendations, peer benchmarks, compliance screening, and an exportable PDF brief.
          </p>
          <div className="animate-slide-up [animation-delay:160ms] max-w-xl mx-auto mb-6">
            <SearchInput
              onSelect={handleSelect}
              placeholder="Check any public company — enter a ticker (e.g., AAPL)"
              size="lg"
              autoFocus
            />
          </div>
          <div className="animate-slide-up [animation-delay:240ms] flex items-center justify-center gap-2 text-sm text-text-secondary">
            <span>Try:</span>
            {EXAMPLE_TICKERS.map((t) => (
              <button
                key={t.ticker}
                onClick={() => handleSelect(t.ticker)}
                className="px-2.5 py-1 rounded-md bg-surface border border-border hover:border-primary/30 hover:bg-primary/5 text-text-primary font-medium transition-all duration-fast active:scale-[0.96]"
              >
                {t.ticker}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="py-20 px-4 bg-surface border-t border-border">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-heading text-2xl font-bold text-text-primary text-center mb-3 tracking-tight">
            Built for Business Teams, Not Investors
          </h2>
          <p className="text-text-secondary text-center mb-12 max-w-lg mx-auto">
            FirmPulse gives procurement, sales, and consulting teams the supplier intelligence they actually need.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger">
            {PERSONAS.map((persona) => (
              <Card key={persona.title} className="text-center hover:shadow-md hover:border-border/80 transition-all duration-normal">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 mx-auto">
                  {persona.icon}
                </div>
                <h3 className="font-heading text-base font-semibold text-text-primary mb-2">
                  {persona.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {persona.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 border-t border-border">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-heading text-2xl font-bold text-text-primary text-center mb-12 tracking-tight">
            What You Get
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
            {[
              { title: "Supplier Risk Score", desc: "Color-coded Green/Amber/Red risk rating based on 6 financial health ratios with industry-standard thresholds." },
              { title: "Actionable Recommendations", desc: "Not just a score — specific procurement actions: Monitor, Watch, Qualify Backup, or Reduce Exposure." },
              { title: "Compliance Screening", desc: "Automated sanctions and PEP screening against 40+ international regulators via OpenSanctions." },
              { title: "PDF Risk Briefs", desc: "One-click exportable risk brief you can email to stakeholders before vendor reviews." },
              { title: "Supplier Watchlist", desc: "Track up to 20 suppliers with daily updates, score deltas, and trend monitoring." },
              { title: "CSV Bulk Import", desc: "Upload your supplier list as a CSV and assess your entire supply base at once." },
            ].map((feature) => (
              <div key={feature.title} className="flex gap-3 group">
                <div className="shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center mt-0.5 group-hover:bg-primary/15 transition-colors duration-fast">
                  <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text-primary">{feature.title}</h3>
                  <p className="text-sm text-text-secondary mt-0.5 leading-relaxed">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-primary">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-heading text-2xl font-bold text-white mb-3 tracking-tight">
            Start Assessing Supplier Risk Now
          </h2>
          <p className="text-white/70 mb-6">
            No signup required. Enter a ticker and get your first risk report in under 10 seconds.
          </p>
          <a
            href="/login"
            className="inline-flex items-center px-6 py-3 bg-white text-primary font-semibold rounded-md hover:bg-surface transition-all duration-fast shadow-sm hover:shadow active:scale-[0.97]"
          >
            Get Started Free
          </a>
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-text-secondary">
          <span className="font-heading font-semibold text-primary">FirmPulse</span>
          <span>Supplier risk intelligence for business teams</span>
        </div>
      </footer>
    </div>
  );
}
