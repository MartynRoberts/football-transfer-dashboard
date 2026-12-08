import { NextRequest, NextResponse } from "next/server";
import { search } from "@/features/search/api/search";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (query.length < 2) {
    return NextResponse.json({ players: [], clubs: [], leagues: [] });
  }

  return NextResponse.json(await search(query, 5));
}
