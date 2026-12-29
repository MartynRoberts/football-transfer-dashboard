import { revalidateFeedPages } from "@/lib/revalidate-transfer-pages";

export async function POST(request: Request) {
  const secret = process.env.FEED_REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 });
  }

  revalidateFeedPages(new URL(request.url).searchParams.get("scope"));
  return new Response(null, { status: 204 });
}
