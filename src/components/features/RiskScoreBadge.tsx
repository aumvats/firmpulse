import { cn } from "@/lib/utils/cn";
import type { RiskLevel, RiskTrend } from "@/types/report";

interface RiskScoreBadgeProps {
  score: number;
  level: RiskLevel;
  recommendation: string;
  trend: RiskTrend;
}

const levelColors: Record<RiskLevel, { bg: string; text: string; border: string; circleBg: string }> = {
  low: { bg: "bg-success/5", text: "text-success", border: "border-success/20", circleBg: "bg-success/10" },
  elevated: { bg: "bg-warning/5", text: "text-warning", border: "border-warning/20", circleBg: "bg-warning/10" },
  high: { bg: "bg-error/5", text: "text-error", border: "border-error/20", circleBg: "bg-error/10" },
};

const levelLabels: Record<RiskLevel, string> = {
  low: "Low Risk",
  elevated: "Elevated Risk",
  high: "High Risk",
};

const trendConfig: Record<RiskTrend, { icon: string; label: string }> = {
  improving: { icon: "↑", label: "Improving" },
  stable: { icon: "→", label: "Stable" },
  declining: { icon: "↓", label: "Declining" },
};

export function RiskScoreBadge({ score, level, recommendation, trend }: RiskScoreBadgeProps) {
  const colors = levelColors[level];

  return (
    <div className={cn("rounded-lg border p-6 shadow-sm", colors.bg, colors.border)}>
      <div className="flex items-center gap-6">
        {/* Score Circle */}
        <div
          className={cn(
            "w-24 h-24 rounded-full flex flex-col items-center justify-center border-4 shrink-0",
            colors.border,
            colors.circleBg
          )}
        >
          <span className={cn("text-3xl font-heading font-bold leading-none", colors.text)}>
            {score}
          </span>
          <span className={cn("text-[11px] font-medium mt-0.5", colors.text, "opacity-70")}>
            / 100
          </span>
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-1.5">
            <span className={cn("text-lg font-heading font-bold", colors.text)}>
              {levelLabels[level]}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full",
                trend === "improving" ? "bg-success/10 text-success" :
                trend === "declining" ? "bg-error/10 text-error" :
                "bg-surface text-text-secondary"
              )}
            >
              {trendConfig[trend].icon} {trendConfig[trend].label}
            </span>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">
            {recommendation}
          </p>
        </div>
      </div>
    </div>
  );
}
