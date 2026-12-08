/** @jest-environment node */

jest.mock("@/lib/prisma", () => ({
  prisma: {
    player: { findMany: jest.fn() },
    club: { findMany: jest.fn() },
    league: { findMany: jest.fn() },
  },
}));

import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";
import { GET } from "./route";

describe("search API", () => {
  beforeEach(() => {
    (prisma.player.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.club.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.league.findMany as jest.Mock).mockResolvedValue([]);
  });

  it("returns no results without querying for fewer than two characters", async () => {
    const response = await GET({
      nextUrl: new URL("http://localhost/api/search?q=a"),
    } as never);
    expect(await response.json()).toEqual({
      players: [],
      clubs: [],
      leagues: [],
    });
    expect(prisma.player.findMany).not.toHaveBeenCalled();
  });

  it("searches each category case-insensitively with a five-result limit", async () => {
    await GET({
      nextUrl: new URL("http://localhost/api/search?q=%20villa%20"),
    } as never);
    expect(prisma.player.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { name: { contains: "villa", mode: "insensitive" } },
        take: 5,
      }),
    );
    expect(prisma.club.findMany).toHaveBeenCalledTimes(1);
    expect(prisma.league.findMany).toHaveBeenCalledTimes(1);
  });

  it("returns the player, club and league suggestion fields as JSON", async () => {
    const players = [
      {
        id: "p1",
        name: "Harry Kane",
        slug: "harry-kane-1",
        position: "Centre-Forward",
        imageUrl: null,
      },
    ];
    const clubs = [
      { id: "c1", name: "Tottenham", slug: "tottenham-148", logoUrl: null },
    ];
    const leagues = [
      {
        id: "l1",
        name: "Premier League",
        slug: "premier-league",
        country: "England",
        transfermarktId: "GB1",
      },
    ];
    (prisma.player.findMany as jest.Mock).mockResolvedValueOnce(players);
    (prisma.club.findMany as jest.Mock).mockResolvedValueOnce(clubs);
    (prisma.league.findMany as jest.Mock).mockResolvedValueOnce(leagues);

    const response = await GET(
      new NextRequest("http://localhost/api/search?q=kan"),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toEqual({ players, clubs, leagues });
  });
});
