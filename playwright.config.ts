import { defineConfig } from '@playwright/test';

// Browser tests of the production build: `npm run build` first, then `npm run test:browser`.
const PORT = 3127;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  timeout: 20_000,
  expect: { timeout: 5_000 },
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 320, height: 700 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
