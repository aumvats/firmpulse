import { cn } from "@/lib/utils/cn";
import { Card } from "@/components/ui/Card";

interface RatioGaugeCardProps {
  label: string;
  value: number | null;
  unit: string;
  thresholdLabel: string;
  status: "healthy" | "warning" | "critical";
  subScore: number;
}

const statusColors = {
  healthy: { bar: "bg-success", text: "text-success", border: "border-l-success", bg: "bg-success/5" },
  warning: { bar: "bg-warning", text: "text-warning", border: "border-l-warning", bg: "bg-warning/5" },
  critical: { bar: "bg-error", text: "text-error", border: "border-l-error", bg: "bg-error/5" },
};

function formatValue(value: number | null, unit: string): string {
  if (value === null || value === undefined || isNaN(value)) return "N/A";
  if (unit === "%") return `${(value * 100).toFixed(1)}%`;
  return `${value.toFixed(2)}${unit}`;
}

export function RatioGaugeCard({
  label,
  value,
  unit,
  thresholdLabel,
  status,
  subScore,
}: RatioGaugeCardProps) {
  const colors = statusColors[status];

  return (
    <Card
      padding="sm"
      className={cn("border-l-4 hover:shadow-md transition-shadow duration-normal", colors.border)}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-sm font-medium text-text-primary">{label}</h3>
        <span className={cn("text-lg font-bold font-heading tabular-nums", colors.text)}>
          {formatValue(value, unit)}
        </span>
      </div>

      {/* Gauge bar */}
      <div className="h-1.5 bg-border/30 rounded-full overflow-hidden mb-2">
        <div
          className={cn("h-full rounded-full transition-all duration-slow", colors.bar)}
          style={{ width: `${Math.min(Math.max(subScore, 0), 100)}%` }}
        />
      </div>

      <p className="text-xs text-text-secondary leading-snug">{thresholdLabel}</p>
    </Card>
  );
}
