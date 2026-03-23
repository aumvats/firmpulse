"use client";

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import type { TwelveDataTimeSeriesValue, TwelveDataQuote } from "@/types/twelvedata";
import { Card } from "@/components/ui/Card";

interface StockChartProps {
  timeSeries: TwelveDataTimeSeriesValue[];
  quote: TwelveDataQuote | null;
}

export function StockChart({ timeSeries, quote }: StockChartProps) {
  if (!timeSeries.length) {
    return (
      <Card>
        <h2 className="font-heading text-lg font-semibold text-text-primary mb-2">
          Stock Performance (90 Days)
        </h2>
        <p className="text-sm text-text-secondary">
          Stock price data temporarily unavailable
        </p>
      </Card>
    );
  }

  const data = [...timeSeries]
    .reverse()
    .map((v) => ({
      date: v.datetime,
      price: parseFloat(v.close),
    }));

  const minPrice = Math.min(...data.map((d) => d.price));
  const maxPrice = Math.max(...data.map((d) => d.price));
  const startPrice = data[0]?.price ?? 0;
  const endPrice = data[data.length - 1]?.price ?? 0;
  const isPositive = endPrice >= startPrice;

  return (
    <Card>
      <div className="flex items-start justify-between mb-4">
        <h2 className="font-heading text-lg font-semibold text-text-primary">
          Stock Performance (90 Days)
        </h2>
        {quote && (
          <div className="text-right text-sm text-text-secondary space-y-0.5">
            <div>52W High: ${parseFloat(quote.fifty_two_week.high).toFixed(2)}</div>
            <div>52W Low: ${parseFloat(quote.fifty_two_week.low).toFixed(2)}</div>
          </div>
        )}
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
            <defs>
              <linearGradient id="stockGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isPositive ? "#10B981" : "#EF4444"} stopOpacity={0.2} />
                <stop offset="95%" stopColor={isPositive ? "#10B981" : "#EF4444"} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#64748B" }}
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
              tickFormatter={(d) => {
                const date = new Date(d);
                return `${date.getMonth() + 1}/${date.getDate()}`;
              }}
              interval={Math.floor(data.length / 5)}
            />
            <YAxis
              domain={[minPrice * 0.95, maxPrice * 1.05]}
              tickFormatter={(v) => `$${v.toFixed(0)}`}
              tick={{ fontSize: 11, fill: "#64748B" }}
              tickLine={false}
              axisLine={false}
              width={55}
            />
            <Tooltip
              formatter={(value) => [`$${Number(value).toFixed(2)}`, "Price"]}
              labelFormatter={(label) => new Date(label).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
              contentStyle={{
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                fontSize: "13px",
              }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={isPositive ? "#10B981" : "#EF4444"}
              strokeWidth={2}
              fill="url(#stockGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
