import { getLeagues } from "@/features/leagues/api/get-leagues";

export async function GET() {
  const leagues = await getLeagues();

  return Response.json(leagues);
}
