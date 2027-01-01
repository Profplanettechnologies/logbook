import { expect, test } from '@playwright/test';
import { card, logIn, reseed } from './helpers.ts';

test.beforeEach(reseed);

test('the second tab shows the approval after its 409',
  async ({ context }) => {
    const [first, second] = [await context.newPage(),
      await context.newPage()];
    for (const page of [first, second]) {  // each tab logs in
      await logIn(page, 'rewinds@example.com');
      await page.getByRole('link', { name: 'Dennis Kiprotich' }).click();
      await expect(card(page, '14 Sept 2026')
        .getByRole('button', { name: 'Approve' })).toBeVisible();
    }
    await card(first, '14 Sept 2026')
      .getByRole('button', { name: 'Approve' }).click();
    await expect(card(first, '14 Sept 2026')).toContainText('Approved');

    await card(second, '14 Sept 2026')
      .getByRole('button', { name: 'Approve' }).click();
    await expect(card(second, '14 Sept 2026'))
      .toContainText('Approved, 0 hours');
  });
