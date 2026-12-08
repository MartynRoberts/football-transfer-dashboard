import { useId } from "react";
import type { ReactNode } from "react";

import type { PlayerWithPageRelations } from "@/features/players/types/types";
import { formatRank } from "@/utils/formatRank";

export default function InjuryHistory({
  injuries,
  metric,
}: {
  injuries: PlayerWithPageRelations["injuries"];
  metric: PlayerWithPageRelations["metric"];
}) {
  const headingId = useId();

  return (
    <section>
      <h2 className="section-title" id={headingId}>Injury History</h2>

      {metric && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <InjuryInsightCard
            label="Season absence rate"
            value={formatPercentage(metric.seasonInjuryGamesPercentage)}
            detail={formatGamesMissed(metric.seasonGamesMissed)}
          />

          <InjuryInsightCard
            label="Career absence rate"
            value={formatPercentage(metric.careerInjuryGamesPercentage)}
            detail={formatGamesMissed(metric.careerGamesMissed)}
          />

          {metric.premierLeagueAvailabilityRank !== null && (
            <InjuryInsightCard
              label="Premier League availability"
              value={formatRank(
                metric.premierLeagueAvailabilityRank,
                metric.premierLeagueAvailabilityRankTotal,
              )}
              detail="Current-season availability"
            />
          )}

          <InjuryInsightCard
            label="Top five leagues availability"
            value={formatRank(
              metric.topFiveAvailabilityRank,
              metric.topFiveAvailabilityRankTotal,
            )}
            detail="Current-season availability"
          />
        </div>
      )}

      {metric?.recurrentInjuryWarning && (
        <div className="mb-6 border border-warning-edge bg-warning-subtle p-4">
          <div className="font-semibold text-warning-strong">
            Recurrent injury warning
          </div>

          <p className="mt-1 text-sm text-warning">
            {metric.recurrentInjuryGroup ?? "A similar injury"} has been
            recorded {metric.recurrentInjuryCount ?? 0} times.
          </p>
        </div>
      )}

      {injuries.length === 0 ? (
        <p className="text-secondary">No injury records available.</p>
      ) : (
        <div className="mobile-card-table overflow-x-auto">
          <table className="w-full border" role="table" aria-labelledby={headingId}>
            <thead role="rowgroup">
              <tr role="row" className="border-b bg-surface-subtle">
                <th role="columnheader" scope="col" className="p-3 text-left">Injury</th>

                <th role="columnheader" scope="col" className="p-3 text-left">Season</th>

                <th role="columnheader" scope="col" className="p-3 text-left">Start date</th>

                <th role="columnheader" scope="col" className="p-3 text-left">Return date</th>

                <th role="columnheader" scope="col" className="p-3 text-left">Days injured</th>

                <th role="columnheader" scope="col" className="p-3 text-left">Games missed</th>
              </tr>
            </thead>

            <tbody role="rowgroup">
              {injuries.map((injury) => (
                <tr role="row" key={injury.id} className="border-b">
                  <td role="cell" className="p-3 font-medium">
                    <span className="table-card-label" aria-hidden="true">Injury</span>
                    {injury.description}
                  </td>

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">Season</span>
                    {injury.season ?? "-"}
                  </td>

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">Start date</span>
                    {injury.startDate.toLocaleDateString("en-GB")}
                  </td>

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">Return date</span>
                    {injury.expectedReturn?.toLocaleDateString("en-GB") ?? "-"}
                  </td>

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">Days injured</span>
                    {injury.days?.toLocaleString() ?? "-"}
                  </td>

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">Games missed</span>
                    {injury.gamesMissed?.toLocaleString() ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function InjuryInsightCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
}) {
  return (
    <div className="analytics-panel">
      <div className="text-sm text-secondary">{label}</div>

      <div className="mt-1 text-2xl font-semibold">{value}</div>

      {detail && <div className="mt-1 text-sm text-secondary">{detail}</div>}
    </div>
  );
}

function formatPercentage(value: number | null): string {
  if (value === null) {
    return "-";
  }

  return `${value.toLocaleString(undefined, {
    maximumFractionDigits: 1,
  })}%`;
}

function formatGamesMissed(gamesMissed: number | null): string | undefined {
  if (gamesMissed === null) {
    return undefined;
  }

  return `${gamesMissed.toLocaleString()} ${
    gamesMissed === 1 ? "game" : "games"
  } missed`;
}
