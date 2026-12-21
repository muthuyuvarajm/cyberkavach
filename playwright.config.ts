import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    headless: true,
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: {
    command: 'npm run build:pages && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --outDir dist-pages',
    url: 'http://127.0.0.1:4173',
    timeout: 120000,
    reuseExistingServer: false,
  },
});
