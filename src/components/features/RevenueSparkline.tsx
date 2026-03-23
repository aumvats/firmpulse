"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import type { FMPIncomeStatement } from "@/types/fmp";
import { formatLargeNumber, formatQuarterLabel } from "@/lib/utils/formatters";
import { Card } from "@/components/ui/Card";

interface RevenueSparklineProps {
  statements: FMPIncomeStatement[];
}

export function RevenueSparkline({ statements }: RevenueSparklineProps) {
  if (!statements.length) return null;

  const data = [...statements]
    .reverse()
    .map((s) => ({
      quarter: formatQuarterLabel(s.date),
      revenue: s.revenue,
      netIncome: s.netIncome,
    }));

  // Calculate YoY growth
  const latest = statements[0]?.revenue ?? 0;
  const yearAgo = statements[4]?.revenue ?? 0;
  const yoyGrowth = yearAgo > 0 ? ((latest - yearAgo) / yearAgo) * 100 : null;

  return (
    <Card>
      <div className="flex items-start justify-between mb-4">
        <h2 className="font-heading text-lg font-semibold text-text-primary">
          Revenue Trend
        </h2>
        {yoyGrowth !== null && (
          <span
            className={`text-sm font-medium ${yoyGrowth >= 0 ? "text-success" : "text-error"}`}
          >
            {yoyGrowth >= 0 ? "+" : ""}
            {yoyGrowth.toFixed(1)}% YoY
          </span>
        )}
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
            <XAxis
              dataKey="quarter"
              tick={{ fontSize: 11, fill: "#64748B" }}
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
            />
            <YAxis
              tickFormatter={(v) => `$${formatLargeNumber(v)}`}
              tick={{ fontSize: 11, fill: "#64748B" }}
              tickLine={false}
              axisLine={false}
              width={65}
            />
            <Tooltip
              formatter={(value) => [`$${formatLargeNumber(Number(value))}`, "Revenue"]}
              contentStyle={{
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                fontSize: "13px",
              }}
            />
            <ReferenceLine y={0} stroke="#E2E8F0" />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#0F766E"
              strokeWidth={2}
              dot={{ fill: "#0F766E", r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
