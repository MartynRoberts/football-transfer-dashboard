/** @jest-environment node */
import { revalidatePath } from "next/cache";
import { fetchFromApi } from "@/lib/sync/api";
import { prisma } from "@/lib/prisma";
import { POST } from "./route";
import { POST as sync } from "@/app/api/sync/transfers/route";
import { notifyTransferUpdate } from "../../../../../scripts/notify-transfer-update";

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));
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
    TRANSFER_REVALIDATE_SECRET: "test-secret",
    TRANSFER_REVALIDATE_ORIGIN: "https://example.org",
  };
});
afterEach(() => {
  process.env = env;
  jest.restoreAllMocks();
});

function expectRefresh() {
  expect(jest.mocked(revalidatePath).mock.calls).toEqual([
    ["/"],
    ["/leagues"],
    ["/clubs"],
    ["/players/[slug]", "page"],
    ["/clubs/[slug]", "page"],
    ["/leagues/[slug]", "page"],
  ]);
}

it("rejects unauthorised requests and fails closed without a secret", async () => {
  const request = new Request("https://example.org", {
    headers: { Authorization: "Bearer undefined" },
  });
  expect((await POST(request)).status).toBe(401);
  delete process.env.TRANSFER_REVALIDATE_SECRET;
  expect((await POST(request)).status).toBe(401);
  expect(revalidatePath).not.toHaveBeenCalled();
});

it("accepts the CLI notification and refreshes only transfer-related routes", async () => {
  jest.spyOn(global, "fetch").mockImplementation(async (url, init) => {
    expect(String(url)).toBe("https://example.org/api/revalidate/transfers");
    expect(init?.method).toBe("POST");
    return POST(new Request(url, init));
  });
  await notifyTransferUpdate();
  expectRefresh();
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
