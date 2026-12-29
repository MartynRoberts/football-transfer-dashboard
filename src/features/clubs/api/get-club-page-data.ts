import "server-only";

import { prisma } from "@/lib/prisma";
import { TRANSFER_SEASON } from "@/config/seasons";
import { getCurrentSquadPlayers } from "../lib/current-squad";
import { effectiveTransferDateFilter } from "../lib/effective-transfers";
import { formatNetSpend, getLastThreeSeasons } from "../lib/transfer-summary";

export function getClubMetadata(slug: string) {
  return prisma.club.findUnique({
    where: { slug },
    select: {
      name: true,
      logoUrl: true,
      league: { select: { name: true } },
    },
  });
}

export async function getClubPageData(slug: string, now = new Date()) {
  const effectiveTransferFilter = effectiveTransferDateFilter(now);
  const club = await prisma.club.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      leagueId: true,
      league: {
        select: {
          name: true,
          slug: true,
          country: true,
          transfermarktId: true,
        },
      },
      players: {
        orderBy: [
          { shirtNumber: { sort: "asc", nulls: "last" } },
          { name: "asc" },
        ],
        select: {
          id: true,
          slug: true,
          name: true,
          shirtNumber: true,
          position: true,
          secondaryPositions: true,
          imageUrl: true,
          dateOfBirth: true,
          contract: true,
        },
      },
      incomingTransfers: {
        where: { season: TRANSFER_SEASON, ...effectiveTransferFilter },
        select: {
          id: true,
          fee: true,
          transferType: true,
          marketValue: true,
          player: { select: { name: true, slug: true } },
          fromClub: { select: { name: true, logoUrl: true } },
          toClub: { select: { name: true, logoUrl: true } },
        },
        orderBy: { transferDate: "desc" },
        take: 10,
      },
      outgoingTransfers: {
        where: { season: TRANSFER_SEASON, ...effectiveTransferFilter },
        select: {
          id: true,
          fee: true,
          transferType: true,
          marketValue: true,
          player: { select: { name: true, slug: true } },
          fromClub: { select: { name: true, logoUrl: true } },
          toClub: { select: { name: true, logoUrl: true } },
        },
        orderBy: { transferDate: "desc" },
        take: 10,
      },
      _count: {
        select: {
          incomingTransfers: {
            where: { season: TRANSFER_SEASON, ...effectiveTransferFilter },
          },
          outgoingTransfers: {
            where: { season: TRANSFER_SEASON, ...effectiveTransferFilter },
          },
        },
      },
    },
  });

  if (!club) return null;

  const scheduledTransfers = await prisma.transfer.findMany({
    where: {
      transferDate: { gt: now },
      OR: [{ fromClubId: club.id }, { toClubId: club.id }],
    },
    select: {
      fromClubId: true,
      toClubId: true,
      player: {
        select: {
          id: true,
          slug: true,
          name: true,
          shirtNumber: true,
          position: true,
          secondaryPositions: true,
          imageUrl: true,
          dateOfBirth: true,
          contract: true,
        },
      },
    },
    orderBy: { transferDate: "asc" },
  });
  const currentSquadPlayers = getCurrentSquadPlayers(
    club.id,
    club.players,
    scheduledTransfers,
  );
  const lastThreeTransferSeasons = getLastThreeSeasons(TRANSFER_SEASON);
  const [
    currentSeasonIncoming,
    currentSeasonOutgoing,
    threeYearIncoming,
    threeYearOutgoing,
  ] = await Promise.all([
    prisma.transfer.aggregate({
      where: {
        toClubId: club.id,
        season: TRANSFER_SEASON,
        fee: { not: null },
        ...effectiveTransferFilter,
      },
      _sum: { fee: true },
    }),
    prisma.transfer.aggregate({
      where: {
        fromClubId: club.id,
        season: TRANSFER_SEASON,
        fee: { not: null },
        ...effectiveTransferFilter,
      },
      _sum: { fee: true },
    }),
    prisma.transfer.aggregate({
      where: {
        toClubId: club.id,
        season: { in: lastThreeTransferSeasons },
        fee: { not: null },
        ...effectiveTransferFilter,
      },
      _sum: { fee: true },
    }),
    prisma.transfer.aggregate({
      where: {
        fromClubId: club.id,
        season: { in: lastThreeTransferSeasons },
        fee: { not: null },
        ...effectiveTransferFilter,
      },
      _sum: { fee: true },
    }),
  ]);

  const currentNetSpend = formatNetSpend(
    (currentSeasonIncoming._sum.fee ?? 0) -
      (currentSeasonOutgoing._sum.fee ?? 0),
  );
  const threeYearNetSpend = formatNetSpend(
    (threeYearIncoming._sum.fee ?? 0) - (threeYearOutgoing._sum.fee ?? 0),
  );

  return { renderedAt: now.getTime(), club, currentSquadPlayers, currentNetSpend, threeYearNetSpend };
}
