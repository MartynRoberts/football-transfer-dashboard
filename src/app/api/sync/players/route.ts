import { syncPlayers } from "@/lib/sync/players";
import { revalidateFeedPages } from "@/lib/revalidate-transfer-pages";

export async function GET() {
  let saved = false;
  try {
    const result = await syncPlayers(() => {
      saved = true;
    });
    return Response.json(result);
  } finally {
    if (saved) revalidateFeedPages();
  }
}
