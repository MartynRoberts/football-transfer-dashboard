import { useId } from "react";
import LeagueIdentity from "@/components/leagues/LeagueIdentity";
import { formatMoney } from "@/components/leagues/analytics-formatters";
import type { LeagueFinanceRow } from "@/lib/leagues/types";

export default function LeagueTransferRankings({
  finances,
  seasons,
}: {
  finances: LeagueFinanceRow[];
  seasons: string[];
}) {
  const spendingHeadingId = useId();
  const efficiencyHeadingId = useId();

  const efficient = [...finances].sort(
    (first, second) => second.efficiencyScore - first.efficiencyScore,
  );

  return (
    <div className="grid gap-10 xl:grid-cols-2">
      <section>
        <h2 className="section-title" id={spendingHeadingId}>Biggest spenders by league</h2>
        <p className="mb-4 text-sm text-secondary">
          {seasons.join(", ")} · Known transfer fees
        </p>
          <div className="analytics-frame mobile-card-table overflow-x-auto">
            <table className="w-full sm:min-w-[620px]" role="table" aria-labelledby={spendingHeadingId}>
            <thead role="rowgroup" className="bg-surface-muted text-left text-sm">
              <tr role="row">
                <th role="columnheader" scope="col" className="p-3">#</th>
                <th role="columnheader" scope="col" className="p-3">League</th>
                <th role="columnheader" scope="col" className="p-3 text-right">Spend</th>
                <th role="columnheader" scope="col" className="p-3 text-right">Income</th>
                <th role="columnheader" scope="col" className="p-3 text-right">Net spend</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {finances.map((league, index) => (
                <tr role="row" key={league.id} className="border-t">
                  <td role="cell" className="p-3 text-secondary">
                    <span className="table-card-label" aria-hidden="true">Rank</span>
                    {index + 1}
                  </td>
                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">League</span>
                    <LeagueIdentity league={league} link imageSize={24} />
                  </td>
                  <td role="cell" className="p-3 text-right font-semibold">
                    <span className="table-card-label" aria-hidden="true">Spend</span>
                    {formatMoney(league.totalSpend)}
                  </td>
                  <td role="cell" className="p-3 text-right">
                    <span className="table-card-label" aria-hidden="true">Income</span>
                    {formatMoney(league.totalIncome)}
                  </td>
                  <td role="cell" className="p-3 text-right">
                    <span className="table-card-label" aria-hidden="true">Net spend</span>
                    {formatMoney(league.netSpend)}
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
      </section>

      <section>
        <h2 className="section-title" id={efficiencyHeadingId}>Most efficient spenders by league</h2>
        <p className="mb-4 text-sm text-secondary">
          Fees compared with player valuations across {seasons.length} seasons
        </p>
          <div className="analytics-frame mobile-card-table overflow-x-auto">
            <table className="w-full sm:min-w-[540px]" role="table" aria-labelledby={efficiencyHeadingId}>
            <thead role="rowgroup" className="bg-surface-muted text-left text-sm">
              <tr role="row">
                <th role="columnheader" scope="col" className="p-3">#</th>
                <th role="columnheader" scope="col" className="p-3">League</th>
                <th role="columnheader" scope="col" className="p-3 text-right">Efficiency</th>
                <th role="columnheader" scope="col" className="p-3 text-right">Net spend</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {efficient.map((league, index) => (
                <tr role="row" key={league.id} className="border-t">
                  <td role="cell" className="p-3 text-secondary">
                    <span className="table-card-label" aria-hidden="true">Rank</span>
                    {index + 1}
                  </td>
                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">League</span>
                    <LeagueIdentity league={league} link imageSize={24} />
                  </td>
                  <td role="cell"
                    data-label="Efficiency"
                    className={`p-3 text-right font-semibold ${
                      league.efficiencyScore >= 0
                        ? "text-positive"
                        : "text-negative"
                    }`}
                  >
                    {formatMoney(league.efficiencyScore)}
                  </td>
                  <td role="cell" className="p-3 text-right">
                    <span className="table-card-label" aria-hidden="true">Net spend</span>
                    {formatMoney(league.netSpend)}
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
      </section>
    </div>
  );
}
