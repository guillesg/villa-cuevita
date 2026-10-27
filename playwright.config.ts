import { defineConfig, devices } from '@playwright/test';
import { randomBytes } from 'node:crypto';
process.env.E2E_ADMIN_PASSWORD ||= randomBytes(24).toString('hex');
const baseURL = 'http://localhost:3100';
export default defineConfig({
  testDir: './tests/browser', timeout: 45000, workers: 1,
  use: { baseURL, channel: 'chrome', headless: true, screenshot: 'only-on-failure' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }, { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } }],
  webServer: { command: 'npm run start -- --port 3100', url: baseURL, reuseExistingServer: false, timeout: 90000, env: { SITE_URL: 'http://localhost:3000', NEXT_PUBLIC_SITE_URL: baseURL, ADMIN_PASSWORD: process.env.E2E_ADMIN_PASSWORD, SESSION_SECRET: randomBytes(32).toString('hex'), DATABASE_URL: '', BOOKING_ENABLED: 'false' } },
});
