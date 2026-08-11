import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.WAYNI_SIGNUP_URL ?? 'https://app.waynimovil.ar/prestamos#/signup';
const mockBaseURL = process.env.MOCK_API_URL ?? 'http://127.0.0.1:4010';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 60_000,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
  },
  projects: [
    {
      name: 'api',
      testMatch: /tests\/api\/.*\.spec\.ts/,
      use: {
        baseURL: mockBaseURL,
      },
    },
    {
      name: 'chromium',
      testMatch: /tests\/e2e\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        locale: 'es-AR',
        timezoneId: 'America/Argentina/Buenos_Aires',
        screenshot: 'on',
      },
    },
  ],
});
