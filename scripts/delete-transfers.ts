import { notifyTransferUpdate } from "./notify-transfer-update";
import { prisma } from "@/lib/prisma";

async function main() {
  const result = await prisma.transfer.deleteMany({});

  if (result.count) await notifyTransferUpdate();
  console.log(`Deleted ${result.count} transfers`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
