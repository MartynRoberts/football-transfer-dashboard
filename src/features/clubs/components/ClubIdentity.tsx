import Link from "next/link";
import ClubLogo from "./ClubLogo";

interface ClubIdentityProps {
  club: {
    id: string;
    name: string;
    slug: string;
    logoUrl?: string | null;
    league?: {
      name: string;
      slug: string;
    } | null;
  };
  showLeague?: boolean;
  link?: boolean;
  linkLeague?: boolean;
  h1?: boolean;
  playerProfile?: boolean;
  imagePreload?: boolean;
}

export default function ClubIdentity({
  club,
  showLeague = true,
  link = true,
  linkLeague = false,
  h1 = false,
  playerProfile = false,
  imagePreload = false,
}: ClubIdentityProps) {
  let width = 40;
  if (!link) {
    width = 64;
  }

  const clubBadge = (
    <ClubLogo
      url={club.logoUrl}
      name={club.name}
      size={width}
      preload={imagePreload}
    />
  );

  const content = (
    <div
      className={`flex min-w-0 items-center gap-4 ${playerProfile && "justify-between"}`}
    >
      {!playerProfile && clubBadge}

      <div className="min-w-0">
        {h1 ? (
          <h1 className="page-title">{club.name}</h1>
        ) : showLeague ? (
          <p
            className={`break-words font-semibold text-foreground ${link ? "entity-title" : ""}`}
          >
            {club.name}
          </p>
        ) : playerProfile ? (
          <h1
            className={`break-words text-xl font-semibold ${link ? "entity-title" : ""}`}
          >
            {club.name}
          </h1>
        ) : (
          <h1
            className={`break-words font-semibold text-foreground ${link ? "entity-title" : ""}`}
          >
            {club.name}
          </h1>
        )}

        {showLeague && club.league && (
          <p className="text-xs text-secondary">
            {linkLeague ? (
              <Link
                href={`/leagues/${club.league.slug}`}
                className="entity-link"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="entity-title">{club.league.name}</span>
              </Link>
            ) : (
              club.league.name
            )}
          </p>
        )}
      </div>

      {playerProfile && clubBadge}
    </div>
  );

  if (!link || linkLeague) {
    return content;
  }

  return (
    <Link href={`/clubs/${club.slug}`} className="entity-link">
      {content}
    </Link>
  );
}
