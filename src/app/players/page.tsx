import { PLAYER_ALPHABET, PLAYER_LIST_ID } from "@/features/players/utils/player-list";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Football Players",
  description:
    "Browse football players by surname and explore transfer histories, market values, injuries and performance statistics.",
  path: "/players",
});

export default function PlayersPage() {
  return (
    <main id="main-content" tabIndex={-1} className="app-page">
      <h1 className="page-title mb-2">Players</h1>

      <p className="mb-6 text-secondary">Browse players by surname.</p>

      <nav
        aria-label="Player surname index"
        className="grid grid-cols-6 gap-2 sm:grid-cols-9 md:grid-cols-13"
      >
        {PLAYER_ALPHABET.map((letter) => (
          <a
            key={letter}
            href={`/players/letter/${letter.toLowerCase()}#${PLAYER_LIST_ID}`}
            className="card-link flex aspect-square items-center justify-center text-lg font-semibold"
          >
            {letter}
          </a>
        ))}
      </nav>
    </main>
  );
}
