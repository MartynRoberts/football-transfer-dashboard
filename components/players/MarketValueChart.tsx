import { useId } from "react";
import DeferredMarketValuePlot from "@/components/players/DeferredMarketValuePlot";
import { formatPounds } from "@/lib/currency";
import {
  buildMarketValueTimeline,
  formatMarketValueMonth,
} from "@/lib/players/market-value-timeline";

interface MarketValuePoint {
  date: string;
  marketValue: number;
  clubName?: string | null;
}

interface MarketValueChartProps {
  data: MarketValuePoint[];
}

const fullDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export default function MarketValueChart({ data }: MarketValueChartProps) {
  const summaryId = useId();

  const timeline = buildMarketValueTimeline(data);

  if (!timeline) return null;

  const { chartData } = timeline;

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
            {formatMarketValueMonth(first.timestamp)}. Latest value:{" "}
          </>
        )}
        {formatPounds(latest.marketValue)} in {formatMarketValueMonth(latest.timestamp)}.
      </figcaption>
      <DeferredMarketValuePlot timeline={timeline} />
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
