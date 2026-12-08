import { fetchFromApi } from "@/lib/sync/api";

async function main() {
  const data = await fetchFromApi<{ transfers: Record<string, unknown>[] }>("/players/226049/transfers");
  if (!data) throw new Error("Could not fetch player transfers");

  for (const t of data.transfers) {
    console.log({
      id: t.id,
      fee: t.fee,
      marketValue: t.marketValue,
      transferType: t.transferType,
      keys: Object.keys(t),
    });
  }
}

main();
