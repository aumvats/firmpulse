"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { WatchlistEntry } from "@/types/report";
import { cn } from "@/lib/utils/cn";

interface WatchlistRowProps {
  entry: WatchlistEntry;
  onRemove: (id: string) => void;
  onExportPDF: (ticker: string) => void;
  onViewReport: (ticker: string) => void;
}

const riskBadgeVariant = {
  low: "success" as const,
  elevated: "warning" as const,
  high: "error" as const,
};

export function WatchlistRow({ entry, onRemove, onExportPDF, onViewReport }: WatchlistRowProps) {
  const [expanded, setExpanded] = useState(false);

  const scoreDelta = entry.prev_score !== null && entry.last_score !== null
    ? entry.last_score - entry.prev_score
    : null;

  return (
    <>
      <tr
        onClick={() => setExpanded(!expanded)}
        className={cn(
          "border-b border-border hover:bg-surface/60 cursor-pointer transition-colors duration-fast",
          entry.riskLevel === "high" && "border-l-4 border-l-error",
          expanded && "bg-surface/30"
        )}
      >
        <td className="px-4 py-3">
          <div className="flex items-center gap-3">
            {entry.logoUrl ? (
              <img
                src={entry.logoUrl}
                alt=""
                className="w-8 h-8 rounded-md object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                {entry.ticker.slice(0, 2)}
              </div>
            )}
            <div>
              <p className="font-medium text-sm text-text-primary">{entry.ticker}</p>
              <p className="text-xs text-text-secondary">{entry.companyName || entry.ticker}</p>
            </div>
          </div>
        </td>
        <td className="px-4 py-3">
          {entry.riskLevel ? (
            <Badge variant={riskBadgeVariant[entry.riskLevel]}>
              {entry.last_score ?? "—"}
            </Badge>
          ) : (
            <span className="text-xs text-text-secondary">Loading...</span>
          )}
        </td>
        <td className="px-4 py-3 text-sm text-text-secondary hidden md:table-cell">
          {entry.recommendation || "—"}
        </td>
        <td className="px-4 py-3 text-sm hidden lg:table-cell">
          {scoreDelta !== null ? (
            <span className={cn("font-medium tabular-nums", scoreDelta >= 0 ? "text-success" : "text-error")}>
              {scoreDelta >= 0 ? "+" : ""}{scoreDelta}
            </span>
          ) : (
            <span className="text-text-secondary">—</span>
          )}
        </td>
        <td className="px-4 py-3 text-sm hidden lg:table-cell">
          {entry.stockDelta !== undefined && entry.stockDelta !== null ? (
            <span className={cn("font-medium tabular-nums", entry.stockDelta >= 0 ? "text-success" : "text-error")}>
              {entry.stockDelta >= 0 ? "+" : ""}{entry.stockDelta.toFixed(2)}%
            </span>
          ) : (
            <span className="text-text-secondary">—</span>
          )}
        </td>
        <td className="px-4 py-3 text-xs text-text-secondary hidden md:table-cell">
          {entry.last_refreshed_at
            ? new Date(entry.last_refreshed_at).toLocaleDateString()
            : "Never"}
        </td>
      </tr>

      {expanded && (
        <tr className="bg-surface/50">
          <td colSpan={6} className="px-6 py-4">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => onViewReport(entry.ticker)}>
                View Full Report
              </Button>
              <Button size="sm" variant="secondary" onClick={() => onExportPDF(entry.ticker)}>
                Export Brief
              </Button>
              <Button size="sm" variant="ghost" className="text-error/70 hover:text-error hover:bg-error/5" onClick={() => onRemove(entry.id)}>
                Remove
              </Button>
            </div>
            {entry.sector && (
              <p className="text-xs text-text-secondary mt-3">
                Sector: {entry.sector}
              </p>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
