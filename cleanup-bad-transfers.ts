import { notifyTransferUpdate } from "./scripts/notify-transfer-update";
import { prisma } from "@/lib/prisma";

async function main() {
  const result = await prisma.transfer.deleteMany({
    where: {
      fromClubId: null,
      toClubId: null,
    },
  });

  if (result.count) await notifyTransferUpdate();
  console.log(`Deleted ${result.count} bad transfers`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
