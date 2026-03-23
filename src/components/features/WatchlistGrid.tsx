"use client";

import type { WatchlistEntry } from "@/types/report";
import { WatchlistRow } from "./WatchlistRow";

interface WatchlistGridProps {
  entries: WatchlistEntry[];
  onRemove: (id: string) => void;
  onExportPDF: (ticker: string) => void;
  onViewReport: (ticker: string) => void;
}

export function WatchlistGrid({
  entries,
  onRemove,
  onExportPDF,
  onViewReport,
}: WatchlistGridProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <svg className="w-16 h-16 mx-auto text-border mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <h3 className="font-heading text-lg font-semibold text-text-primary mb-1">
          No suppliers tracked yet
        </h3>
        <p className="text-sm text-text-secondary">
          Search for a company above and add it to your watchlist.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wide">
              Company
            </th>
            <th className="px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wide">
              Risk Score
            </th>
            <th className="px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wide hidden md:table-cell">
              Recommendation
            </th>
            <th className="px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wide hidden lg:table-cell">
              Score Delta
            </th>
            <th className="px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wide hidden lg:table-cell">
              Stock Change
            </th>
            <th className="px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wide hidden md:table-cell">
              Last Updated
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <WatchlistRow
              key={entry.id}
              entry={entry}
              onRemove={onRemove}
              onExportPDF={onExportPDF}
              onViewReport={onViewReport}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
