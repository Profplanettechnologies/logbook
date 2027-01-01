import { defineConfig, devices } from '@playwright/test';

// set: test a deployed site (the preview) instead of starting servers
const BASE_URL = process.env.E2E_BASE_URL;
const DB = process.env.E2E_DATABASE_URL ?? '';
if (!BASE_URL && !DB.endsWith('_e2e')) {  // seed.py deletes every row
  throw new Error('E2E_DATABASE_URL must name a ..._e2e database');
}

// real settings beat api/.env, so the tests never touch logbook_dev
export const API_ENV = { DATABASE_URL: DB, APP_ENV: 'development',
  CORS_ORIGINS: 'http://localhost:5174' };

export default defineConfig({
  testDir: 'e2e',
  workers: 1,  // one database: one test at a time
  forbidOnly: Boolean(process.env.CI),  // a stray test.only fails CI
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]]
    : 'list',
  use: {
    baseURL: BASE_URL ?? 'http://localhost:5174',
    trace: 'retain-on-failure',  // a step-by-step record to open
  },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: BASE_URL ? undefined : [
    { // migrate, then serve: Render's start command in small
      command: 'flask --app app db upgrade && '
        + 'flask --app app run --port 5001',
      cwd: '../api', env: API_ENV,
      url: 'http://127.0.0.1:5001/api/ping',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run dev -- --port 5174 --strictPort',
      env: { VITE_API_URL: 'http://127.0.0.1:5001' },
      url: 'http://localhost:5174',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
