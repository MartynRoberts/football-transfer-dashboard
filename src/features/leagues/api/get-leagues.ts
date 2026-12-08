import "server-only";

import { prisma } from "@/lib/prisma";

export function getLeagues() {
  return prisma.league.findMany();
}

export function getLeagueDirectory() {
  return prisma.league.findMany({
    orderBy: {
      name: "asc",
    },
    include: {
      _count: {
        select: {
          clubs: true,
        },
      },
    },
  });
}

export function getLeagueMetadata(slug: string) {
  return prisma.league.findUnique({
    where: { slug },
    select: { name: true, country: true },
  });
}

export function getLeaguePageData(slug: string) {
  return prisma.league.findUnique({
    where: {
      slug,
    },
    include: {
      clubs: {
        orderBy: {
          name: "asc",
        },
        include: {
          _count: {
            select: {
              players: true,
              outgoingTransfers: true,
              incomingTransfers: true,
            },
          },
        },
      },
    },
  });
}
