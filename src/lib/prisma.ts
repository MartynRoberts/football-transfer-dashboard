import { AsyncLocalStorage } from "node:async_hooks";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const client = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = client;
}

const imports = new AsyncLocalStorage<{ written: boolean }>();

// Only a script running inside an import batch collects writes.
export const prisma = client.$extends({
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const result = await query(args);
        const batch = imports.getStore();
        if (
          batch &&
          model !== "SyncLog" &&
          model !== "SyncState" &&
          /^(create|update|delete|upsert)/.test(operation) &&
          !(
            result &&
            typeof result === "object" &&
            "count" in result &&
            result.count === 0
          )
        ) {
          batch.written = true;
        }
        return result;
      },
    },
  },
});

export async function runImport<T>(
  work: () => Promise<T>,
  notify: () => Promise<void>,
) {
  const batch = { written: false };
  try {
    return await imports.run(batch, work);
  } finally {
    if (batch.written) await notify();
  }
}
