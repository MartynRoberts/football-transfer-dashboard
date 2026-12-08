import "server-only";

import { TOP_FIVE_LEAGUE_IDS } from "@/config/leagues";
import { prisma } from "@/lib/prisma";

export function getPlayersByLetter(letter: string) {
  return prisma.player.findMany({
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
}
