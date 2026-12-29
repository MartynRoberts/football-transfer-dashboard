import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getLeagueMetadata, getLeaguePageData } from "@/features/leagues/api/get-leagues";
import { notFound } from "next/navigation";
import ClubIdentity from "@/features/clubs/components/ClubIdentity";
import LeagueDetailAnalytics, {
  LeagueDetailAnalyticsSkeleton,
} from "@/features/leagues/components/LeagueDetailAnalytics";
import LeagueIdentity from "@/features/leagues/components/LeagueIdentity";
import { createPageMetadata } from "@/lib/seo/metadata";
import SectionNav from "@/components/navigation/SectionNav";

interface LeaguePageProps {
  params: Promise<{ slug: string }>;
}

// Generate each detail page on its first visit.
export const revalidate = 86400;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: LeaguePageProps): Promise<Metadata> {
  const { slug } = await params;
  const league = await getLeagueMetadata(slug);

  if (!league) {
    return { title: "League not found", robots: { index: false } };
  }

  return createPageMetadata({
    title: `${league.name} Transfers & Statistics`,
    description: `Explore ${league.name} clubs, transfers, spending, squad values and performance analytics${league.country ? ` in ${league.country}` : ""}.`,
    path: `/leagues/${slug}`,
  });
}

export default async function LeaguePage({ params }: LeaguePageProps) {
  const { slug } = await params;

  const league = await getLeaguePageData(slug);

  if (!league) {
    notFound();
  }

  return (
    <main id="main-content" tabIndex={-1} className="app-page page-stack min-w-0 overflow-x-clip">
      {/* Header */}
      <section id="overview" className="section-anchor">
        <LeagueIdentity league={league} h1 country imagePreload />
      </section>

      <SectionNav
        items={[
          { id: "overview", label: "Overview" },
          { id: "clubs", label: "Clubs" },
          { id: "latest-transfers", label: "Latest transfers" },
          { id: "finances", label: "Finances" },
          { id: "squads", label: "Squads" },
          { id: "availability", label: "Availability" },
          { id: "discipline", label: "Discipline" },
        ]}
      />

      {/* Clubs */}
      <section id="clubs" className="section-anchor">
        <h2 className="section-title">Clubs</h2>

        <div className="grid gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {league.clubs.map((club) => (
            <Link
              key={club.id}
              href={`/clubs/${club.slug}`}
              className="card-link"
            >
              <ClubIdentity club={club} link={false} />
            </Link>
          ))}
        </div>
      </section>

      <Suspense fallback={<LeagueDetailAnalyticsSkeleton />}>
        <LeagueDetailAnalytics leagueId={league.id} leagueName={league.name} />
      </Suspense>
    </main>
  );
}
