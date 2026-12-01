"use client";

import { useId } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buildMarketValueTimeline } from "@/lib/players/market-value-timeline";
import { formatPounds } from "@/lib/currency";

interface MarketValuePoint {
  date: string;
  marketValue: number;
  clubName?: string | null;
}

interface MarketValueChartProps {
  data: MarketValuePoint[];
}

function formatDate(value: number | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

const fullDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function formatYear(value: number): string {
  return new Date(value).getUTCFullYear().toString();
}

export default function MarketValueChart({ data }: MarketValueChartProps) {
  const summaryId = useId();

  if (data.length === 0) {
    return null;
  }

  const timeline = buildMarketValueTimeline(data);

  if (!timeline) return null;

  const { chartData, yearTicks, timeDomain } = timeline;

  const first = chartData[0];
  const latest = chartData[chartData.length - 1];

  return (
    <figure
      aria-label="Player market value history line chart"
      aria-describedby={summaryId}
    >
      <figcaption id={summaryId} className="mb-3 text-sm text-secondary">
        {chartData.length === 1 ? (
          "Recorded market value: "
        ) : (
          <>
            First recorded value: {formatPounds(first.marketValue)} in{" "}
            {formatDate(first.timestamp)}. Latest value:{" "}
          </>
        )}
        {formatPounds(latest.marketValue)} in {formatDate(latest.timestamp)}.
      </figcaption>
      <div className="h-72 min-w-0 w-full sm:h-80">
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
              tickFormatter={formatYear}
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
              labelFormatter={(label) => formatDate(Number(label))}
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
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium">
          View market value data
        </summary>
        <table className="mt-2 w-full text-left">
          <caption className="sr-only">Recorded market values</caption>
          <thead>
            <tr>
              <th scope="col" className="py-1 pr-2">
                Date
              </th>
              <th scope="col" className="py-1">
                Market value
              </th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((point, index) => (
              <tr key={index} className="border-t border-divider">
                <td className="py-1 pr-2">
                  <time
                    dateTime={new Date(point.timestamp)
                      .toISOString()
                      .slice(0, 10)}
                  >
                    {fullDate.format(point.timestamp)}
                  </time>
                </td>
                <td className="py-1">{formatPounds(point.marketValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
