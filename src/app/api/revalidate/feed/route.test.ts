/** @jest-environment node */
import { revalidatePath } from "next/cache";
import { fetchFromApi } from "@/lib/sync/api";
import { prisma } from "@/lib/prisma";
import { POST } from "./route";
import { POST as sync } from "@/app/api/sync/transfers/route";
import { notifyFeedUpdate } from "../../../../../scripts/run-feed";

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
  revalidateTag: jest.fn(),
}));
jest.mock("@/lib/prisma", () => ({
  prisma: {
    player: { findMany: async () => [{ id: "1", transfermarktId: "2" }] },
    club: { upsert: async () => ({ id: "3" }) },
    transfer: { upsert: jest.fn() },
  },
}));
jest.mock("@/lib/sync/scope", () => ({
  getTopFiveFirstTeamClubIds: async () => new Set(["3"]),
}));
jest.mock("@/lib/sync/api", () => ({ fetchFromApi: jest.fn() }));

const env = process.env;
beforeEach(() => {
  process.env = {
    ...env,
    FEED_REVALIDATE_SECRET: "test-secret",
    FEED_REVALIDATE_ORIGIN: "https://example.org",
  };
});
afterEach(() => {
  process.env = env;
  jest.restoreAllMocks();
});

function expectRefresh(feed = false) {
  expect(jest.mocked(revalidatePath).mock.calls).toEqual([
    ["/"],
    ["/clubs/[slug]", "page"],
    ["/leagues/[slug]", "page"],
    ["/leagues"],
    ["/clubs"],
    ["/players/[slug]", "page"],
    ...(feed ? [["/players/letter/[letter]", "page"]] : []),
  ]);
}

it("rejects unauthorised requests and fails closed without a secret", async () => {
  const request = new Request("https://example.org", {
    headers: { Authorization: "Bearer undefined" },
  });
  expect((await POST(request)).status).toBe(401);
  delete process.env.FEED_REVALIDATE_SECRET;
  expect((await POST(request)).status).toBe(401);
  expect(revalidatePath).not.toHaveBeenCalled();
});

it("accepts the CLI notification and refreshes the feed pages", async () => {
  jest.spyOn(global, "fetch").mockImplementation(async (url, init) => {
    expect(String(url)).toBe("https://example.org/api/revalidate/feed");
    expect(init?.method).toBe("POST");
    return POST(new Request(url, init));
  });
  await notifyFeedUpdate();
  expectRefresh(true);
});

it("does not refresh when no transfers qualify", async () => {
  jest.mocked(fetchFromApi).mockResolvedValueOnce({ transfers: [] });
  await sync();
  expect(revalidatePath).not.toHaveBeenCalled();
});

it("refreshes once even if a later upsert fails", async () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  const transfer = { clubFrom: { id: "3", name: "Club" } };
  jest
    .mocked(fetchFromApi)
    .mockResolvedValueOnce({ transfers: [transfer, transfer, transfer] });
  (prisma.transfer.upsert as jest.Mock)
    .mockResolvedValueOnce({})
    .mockResolvedValueOnce({})
    .mockRejectedValueOnce(new Error("failed"));
  const response = await sync();
  expect(await response.json()).toMatchObject({ failCount: 1 });
  expectRefresh();
});

it.each(["metrics", "performance"] as const)(
  "leaves the homepage cached after a %s import",
  async (scope) => {
    jest
      .spyOn(global, "fetch")
      .mockImplementation(async (url, init) => POST(new Request(url, init)));
    await notifyFeedUpdate(scope);
    expect(revalidatePath).toHaveBeenCalledWith("/players/[slug]", "page");
    expect(revalidatePath).not.toHaveBeenCalledWith("/");
    expect(revalidatePath).toHaveBeenCalledTimes(scope === "metrics" ? 2 : 4);
  },
);

it("reports rejected notifications instead of repeating the import", async () => {
  const send = jest
    .spyOn(global, "fetch")
    .mockResolvedValue(new Response(null, { status: 401 }));
  await expect(notifyFeedUpdate()).rejects.toThrow("cache:refresh");
  expect(send).toHaveBeenCalledTimes(1);
});
