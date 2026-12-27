import { expect, it, vi } from "vitest";
import { resetDemoData } from "~~/server/jobs/resetDemoData";

function setup() {
  const prepare = vi.fn((sql: string) => ({ sql }));
  const batch = vi.fn().mockResolvedValue(undefined);
  // The fake implements only the D1 operations used by the reset.
  const db = { prepare, batch } as unknown as NonNullable<Parameters<typeof resetDemoData>[0]>;
  return { db, prepare, batch };
}

it("issues only four deletes, child tables first, in a single D1 batch", async () => {
  const { db, prepare, batch } = setup();
  await resetDemoData(db);
  expect(prepare).toHaveBeenCalledTimes(4);
  expect(batch).toHaveBeenCalledExactlyOnceWith([
    { sql: "DELETE FROM main.\"Comment\"" },
    { sql: "DELETE FROM main.\"Discussion\"" },
    { sql: "DELETE FROM main.\"User\"" },
    { sql: "DELETE FROM main.\"Team\"" },
  ]);
});

it("rejects a missing D1 binding", async () => {
  await expect(resetDemoData(undefined)).rejects.toThrow("D1 binding is missing");
});

it("lets the D1 failure propagate without retrying the batch", async () => {
  const { db, batch } = setup();
  const error = new Error("D1 unavailable");
  batch.mockRejectedValue(error);
  await expect(resetDemoData(db)).rejects.toBe(error);
  expect(batch).toHaveBeenCalledOnce();
});
