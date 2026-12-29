/** @jest-environment node */
import { prisma, runImport } from "./prisma";

// Exercise the real query extension without opening a database connection.
jest.mock("@prisma/client", () => ({
  PrismaClient: class {
    $extends(options: { query: { $allModels: { $allOperations: unknown } } }) {
      return { execute: options.query.$allModels.$allOperations };
    }
  },
}));

function execute(model: string, operation: string, result: unknown) {
  const client = prisma as unknown as {
    execute: (args: object) => Promise<unknown>;
  };
  return client.execute({ model, operation, query: async () => result });
}

it("ignores reads, sync bookkeeping and empty writes", async () => {
  const notify = jest.fn();
  await runImport(async () => {
    await execute("Player", "findMany", []);
    await execute("SyncState", "upsert", {});
    await execute("SyncLog", "create", {});
    await execute("Transfer", "deleteMany", { count: 0 });
  }, notify);
  expect(notify).not.toHaveBeenCalled();
});

it("notifies once after a partial batch and preserves the failure", async () => {
  const notify = jest.fn();
  await expect(
    runImport(async () => {
      await execute("Injury", "upsert", {});
      await execute("PlayerStat", "createMany", { count: 3 });
      throw new Error("import failed");
    }, notify),
  ).rejects.toThrow("import failed");
  expect(notify).toHaveBeenCalledTimes(1);
});
