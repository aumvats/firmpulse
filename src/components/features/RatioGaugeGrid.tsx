import type { RatioScore } from "@/types/report";
import { RatioGaugeCard } from "./RatioGaugeCard";

interface RatioGaugeGridProps {
  ratios: RatioScore[];
}

export function RatioGaugeGrid({ ratios }: RatioGaugeGridProps) {
  return (
    <div>
      <h2 className="font-heading text-lg font-semibold text-text-primary mb-4">
        Financial Health Ratios
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ratios.map((ratio) => (
          <RatioGaugeCard
            key={ratio.name}
            label={ratio.label}
            value={ratio.value}
            unit={ratio.unit}
            thresholdLabel={ratio.thresholdLabel}
            status={ratio.status}
            subScore={ratio.subScore}
          />
        ))}
      </div>
    </div>
  );
}
