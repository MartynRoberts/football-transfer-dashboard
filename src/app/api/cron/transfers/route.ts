import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { revalidateScheduledTransfers } from "@/lib/revalidate-transfer-pages";

// The cache key stays the same across days. Transfer imports expire the calendar.
const calendar = unstable_cache(
  async () => {
    const transfers = await prisma.transfer.findMany({
      where: { transferDate: { gt: new Date(Date.now() - 2 * 86400000) } },
      distinct: ["transferDate"],
      select: { transferDate: true },
    });
    return transfers.flatMap(({ transferDate }) =>
      transferDate ? [transferDate.getTime()] : [],
    );
  },
  ["transfer-calendar"],
  { tags: ["transfer-calendar"], revalidate: false },
);

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 });
  }

  // The provider supplies date-only transfers at midnight UTC.
  const midnight = new Date().setUTCHours(0, 0, 0, 0);
  const due = (await calendar()).some(
    (time) => time > midnight - 86400000 && time <= midnight,
  );
  if (due) revalidateScheduledTransfers();
  return Response.json({ due });
}
