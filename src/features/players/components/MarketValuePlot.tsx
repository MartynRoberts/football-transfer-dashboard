"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPounds } from "@/utils/currency";
import {
  formatMarketValueMonth,
  type MarketValueTimeline,
} from "@/features/players/lib/market-value-timeline";

export default function MarketValuePlot({
  chartData,
  yearTicks,
  timeDomain,
}: MarketValueTimeline) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        accessibilityLayer
        title="Market value over time"
        data={chartData}
        margin={{
          top: 12,
          right: 24,
          bottom: 8,
          left: 8,
        }}
      >
        <CartesianGrid stroke="var(--ui-divider)" strokeDasharray="3 3" vertical={false} />

        <XAxis
          dataKey="timestamp"
          type="number"
          scale="time"
          domain={timeDomain}
          ticks={yearTicks}
          tickFormatter={(value) => new Date(value).getUTCFullYear().toString()}
          tickMargin={12}
          height={40}
          minTickGap={35}
          tick={{ fill: "var(--ui-secondary)" }}
          tickLine={false}
          axisLine={false}
        />

        <YAxis
          tickFormatter={(value) => formatPounds(Number(value))}
          width={60}
          tick={{ fill: "var(--ui-secondary)" }}
          tickLine={false}
          axisLine={false}
        />

        <Tooltip
          formatter={(value) => [
            formatPounds(Number(value)),
            "Market value",
          ]}
          labelFormatter={(label) => formatMarketValueMonth(Number(label))}
          itemStyle={{ color: "var(--ui-foreground)" }}
          cursor={{ stroke: "var(--ui-secondary)" }}
          contentStyle={{
            borderRadius: "0.5rem",
            backgroundColor: "var(--ui-surface)",
            borderColor: "var(--ui-divider)",
            color: "var(--ui-foreground)",
          }}
        />

        <Line
          type="monotone"
          dataKey="marketValue"
          name="Market value"
          stroke="currentColor"
          strokeWidth={3}
          dot={{
            r: 4,
            strokeWidth: 2,
          }}
          activeDot={{
            r: 6,
          }}
          className="text-brand-link"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
