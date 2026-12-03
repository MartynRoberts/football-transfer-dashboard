import Link from "next/link";
import EntityLinkRow from "@/components/ui/EntityLinkRow";
import EntityLogo from "@/components/ui/EntityLogo";
import { LEAGUE_META } from "@/lib/data/leagues";

interface Props {
  league: {
    name: string;
    transfermarktId?: string | null;
    slug: string;
    country?: string | null;
  };

  link?: boolean;
  linkLabel?: string;
  h1?: boolean;
  country?: boolean;
  imagePreload?: boolean;
  imageSize?: number;
  headingLevel?: 2 | 3;
}

export default function LeagueIdentity({
  league,
  link = false,
  linkLabel,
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
  const logo = meta?.logo ? (
    <EntityLogo
      src={meta.logo}
      alt={`${league.name} logo`}
      size={width}
      preload={imagePreload}
    />
  ) : null;

  if (linkLabel) {
    return (
      <EntityLinkRow
        href={`/leagues/${league.slug}`}
        label={linkLabel}
        name={league.name}
        logo={logo}
      />
    );
  }

  const content = (
    <div className="flex items-center gap-4">
      {logo}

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
