import { TOP_FIVE_LEAGUE_IDS } from "@/config/leagues";
import { prisma } from "../prisma";

export { TOP_FIVE_LEAGUE_IDS } from "@/config/leagues";
export { CURRENT_SEASON, getCurrentSeason, TRANSFER_SEASON } from "@/config/seasons";

let firstTeamClubIdsPromise: Promise<Set<string>> | undefined;

export function getTopFiveFirstTeamClubIds(): Promise<Set<string>> {
  firstTeamClubIdsPromise ??= prisma.club
    .findMany({
      where: {
        transfermarktId: {
          not: null,
        },
        league: {
          is: {
            transfermarktId: {
              in: [...TOP_FIVE_LEAGUE_IDS],
            },
          },
        },
      },
      select: {
        transfermarktId: true,
      },
    })
    .then(
      (clubs) =>
        new Set(
          clubs.flatMap((club) =>
            club.transfermarktId ? [club.transfermarktId] : [],
          ),
        ),
    );

  return firstTeamClubIdsPromise;
}
