import { defineConfig, defineWorker } from 'cf/config';

export default defineConfig({
  worker: defineWorker({
    name: 'bulletproof-vue',
    compatibilityDate: '2026-12-17',
    assets: { notFoundHandling: 'single-page-application' },
    domains: ['bulletproof-vue.stackhacker.io'],
    workersDev: true,
  }),
});
