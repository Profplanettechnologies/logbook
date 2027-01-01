import { execFileSync } from 'node:child_process';
import { expect, type Page } from '@playwright/test';
import { API_ENV } from '../playwright.config.ts';

// the demo rows of seed.py again, so no test sees another's changes
export function reseed() {
  if (process.env.E2E_BASE_URL) return;  // never a deployed database
  execFileSync('python', ['seed.py'], {
    cwd: '../api', env: { ...process.env, ...API_ENV } });
}

export async function logIn(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('logbook-demo-2026');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('button', { name: 'Log out' }))
    .toBeVisible();
}

// one entry in the logbook, found by the week in its heading
export function card(page: Page, week: string) {
  return page.getByRole('listitem').filter({
    has: page.getByRole('heading', { name: `Week of ${week}` }) });
}
