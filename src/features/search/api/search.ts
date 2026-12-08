import "server-only";

import { prisma } from "@/lib/prisma";

export async function search(query: string, limit: number) {
  const [players, clubs, leagues] = await Promise.all([
    prisma.player.findMany({
      where: { name: { contains: query, mode: "insensitive" } },
      select: { id: true, name: true, slug: true, position: true, imageUrl: true },
      orderBy: { name: "asc" },
      take: limit,
    }),
    prisma.club.findMany({
      where: { name: { contains: query, mode: "insensitive" } },
      select: { id: true, name: true, slug: true, logoUrl: true },
      orderBy: { name: "asc" },
      take: limit,
    }),
    prisma.league.findMany({
      where: { name: { contains: query, mode: "insensitive" } },
      select: {
        id: true,
        name: true,
        slug: true,
        country: true,
        transfermarktId: true,
      },
      orderBy: { name: "asc" },
      take: limit,
    }),
  ]);

  return { players, clubs, leagues };
}
