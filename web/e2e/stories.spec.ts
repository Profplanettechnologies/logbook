import { expect, test } from '@playwright/test';
import { card, logIn, reseed } from './helpers.ts';

test.beforeEach(reseed);

test('S2: Peter approves the waiting entry', async ({ page }) => {
  await logIn(page, 'rewinds@example.com');
  await page.getByRole('link', { name: 'Dennis Kiprotich' }).click();
  const week = card(page, '14 Sept 2026');
  await week.getByRole('button', { name: 'Approve' }).click();
  await expect(week).toContainText('Approved, 0 hours');
  await expect(week.getByRole('button')).toHaveCount(0);
});

test('S8: Mercy logs in and lands on her summary', async ({ page }) => {
  await logIn(page, 'lecturer@example.com');
  await expect(page).toHaveURL('/summary');
});

test('S4: the summary counts each student\'s weeks', async ({ page }) => {
  await logIn(page, 'lecturer@example.com');
  const row = page.getByRole('row', { name: /Dennis Kiprotich/ });
  await expect(row.getByRole('cell')).toHaveText(['1', '1', '1']);
});

test('S5: Mercy searches for a workplace', async ({ page }) => {
  await logIn(page, 'lecturer@example.com');
  await page.goto('/placements');
  await page.getByLabel('Student or workplace').fill('karatina');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL('/placements?q=karatina');
  await expect(page.getByRole('link', { name: 'Dennis Kiprotich' }))
    .toBeVisible();
});

test('S1: Dennis writes a week, with a photo', async ({ page }) => {
  await logIn(page, 'dennis@example.com');
  await page.getByRole('link', { name: 'Dennis Kiprotich' }).click();
  await page.getByRole('link', { name: /Write this week/ }).click();
  await page.getByLabel('Any day in the week').fill('2026-09-30');
  await page.getByLabel('Tasks').fill('Tested a rewound motor on load.');
  await page.getByLabel('Skills').fill('Load testing');
  await page.getByLabel('Hours').fill('38');
  await page.getByLabel(/Photo/).setInputFiles('e2e/motor.png');
  await page.getByRole('button', { name: 'Save' }).click();
  const week = card(page, '28 Sept 2026');
  await expect(week).toContainText('Waiting for approval, 38 hours');
  await expect(week.getByRole('img')).toBeVisible();
});

test('S3: Dennis fixes the returned entry', async ({ page }) => {
  await logIn(page, 'dennis@example.com');
  await page.getByRole('link', { name: 'Dennis Kiprotich' }).click();
  await card(page, '21 Sept 2026')
    .getByRole('link', { name: 'Fix this entry' }).click();
  await page.getByLabel('Tasks').fill('Rewound a 5.5 kW motor, 11 A.');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(card(page, '21 Sept 2026'))
    .toContainText('Waiting for approval, 45 hours');
});

test('S6: the printed logbook has no buttons', async ({ page }) => {
  await logIn(page, 'dennis@example.com');
  await page.getByRole('link', { name: 'Dennis Kiprotich' }).click();
  await expect(card(page, '7 Sept 2026')).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('button', { name: /Print/ })).toBeHidden();
  await expect(page.getByText('Approved hours: 40')).toBeVisible();
});

test('S7: Mercy creates a placement', async ({ page }) => {
  await logIn(page, 'lecturer@example.com');
  await page.goto('/placements/new');
  await page.getByLabel('Search students').fill('faith');
  await page.getByLabel('Student', { exact: true })
    .selectOption({ label: 'Faith Njeri Mwangangi, faith@example.com' });
  await page.getByLabel('Search supervisors').fill('esther');
  await page.getByLabel('Supervisor', { exact: true })
    .selectOption({ label: 'Esther Wambui, wiring@example.com' });
  await page.getByLabel('Workplace').fill('House wiring, Nyeri');
  await page.getByLabel('First day').fill('2026-09-07');
  await page.getByLabel('Last day').fill('2026-11-27');
  await page.getByRole('button', { name: 'Save placement' }).click();
  await expect(page.getByText('Faith Njeri Mwangangi, House wiring'))
    .toBeVisible();
  await expect(page.getByText('No entries yet.')).toBeVisible();
});
