import type { PlayerWithPageRelations } from "@/features/players/types/types";
import { formatRank } from "@/utils/formatRank";

export default function AppearanceMetrics({
  metric,
}: {
  metric: PlayerWithPageRelations["metric"];
}) {
  if (!metric) return null;

  const cards = [
    {
      label: "Appearances",
      value: metric.appearances?.toLocaleString() ?? "-",
    },
    {
      label: "Minutes played",
      value: metric.minutesPlayed?.toLocaleString() ?? "-",
    },
    {
      label: "Club minutes rank",
      value: formatRank(metric.clubMinutesRank, metric.clubMinutesRankTotal),
    },
    {
      label: "League minutes rank",
      value: formatRank(
        metric.leagueMinutesRank,
        metric.leagueMinutesRankTotal,
      ),
    },
    {
      label: "Position minutes rank",
      value: formatRank(
        metric.positionMinutesRank,
        metric.positionMinutesRankTotal,
      ),
    },
  ];

  return (
    <section>
      <h2 className="section-title">Appearances</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="analytics-panel">
            <div className="text-sm text-secondary">{card.label}</div>
            <div className="mt-1 text-2xl font-semibold">{card.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
