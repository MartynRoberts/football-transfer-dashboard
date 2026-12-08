import { fetchFromApi } from "@/lib/sync/api";

async function main() {
  const data = await fetchFromApi<{ transfers: Record<string, unknown>[] }>("/players/226049/transfers");
  if (!data) throw new Error("Could not fetch player transfers");

  console.dir(data.transfers[0], { depth: null });
}

main().catch(console.error);
