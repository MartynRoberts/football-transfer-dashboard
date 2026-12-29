import { runFeed } from "./run-feed";
import { prisma } from "@/lib/prisma";

async function main() {
  const result = await prisma.transfer.deleteMany({});

  console.log(`Deleted ${result.count} transfers`);
}

runFeed(main)
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
