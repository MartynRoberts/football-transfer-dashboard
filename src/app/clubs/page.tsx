import Link from "next/link";
import { getClubs } from "@/features/clubs/api/get-clubs";
import ClubIdentity from "@/features/clubs/components/ClubIdentity";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Football Clubs",
  description:
    "Browse clubs from Europe's top five leagues and explore their squads, transfers, spending and availability analytics.",
  path: "/clubs",
});

export default async function ClubsPage() {
  const clubs = await getClubs();
  return (
    <main id="main-content" tabIndex={-1} className="app-page">
      <h1 className="page-title mb-6">Clubs</h1>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {clubs.map((club) => (
          <Link
            key={club.id}
            href={`/clubs/${club.slug}`}
            className="card-link"
          >
            <ClubIdentity club={club} link={false} />
          </Link>
        ))}
      </div>
    </main>
  );
}
