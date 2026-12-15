import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4321', trace: 'off' },
  webServer: { command: 'npx astro preview --host 127.0.0.1 --port 4321', url: 'http://127.0.0.1:4321', reuseExistingServer: true, timeout: 120_000 },
  projects: [
    { name: 'dien-thoai', use: { ...devices['Pixel 7'] } },
    { name: 'may-tinh', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
});
