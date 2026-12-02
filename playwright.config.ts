import { defineConfig } from '@playwright/test';

const dataDir = '/tmp/porto-playwright-e2e';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:4183',
    locale: 'id-ID',
    channel: 'chrome',
  },
  webServer: {
    command: `rm -rf ${dataDir} && mkdir -p ${dataDir} && npx tsx src/index.ts`,
    url: 'http://127.0.0.1:4183',
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      HOST: '127.0.0.1',
      PORT: '4183',
      DATA_DIR: dataDir,
    },
  },
});
