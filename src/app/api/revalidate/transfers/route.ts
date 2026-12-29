import { revalidateTransferPages } from "@/lib/revalidate-transfer-pages";

export async function POST(request: Request) {
  const secret = process.env.TRANSFER_REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 });
  }

  revalidateTransferPages();
  return new Response(null, { status: 204 });
}
