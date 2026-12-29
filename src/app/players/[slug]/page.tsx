import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import AppearanceMetrics from "@/features/players/components/AppearanceMetrics";
import GoalsAndAssists from "@/features/players/components/GoalsAndAssists";
import InjuryHistory from "@/features/players/components/InjuryHistory";
import MarketValueHistory from "@/features/players/components/MarketValueHistory";
import PlayerHeader from "@/features/players/components/PlayerHeader";
import TransferHistory from "@/features/players/components/TransferHistory";
import SectionNav from "@/components/navigation/SectionNav";
import PlayerDiscipline from "@/features/players/components/PlayerDiscipline";
import {
  getPlayerMetadata,
  getPlayerPageData,
  getPlayerSeasonPerformances,
} from "@/features/players/api/get-player-page-data";
import type { SeasonPerformance } from "@/features/players/types/types";
import { createPageMetadata } from "@/lib/seo/metadata";

interface PlayerPageProps {
  params: Promise<{ slug: string }>;
}

// Generate each detail page on its first visit.
export const revalidate = false;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: PlayerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const player = await getPlayerMetadata(slug);

  if (!player) {
    return { title: "Player not found", robots: { index: false } };
  }

  const clubName = player.currentClub?.name ?? "their current club";
  const leagueName = player.currentClub?.league?.name;

  return createPageMetadata({
    title: `${player.name} Transfers, Stats & Market Value`,
    description: `View ${player.name}'s transfer history, market value, injuries and ${player.position ?? "player"} statistics for ${clubName}${leagueName ? ` in ${leagueName}` : ""}.`,
    path: `/players/${slug}`,
    image: player.imageUrl,
  });
}

async function PlayerSeasonSection({
  seasons,
  children,
}: {
  seasons: Promise<SeasonPerformance[]>;
  children: (seasons: SeasonPerformance[]) => ReactNode;
}) {
  return children(await seasons);
}

export default async function PlayerPage({ params }: PlayerPageProps) {
  const { slug } = await params;
  const data = await getPlayerPageData(slug);

  if (!data) {
    notFound();
  }

  const { player } = data;
  const seasonPerformances = getPlayerSeasonPerformances(player);
  const sectionNav = (
    <SectionNav
      items={[
        { id: "overview", label: "Overview" },
        { id: "market-value", label: "Market value" },
        ...(player.metric ? [{ id: "appearances", label: "Appearances" }] : []),
        { id: "performance", label: "Goals & assists" },
        { id: "discipline", label: "Discipline" },
        { id: "injuries", label: "Injuries" },
        { id: "transfers", label: "Transfers" },
      ]}
    />
  );

  return (
    <main id="main-content" tabIndex={-1} className="app-page page-stack min-w-0 overflow-x-clip">
      <PlayerHeader
        renderedAt={data.renderedAt}
        player={player}
        secondaryPositions={data.secondaryPositions}
        navigation={sectionNav}
      />
      <div id="market-value" className="section-anchor defer-offscreen">
        <MarketValueHistory
          histories={player.marketValueHistories}
          chartData={data.marketValueChartData}
          metric={player.metric}
          leagueName={player.currentClub?.league?.name ?? null}
          position={player.position}
        />
      </div>
      {player.metric && (
        <div id="appearances" className="section-anchor defer-offscreen">
          <AppearanceMetrics metric={player.metric} />
        </div>
      )}
      <div id="performance" className="section-anchor defer-offscreen">
        <Suspense
          fallback={<h2 className="section-title">Goals and Assists</h2>}
        >
          <PlayerSeasonSection seasons={seasonPerformances}>
            {(seasons) => <GoalsAndAssists seasons={seasons} />}
          </PlayerSeasonSection>
        </Suspense>
      </div>
      <div id="discipline" className="section-anchor defer-offscreen">
        <Suspense fallback={<h2 className="section-title">Discipline</h2>}>
          <PlayerSeasonSection seasons={seasonPerformances}>
            {(seasons) => <PlayerDiscipline seasons={seasons} />}
          </PlayerSeasonSection>
        </Suspense>
      </div>
      <div id="injuries" className="section-anchor defer-offscreen">
        <InjuryHistory injuries={player.injuries} metric={player.metric} />
      </div>
      <div id="transfers" className="section-anchor defer-offscreen">
        <TransferHistory transfers={player.transfers} />
      </div>
    </main>
  );
}
