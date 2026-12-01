import { CURRENT_SEASON } from "@/lib/sync/scope";
import {
  getClubDisciplineRanking,
  getLeagueAnalytics,
} from "@/lib/leagues/get-league-analytics";
import LeagueTransferRankings from "@/components/leagues/LeagueTransferRankings";
import LeagueSquadRankings from "@/components/leagues/LeagueSquadRankings";
import { InjuryProneSquadExtremes } from "@/components/leagues/LeagueInjuryRankings";
import LeagueDisciplineRankings from "@/components/leagues/LeagueDisciplineRankings";

export default async function LeagueAnalytics() {
  const [data, discipline] = await Promise.all([
    getLeagueAnalytics(),
    getClubDisciplineRanking(),
  ]);

  return (
    <div className="page-stack min-w-0">
      <div id="league-finances" className="section-anchor">
        <LeagueTransferRankings
          finances={data.finances}
          seasons={data.seasons}
        />
      </div>
      <div id="league-squads" className="section-anchor">
        <LeagueSquadRankings squads={data.squads} />
      </div>
      <div id="league-injuries" className="section-anchor">
        <InjuryProneSquadExtremes
          most={data.mostInjuryProne}
          least={data.leastInjuryProne}
          season={data.injurySeason}
        />
      </div>
      <div id="league-discipline" className="section-anchor">
        <LeagueDisciplineRankings clubs={discipline} season={CURRENT_SEASON} />
      </div>
    </div>
  );
}

export function LeagueAnalyticsSkeleton() {
  return (
    <div
      aria-label="Loading league analytics"
      className="grid gap-10 lg:grid-cols-2"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-72 animate-pulse bg-surface-muted" />
      ))}
    </div>
  );
}
