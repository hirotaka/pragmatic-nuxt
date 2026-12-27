import { afterEach, beforeEach, expect, test, vi } from "vitest";

interface ScheduledEvent {
  controller: { cron: string; noRetry: () => void };
  env: unknown;
}

const { hook, resetDemoData } = vi.hoisted(() => ({
  hook: vi.fn<(name: string, handler: (event: ScheduledEvent) => Promise<void>) => void>(),
  resetDemoData: vi.fn(),
}));

vi.mock("~~/server/jobs/resetDemoData", () => ({ resetDemoData }));

beforeEach(() => {
  hook.mockReset();
  resetDemoData.mockReset();
  vi.stubGlobal("defineNitroPlugin", <T>(plugin: T) => plugin);
});

afterEach(() => vi.unstubAllGlobals());

async function registerScheduledHook() {
  const { default: registerPlugin } = await import("~~/server/plugins/demoReset");
  // The plugin only registers a hook; the unit test does not start a Nitro app.
  registerPlugin({ hooks: { hook } } as unknown as Parameters<typeof registerPlugin>[0]);
  const scheduled = hook.mock.calls.find(([name]) => name === "cloudflare:scheduled")?.[1];
  if (!scheduled) throw new Error("Cloudflare scheduled hook was not registered");
  return scheduled;
}

const dailyCron = "17 20 * * *";

test("ignores other Cron events without touching their retry policy or the database", async () => {
  const scheduled = await registerScheduledHook();
  const noRetry = vi.fn();

  await scheduled({ controller: { cron: "* * * * *", noRetry }, env: { DB: {} } });

  expect(noRetry).not.toHaveBeenCalled();
  expect(resetDemoData).not.toHaveBeenCalled();
});

test("sets noRetry before running the reset once on the scheduled event's database", async () => {
  const scheduled = await registerScheduledHook();
  const noRetry = vi.fn();
  const db = {};
  resetDemoData.mockImplementation(async () => {
    expect(noRetry).toHaveBeenCalledOnce();
  });

  await scheduled({ controller: { cron: dailyCron, noRetry }, env: { DB: db } });

  expect(resetDemoData).toHaveBeenCalledExactlyOnceWith(db);
});

test("reports a reset failure without retrying the operation", async () => {
  const scheduled = await registerScheduledHook();
  const noRetry = vi.fn();
  const error = new Error("D1 batch failed");
  resetDemoData.mockRejectedValue(error);

  await expect(scheduled({ controller: { cron: dailyCron, noRetry }, env: { DB: {} } }))
    .rejects.toBe(error);

  expect(noRetry).toHaveBeenCalledOnce();
  expect(resetDemoData).toHaveBeenCalledOnce();
});
