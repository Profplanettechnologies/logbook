import { expect, test } from '@playwright/test';
import { logIn } from './helpers.ts';

test.skip(!process.env.E2E_BASE_URL, 'only for a deployed site');

// reads only: safe against a deployed preview
test('the lecturer logs in and sees her students', async ({ page }) => {
  await logIn(page, 'lecturer@example.com');
  await expect(page.getByRole('heading', { name: 'Your students' }))
    .toBeVisible();
  await expect(page.getByRole('row')).not.toHaveCount(1);
});
