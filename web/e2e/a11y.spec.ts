import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { logIn, reseed } from './helpers.ts';

test.beforeEach(reseed);

// every rule broken on this screen, as "rule: what it means"
async function axeProblems(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.map((v) =>
    `${v.id}: ${v.help} (${v.nodes.length})`);
}

// each role's first screen, then the links its user taps
const SCREENS = {
  'dennis@example.com': ['/placements', 'Dennis Kiprotich',
    'Write this week\'s entry'],
  'rewinds@example.com': ['/placements', 'Dennis Kiprotich'],
  'lecturer@example.com': ['/summary', 'Search', 'New placement'],
};

// the page's own heading is there, and nothing is loading any more
async function drawn(page: Page) {
  await expect(page.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(page.getByText(/^Loading/)).toHaveCount(0);
}

for (const [email, [path, ...links]] of Object.entries(SCREENS)) {
  test(`${email}: every screen`, async ({ page }) => {
    await logIn(page, email);
    await expect(page).toHaveURL(path);
    await drawn(page);
    expect(await axeProblems(page)).toEqual([]);
    for (const name of links) {
      await page.getByRole('link', { name, exact: true }).click();
      await expect(page.getByRole('heading', { level: 2 })).toBeFocused();
      await drawn(page);
      expect(await axeProblems(page)).toEqual([]);
    }
  });
}

test('the login screen with its error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('dennis@example.com');
  await page.getByLabel('Password').fill('not-my-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  expect(await axeProblems(page)).toEqual([]);
});

test('the entry form after an empty Save', async ({ page }) => {
  await logIn(page, 'dennis@example.com');
  await page.getByRole('link', { name: 'Dennis Kiprotich' }).click();
  await page.getByRole('link', { name: /Write this week/ }).click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Describe your tasks.')).toBeVisible();
  expect(await axeProblems(page)).toEqual([]);
});
