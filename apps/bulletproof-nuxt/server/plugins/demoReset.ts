import type { D1Database } from "@cloudflare/workers-types";
import { resetDemoData } from "../jobs/resetDemoData";

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("cloudflare:scheduled", async ({ controller, env }) => {
    if (controller.cron !== "17 20 * * *") return;

    controller.noRetry();
    // Nitro types event bindings as unknown; the App Worker declares DB for D1.
    const { DB } = env as { DB?: D1Database };
    await resetDemoData(DB);
  });
});
