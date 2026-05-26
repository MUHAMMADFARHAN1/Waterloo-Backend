import { defineConfig } from '@playwright/test';

const port = process.env.PORT ?? '3000';
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './test/playwright',
  timeout: 30000,
  use: { baseURL },
  webServer: {
    command: 'npm run start:dev',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
