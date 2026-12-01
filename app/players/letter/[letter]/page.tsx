import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClubName from "@/components/clubs/ClubName";
import PlayerCardImage from "@/components/players/PlayerCardImage";
import PlayerList from "@/components/players/PlayerList";

import { prisma } from "@/lib/prisma";
import { PLAYER_ALPHABET, PLAYER_LIST_ID } from "@/lib/players/player-list";
import { TOP_FIVE_LEAGUE_IDS } from "@/lib/sync/scope";
import { createPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 60;

interface PlayersByLetterPageProps {
  params: Promise<{
    letter: string;
  }>;
}

export function generateStaticParams() {
  return PLAYER_ALPHABET.map((letter) => ({
    letter: letter.toLowerCase(),
  }));
}

export async function generateMetadata({
  params,
}: PlayersByLetterPageProps): Promise<Metadata> {
  const { letter: rawLetter } = await params;
  const letter = rawLetter.toUpperCase();

  if (!PLAYER_ALPHABET.includes(letter)) {
    return { title: "Players not found", robots: { index: false } };
  }

  return createPageMetadata({
    title: `Football Players Beginning with ${letter}`,
    description: `Browse football players whose surnames begin with ${letter}, including their clubs, transfers and performance data.`,
    path: `/players/letter/${letter.toLowerCase()}`,
  });
}

export default async function PlayersByLetterPage({
  params,
}: PlayersByLetterPageProps) {
  const { letter: rawLetter } = await params;
  const letter = rawLetter.toUpperCase();

  if (!PLAYER_ALPHABET.includes(letter)) {
    notFound();
  }

  const players = await prisma.player.findMany({
    where: {
      sortName: {
        startsWith: letter,
      },

      currentClub: {
        is: {
          league: {
            is: {
              transfermarktId: {
                in: [...TOP_FIVE_LEAGUE_IDS],
              },
            },
          },
        },
      },
    },

    orderBy: [
      {
        sortName: "asc",
      },
      {
        name: "asc",
      },
    ],

    select: {
      id: true,
      slug: true,
      name: true,
      sortName: true,
      imageUrl: true,

      currentClub: {
        select: {
          name: true,
          logoUrl: true,
        },
      },
    },
  });

  return (
    <main id="main-content" tabIndex={-1} className="app-page">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 id="player-letter-heading" className="page-title">Players: {letter}</h1>

          <p className="mt-1 text-sm text-secondary">
            {players.length.toLocaleString()}{" "}
            {players.length === 1 ? "player" : "players"}
          </p>
        </div>

        <div className="relative shrink-0 text-right">
          <Link href="/players" className="text-sm font-medium text-brand-link hover:underline">
            All letters
          </Link>
          <a
            href={"#" + PLAYER_LIST_ID}
            className="sr-only text-sm font-medium text-brand-link focus:not-sr-only focus:absolute focus:top-full focus:right-0 focus:mt-1 focus:w-max focus:whitespace-nowrap"
          >
            Skip to player list
          </a>
        </div>
      </div>

      <AlphabetNav activeLetter={letter} />

      <PlayerList>
        {players.length === 0 ? (
          <p className="text-secondary">No players found for {letter}.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {players.map((player, index) => (
              <Link
                key={player.id}
                href={`/players/${player.slug}`}
                className={`card-link relative flex min-h-28 items-stretch overflow-hidden !py-0 !pr-0${index >= 6 ? " defer-card" : ""}`}
              >
                <div className="min-w-0 flex-1 py-4 pr-28">
                  <h2 className="font-bold break-words">
                    {player.sortName ?? player.name}
                  </h2>

                  {player.currentClub ? (
                    <ClubName
                      club={player.currentClub}
                      size={18}
                      className="mt-1 text-sm text-secondary"
                    />
                  ) : (
                    <p className="text-sm text-secondary">No current club</p>
                  )}
                </div>
                <PlayerCardImage
                  src={player.imageUrl}
                  playerName={player.name}
                  preload={index === 0}
                  fillCard
                  overlayCard
                />
              </Link>
            ))}
          </div>
        )}
      </PlayerList>
    </main>
  );
}

function AlphabetNav({ activeLetter }: { activeLetter: string }) {
  return (
    <nav
      aria-label="Player surname index"
      className="sticky top-16 z-40 -mx-4 overflow-x-auto border-y border-divider bg-surface/95 px-4 py-3 shadow-sm backdrop-blur"
    >
      <div className="flex min-w-max gap-1">
        {PLAYER_ALPHABET.map((letter) => {
          const isActive = letter === activeLetter;

          return (
            <a
              key={letter}
              href={`/players/letter/${letter.toLowerCase()}#${PLAYER_LIST_ID}`}
              aria-current={isActive ? "page" : undefined}
              className={[
                "flex h-8 w-8 items-center justify-center rounded text-sm font-semibold transition",
                isActive
                  ? "bg-brand text-white"
                  : "text-secondary-strong hover:bg-brand-soft hover:text-brand-link",
              ].join(" ")}
            >
              {letter}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
