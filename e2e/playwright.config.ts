import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL ?? process.env.E2E_BASE_URL ?? 'http://localhost:5173';
const apiURL = process.env.API_URL ?? process.env.E2E_API_URL ?? 'http://localhost:5000';

process.env.E2E_BASE_URL = baseURL;
process.env.E2E_API_URL = apiURL;

const localChannel =
  process.env.PW_CHANNEL ||
  (!process.env.CI && process.platform === 'win32' && !process.env.PW_USE_BUNDLED
    ? 'chrome'
    : undefined);

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop-1280x800',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        ...(localChannel ? { channel: localChannel } : {}),
      },
    },
    {
      name: 'mobile-375x812',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 375, height: 812 },
        ...(localChannel ? { channel: localChannel } : {}),
      },
    },
  ],
});
