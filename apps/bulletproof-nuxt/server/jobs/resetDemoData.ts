import type { D1Database } from "@cloudflare/workers-types";

export async function resetDemoData(db: D1Database | undefined): Promise<void> {
  if (!db) throw new Error("Demo reset failed: D1 binding is missing");

  await db.batch([
    db.prepare("DELETE FROM main.\"Comment\""),
    db.prepare("DELETE FROM main.\"Discussion\""),
    db.prepare("DELETE FROM main.\"User\""),
    db.prepare("DELETE FROM main.\"Team\""),
  ]);
}
