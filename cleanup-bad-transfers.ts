import { runFeed } from "./scripts/run-feed";
import { prisma } from "@/lib/prisma";

async function main() {
  const result = await prisma.transfer.deleteMany({
    where: {
      fromClubId: null,
      toClubId: null,
    },
  });

  console.log(`Deleted ${result.count} bad transfers`);
}

runFeed(main)
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
