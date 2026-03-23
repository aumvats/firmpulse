"use client";

import { useState } from "react";
import type { ComplianceCheck } from "@/types/sanctions";
import { cn } from "@/lib/utils/cn";

interface ComplianceBadgeProps {
  compliance: ComplianceCheck;
}

export function ComplianceBadge({ compliance }: ComplianceBadgeProps) {
  const [expanded, setExpanded] = useState(false);

  const config = {
    clear: {
      bg: "bg-success/10",
      text: "text-success",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    flagged: {
      bg: "bg-warning/10",
      text: "text-warning",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
    },
    unavailable: {
      bg: "bg-surface",
      text: "text-text-secondary",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  };

  const { bg, text, icon } = config[compliance.status];
  const hasDetails =
    compliance.status === "flagged" &&
    (compliance.companyMatches.length > 0 || compliance.ceoMatches.length > 0);

  return (
    <div>
      <button
        onClick={() => hasDetails && setExpanded(!expanded)}
        className={cn(
          "inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium",
          bg,
          text,
          hasDetails && "cursor-pointer hover:opacity-80"
        )}
      >
        {icon}
        {compliance.message}
        {hasDetails && (
          <svg
            className={cn("w-3.5 h-3.5 transition-transform", expanded && "rotate-180")}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>

      {expanded && hasDetails && (
        <div className="mt-2 p-3 bg-warning/5 border border-warning/20 rounded-md text-sm space-y-2">
          {compliance.companyMatches.map((m) => (
            <div key={m.id} className="flex justify-between">
              <span className="text-text-primary">{m.caption}</span>
              <span className="text-text-secondary">
                Score: {(m.score * 100).toFixed(0)}% — {m.datasets.join(", ")}
              </span>
            </div>
          ))}
          {compliance.ceoMatches.map((m) => (
            <div key={m.id} className="flex justify-between">
              <span className="text-text-primary">{m.caption} (CEO/Officer)</span>
              <span className="text-text-secondary">
                Score: {(m.score * 100).toFixed(0)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
