import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClubAvailabilitySection, {
  ClubAvailabilitySkeleton,
} from "@/features/clubs/components/ClubAvailabilitySection";
import ClubSummary from "@/features/clubs/components/ClubSummary";
import ClubTransferTable from "@/features/clubs/components/ClubTransferTable";
import SquadMembers from "@/features/clubs/components/SquadMembers";
import SquadPositionCounts from "@/features/clubs/components/SquadPositionCounts";
import SquadPyramids from "@/features/clubs/components/SquadPyramids";
import { getClubMetadata, getClubPageData } from "@/features/clubs/api/get-club-page-data";
import { CURRENT_SEASON } from "@/config/seasons";
import { createPageMetadata } from "@/lib/seo/metadata";
import SectionNav from "@/components/navigation/SectionNav";

interface ClubPageProps {
  params: Promise<{ slug: string }>;
}

// Generate each detail page on its first visit.
export const revalidate = false;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: ClubPageProps): Promise<Metadata> {
  const { slug } = await params;
  const club = await getClubMetadata(slug);

  if (!club) {
    return { title: "Club not found", robots: { index: false } };
  }

  const leagueName = club.league?.name ?? "European football";

  return createPageMetadata({
    title: `${club.name} Transfers, Squad & Statistics`,
    description: `Explore ${club.name} transfers, squad details, net spend and availability analytics in ${leagueName}.`,
    path: `/clubs/${slug}`,
    image: club.logoUrl,
  });
}

export default async function ClubPage({ params }: ClubPageProps) {
  const { slug } = await params;
  const data = await getClubPageData(slug);
  if (!data) notFound();

  const { club, currentSquadPlayers, currentNetSpend, threeYearNetSpend } = data;
  const summaryMetrics = [
    { label: "Squad Size", value: currentSquadPlayers.length },
    { label: "Arrivals", value: club._count.incomingTransfers },
    { label: "Departures", value: club._count.outgoingTransfers },
    {
      label: "Net spend this season",
      value: currentNetSpend.value,
      detail: currentNetSpend.detail,
    },
    {
      label: "Net spend — last 3 seasons",
      value: threeYearNetSpend.value,
      detail: threeYearNetSpend.detail,
    },
  ];
  const sectionNav = (
    <SectionNav
      items={[
        { id: "overview", label: "Overview" },
        { id: "incoming", label: "Incoming" },
        { id: "outgoing", label: "Outgoing" },
        { id: "squad-profile", label: "Squad profile" },
        ...(club.leagueId
          ? [{ id: "availability", label: "Availability" }]
          : []),
        { id: "players", label: "Players" },
      ]}
    />
  );

  return (
    <main id="main-content" tabIndex={-1} className="app-page page-stack">
      <ClubSummary
        club={club}
        metrics={summaryMetrics}
        navigation={sectionNav}
      />
      <div id="incoming" className="section-anchor defer-offscreen">
        <ClubTransferTable
          direction="incoming"
          transfers={club.incomingTransfers}
        />
      </div>
      <div id="outgoing" className="section-anchor defer-offscreen">
        <ClubTransferTable
          direction="outgoing"
          transfers={club.outgoingTransfers}
        />
      </div>
      <div
        id="squad-profile"
        className="section-anchor defer-offscreen page-stack"
      >
        <SquadPositionCounts players={currentSquadPlayers} />
        <SquadPyramids
          renderedAt={data.renderedAt}
          players={currentSquadPlayers.map(({ id, dateOfBirth, contract }) => ({
            id, dateOfBirth, contract,
          }))}
        />
      </div>
      {club.leagueId && (
        <div id="availability" className="section-anchor defer-offscreen">
          <Suspense fallback={<ClubAvailabilitySkeleton />}>
            <ClubAvailabilitySection
              clubId={club.id}
              leagueId={club.leagueId}
              leagueName={club.league?.name ?? "League"}
              season={CURRENT_SEASON}
            />
          </Suspense>
        </div>
      )}
      <div id="players" className="section-anchor defer-offscreen">
        <SquadMembers players={currentSquadPlayers} />
      </div>
    </main>
  );
}
