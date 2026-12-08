import "server-only";

import { prisma } from "@/lib/prisma";
import { TOP_FIVE_LEAGUE_IDS } from "@/config/leagues";

export function getClubs() {
  return prisma.club.findMany({
    where: {
      league: {
        transfermarktId: {
          in: [...TOP_FIVE_LEAGUE_IDS],
        },
      },
    },
    orderBy: {
      name: "asc",
    },
    include: {
      league: true,
      _count: {
        select: {
          players: true,
        },
      },
    },
  });
}
