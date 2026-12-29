import { runImport } from "@/lib/prisma";

class RejectedRefresh extends Error {}

type Scope = "all" | "performance" | "metrics";

export async function notifyFeedUpdate(scope: Scope = "all") {
  const origin = process.env.FEED_REVALIDATE_ORIGIN;
  const secret = process.env.FEED_REVALIDATE_SECRET;

  if (!origin || !secret) {
    throw new Error(
      "Set both FEED_REVALIDATE_ORIGIN and FEED_REVALIDATE_SECRET.",
    );
  }

  const url = new URL("/api/revalidate/feed", origin);
  if (
    url.protocol !== "https:" &&
    !["localhost", "127.0.0.1"].includes(url.hostname)
  ) {
    throw new Error("Feed cache refresh requires HTTPS outside localhost.");
  }
  if (scope !== "all") url.searchParams.set("scope", scope);
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${secret}` },
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 204) return;
      if (response.status < 500 && response.status !== 429) {
        throw new RejectedRefresh(
          `Cache refresh rejected (HTTP ${response.status}).`,
        );
      }
      throw new Error(`Cache refresh failed (HTTP ${response.status}).`);
    } catch (error) {
      if (attempt === 3 || error instanceof RejectedRefresh) {
        throw new Error(
          "Check cache configuration and retry with npm run cache:refresh.",
          { cause: error },
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
}

export function runFeed<T>(work: () => Promise<T>, scope: Scope = "all") {
  return runImport(work, () => notifyFeedUpdate(scope));
}

if (require.main === module) {
  notifyFeedUpdate().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
