import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const CONTAINER_CHROMIUM = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
const resolvedExecutablePath =
  process.env.CHROMIUM_PATH || (fs.existsSync(CONTAINER_CHROMIUM) ? CONTAINER_CHROMIUM : undefined);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    headless: true,
    launchOptions: resolvedExecutablePath ? { executablePath: resolvedExecutablePath } : {},
  },
  webServer: {
    command: 'npm run build:pages && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --outDir dist-pages',
    url: 'http://127.0.0.1:4173',
    timeout: 120000,
    reuseExistingServer: false,
  },
});
