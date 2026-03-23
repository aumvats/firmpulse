import type { FMPProfile } from "@/types/fmp";
import type { TwelveDataQuote } from "@/types/twelvedata";
import { Badge } from "@/components/ui/Badge";
import { formatLargeNumber } from "@/lib/utils/formatters";

interface CompanyHeaderProps {
  profile: FMPProfile;
  quote: TwelveDataQuote | null;
  countryFlag?: string;
}

export function CompanyHeader({ profile, quote, countryFlag }: CompanyHeaderProps) {
  const priceChange = quote ? parseFloat(quote.percent_change) : null;

  return (
    <div className="flex flex-col sm:flex-row gap-5 sm:gap-6">
      {/* Logo */}
      <div className="shrink-0">
        {profile.image ? (
          <img
            src={profile.image}
            alt={profile.companyName}
            className="w-16 h-16 rounded-lg object-contain border border-border bg-white p-1.5 shadow-sm"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
              target.nextElementSibling?.classList.remove("hidden");
            }}
          />
        ) : null}
        <div
          className={`w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xl ${profile.image ? "hidden" : ""}`}
        >
          {profile.symbol?.slice(0, 2)}
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-3 flex-wrap">
          <h1 className="font-heading text-2xl font-bold text-text-primary tracking-tight">
            {profile.companyName}
          </h1>
          <Badge variant="accent">{profile.symbol}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-sm text-text-secondary">
          {profile.sector && <span>{profile.sector}</span>}
          {profile.industry && (
            <>
              <span className="text-border">·</span>
              <span>{profile.industry}</span>
            </>
          )}
          {profile.country && (
            <>
              <span className="text-border">·</span>
              <span className="inline-flex items-center gap-1">
                {countryFlag && (
                  <img src={countryFlag} alt="" className="w-4 h-3 object-cover rounded-sm" />
                )}
                {profile.country}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-5 mt-4 pt-4 border-t border-border/60">
          {/* Stock Price */}
          {quote && (
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-heading text-text-primary tabular-nums">
                ${parseFloat(quote.close).toFixed(2)}
              </span>
              {priceChange !== null && (
                <span
                  className={`text-sm font-semibold ${
                    priceChange >= 0 ? "text-success" : "text-error"
                  }`}
                >
                  {priceChange >= 0 ? "+" : ""}
                  {priceChange.toFixed(2)}%
                </span>
              )}
            </div>
          )}

          {/* Market Cap */}
          {profile.mktCap > 0 && (
            <div className="text-sm">
              <span className="text-text-secondary">Mkt Cap</span>{" "}
              <span className="font-semibold text-text-primary">${formatLargeNumber(profile.mktCap)}</span>
            </div>
          )}

          {/* CEO */}
          {profile.ceo && (
            <div className="text-sm">
              <span className="text-text-secondary">CEO</span>{" "}
              <span className="font-medium text-text-primary">{profile.ceo}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
