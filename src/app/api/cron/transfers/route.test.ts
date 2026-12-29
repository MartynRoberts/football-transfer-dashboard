/** @jest-environment node */
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { GET } from "./route";

jest.mock("next/cache", () => ({
  unstable_cache: (fn: unknown) => fn,
  revalidatePath: jest.fn(),
}));
jest.mock("@/lib/prisma", () => ({
  prisma: { transfer: { findMany: jest.fn() } },
}));

const env = process.env;
const request = new Request("https://example.org", {
  headers: { authorization: "Bearer test" },
});
beforeEach(() => {
  process.env = { ...env, CRON_SECRET: "test" };
  jest.useFakeTimers().setSystemTime(new Date("2027-01-01T00:07:00Z"));
});
afterEach(() => {
  process.env = env;
  jest.useRealTimers();
});

it("rejects unauthorised requests before reading the calendar", async () => {
  expect((await GET(new Request(request.url))).status).toBe(401);
  expect(prisma.transfer.findMany).not.toHaveBeenCalled();
});

it("leaves pages cached when there are only past and future transfers", async () => {
  (prisma.transfer.findMany as jest.Mock).mockResolvedValueOnce([
    { transferDate: new Date("2026-12-31") },
    { transferDate: new Date("2027-01-02") },
  ]);
  await GET(request);
  expect(revalidatePath).not.toHaveBeenCalled();
});

it("refreshes date-dependent pages when a transfer becomes effective", async () => {
  (prisma.transfer.findMany as jest.Mock).mockResolvedValueOnce([
    { transferDate: new Date("2027-01-01") },
  ]);
  await GET(request);
  expect(jest.mocked(revalidatePath).mock.calls).toEqual([
    ["/"],
    ["/clubs/[slug]", "page"],
    ["/leagues/[slug]", "page"],
  ]);
});
