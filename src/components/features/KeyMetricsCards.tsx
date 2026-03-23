import type { FMPKeyMetrics } from "@/types/fmp";
import { Card } from "@/components/ui/Card";
import { formatLargeNumber } from "@/lib/utils/formatters";

interface KeyMetricsCardsProps {
  metrics: FMPKeyMetrics[];
}

function formatMetric(value: number | null, type: "currency" | "ratio" | "number"): string {
  if (value === null || value === undefined || isNaN(value)) return "N/A";
  switch (type) {
    case "currency":
      return `$${formatLargeNumber(value)}`;
    case "ratio":
      return value.toFixed(2);
    case "number":
      return formatLargeNumber(value);
  }
}

export function KeyMetricsCards({ metrics }: KeyMetricsCardsProps) {
  const latest = metrics[0];
  if (!latest) return null;

  const items = [
    { label: "P/E Ratio", value: latest.peRatio, type: "ratio" as const },
    { label: "Working Capital", value: latest.workingCapital, type: "currency" as const },
    { label: "Revenue per Share", value: latest.revenuePerShare, type: "currency" as const },
    { label: "Enterprise Value", value: latest.enterpriseValue, type: "currency" as const },
  ];

  return (
    <div>
      <h2 className="font-heading text-lg font-semibold text-text-primary mb-4">
        Key Metrics
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <Card key={item.label} padding="sm" className="hover:shadow-md transition-shadow duration-normal">
            <p className="text-xs text-text-secondary mb-1.5">{item.label}</p>
            <p className="text-lg font-bold font-heading text-text-primary tabular-nums">
              {formatMetric(item.value, item.type)}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
