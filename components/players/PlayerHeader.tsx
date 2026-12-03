import Image from "next/image";
import type { ReactNode } from "react";
import PlayerCardImage from "@/components/players/PlayerCardImage";
import type { PlayerWithPageRelations } from "@/lib/players/types";
import { getNationalityCode } from "@/lib/players/nationality-code";
import PlayerPositionsPitch from "@/components/players/PlayerPositionsPitch";
import ClubLogo from "@/components/clubs/ClubLogo";
import ClubIdentity from "@/components/clubs/ClubIdentity";
import EntityLinkRow from "@/components/ui/EntityLinkRow";
import PlayerProfileCards from "@/components/players/PlayerProfileCards";
import HeightPercentiles from "./HeightPercentiles";
import { formatContractTimeRemaining } from "@/lib/players/contract-duration";

interface PlayerHeaderProps {
  player: PlayerWithPageRelations;
  secondaryPositions: string[];
  navigation?: ReactNode;
}

export default function PlayerHeader({
  player,
  secondaryPositions,
  navigation,
}: PlayerHeaderProps) {
  const nationalityCode = getNationalityCode(player.nationality);
  const age = player.dateOfBirth ? calculateAge(player.dateOfBirth) : null;
  const club = player.currentClub;

  return (
    <div className="contents">
      <section
        id="overview"
        className="section-anchor flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
      >
        <div className="flex min-w-0 min-h-28 items-stretch gap-4 sm:gap-6">
          <PlayerCardImage
            src={player.imageUrl}
            playerName={player.name}
            preload
            fillCard
          />

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-base sm:text-lg">
              {nationalityCode && (
                <Image
                  src={`/images/flags/${nationalityCode}.svg`}
                  alt={`${player.nationality} flag`}
                  width={21}
                  height={16}
                  unoptimized
                  loading="eager"
                  className="h-[0.75em] w-[1em] shrink-0"
                />
              )}

              <span>{player.nationality ?? "-"}</span>
            </div>

            <h1 className="mt-2 text-2xl leading-tight font-bold break-words sm:text-3xl sm:leading-9">
              {player.shirtNumber != null ? `#${player.shirtNumber} ` : ""}{" "}
              {player.name}
            </h1>

            <div className="mt-2">
              <p className="text-lg">{player.position ?? "Unknown position"}</p>
              {/*
            {secondaryPositions.map((position) => (
              <p key={position} className="text-sm text-secondary">
                {position}
              </p>
            ))}
            */}
            </div>
          </div>
        </div>

        <div className="min-w-0 border-t border-divider pt-4 sm:hidden">
          {club ? (
            <EntityLinkRow
              href={`/clubs/${club.slug}`}
              label="Current club"
              name={club.name}
              logo={<ClubLogo url={club.logoUrl} name={club.name} size={40} />}
            />
          ) : (
            <p className="text-sm text-secondary">No current club</p>
          )}
        </div>

        <div className="hidden min-w-0 sm:block sm:[&_h1]:text-3xl sm:[&_h1]:leading-tight sm:[&_h1]:break-words">
          {club ? (
            <ClubIdentity
              club={club}
              link
              showLeague={false}
              h1
            />
          ) : (
            "-"
          )}
        </div>
      </section>

      {navigation}

      <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(20rem,1fr)_minmax(20rem,1fr)]">
        <PlayerPositionsPitch
          primaryPosition={player.position}
          secondaryPositions={secondaryPositions}
        />

        <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
          {player.dateOfBirth && age !== null && (
            <div className="analytics-panel">
              <div className="text-sm text-secondary">Age</div>
              <div className="text-xl font-semibold">{age}</div>
              <div className="mt-1 text-sm text-secondary">
                Born {player.dateOfBirth.toLocaleDateString("en-GB")}
              </div>
            </div>
          )}
          <PlayerProfileCards player={player} />

          <div className="analytics-panel">
            <div className="text-sm text-secondary">Joined Club</div>
            <div className="text-xl font-semibold">
              {player.joinedOn
                ? player.joinedOn.toLocaleDateString("en-GB")
                : "-"}
            </div>
          </div>
          <div className="analytics-panel">
            <div className="text-sm text-secondary">Contract Until</div>
            <div className="text-xl font-semibold">
              {player.contract
                ? player.contract.toLocaleDateString("en-GB")
                : "-"}
            </div>
            {player.contract && (
              <div className="mt-1 text-sm text-secondary">
                {formatContractTimeRemaining(player.contract)}
              </div>
            )}
          </div>
        </div>

        <HeightPercentiles player={player} />
      </section>
    </div>
  );
}

export function calculateAge(dateOfBirth: Date, today = new Date()): number {
  let age = today.getUTCFullYear() - dateOfBirth.getUTCFullYear();
  const birthdayHasPassed =
    today.getUTCMonth() > dateOfBirth.getUTCMonth() ||
    (today.getUTCMonth() === dateOfBirth.getUTCMonth() &&
      today.getUTCDate() >= dateOfBirth.getUTCDate());

  if (!birthdayHasPassed) {
    age -= 1;
  }

  return age;
}
