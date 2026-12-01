import Image from "next/image";
import Link from "next/link";
import { LEAGUE_META } from "@/lib/data/leagues";

interface Props {
  league: {
    name: string;
    transfermarktId?: string | null;
    slug: string;
    country?: string | null;
  };

  link?: boolean;
  h1?: boolean;
  country?: boolean;
  imagePreload?: boolean;
  imageSize?: number;
  headingLevel?: 2 | 3;
}

export default function LeagueIdentity({
  league,
  link = false,
  h1 = false,
  country = false,
  imagePreload = false,
  imageSize,
  headingLevel = 3,
}: Props) {
  const meta = league.transfermarktId
    ? LEAGUE_META[league.transfermarktId as keyof typeof LEAGUE_META]
    : null;

  let width = 32;
  if (!link && h1 && country) {
    width = 48;
  }
  if (imageSize) {
    width = imageSize;
  }
  const content = (
    <div className="flex items-center gap-4">
      {meta?.logo && (
        <Image
          src={meta.logo}
          alt={`${league.name} logo`}
          width={width}
          height={width}
          preload={imagePreload}
          fetchPriority={imagePreload ? "high" : "auto"}
          style={{ width, height: width }}
          className="shrink-0 object-contain"
        />
      )}

      {link ? (
        <span className="entity-title font-medium">{league.name}</span>
      ) : !link && h1 && country ? (
        <div className="ml-2">
          <h1 className="page-title">{league.name}</h1>
          <p className="text-secondary">{league.country ?? "Unknown country"}</p>
        </div>
      ) : country ? (
        <div>
          {headingLevel === 2 ? (
            <h2 className="font-semibold text-foreground">{league.name}</h2>
          ) : (
            <h3 className="font-semibold text-foreground">{league.name}</h3>
          )}
          <p className="text-xs text-secondary">
            {league.country ?? "Unknown country"}
          </p>
        </div>
      ) : (
        <h3 className="font-medium">{league.name}</h3>
      )}
    </div>
  );

  if (link) {
    return (
      <Link href={`/leagues/${league.slug}`} className="entity-link">
        {content}
      </Link>
    );
  }

  return content;
}
