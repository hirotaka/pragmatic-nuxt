import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4174';

export default defineConfig({
  testDir: './e2e/cloudflare',
  forbidOnly: !!process.env.CI,
  use: { ...devices['Desktop Chrome'], baseURL },
  webServer: {
    command:
      'vite preview --mode cloudflare --host 127.0.0.1 --port 4174 --strictPort',
    url: baseURL,
  },
});
