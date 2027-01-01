import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { ENTRY, logbook, STUDENT } from '../test/data';
import { mockFetch } from '../test/mockFetch';
import { renderApp } from '../test/render';

async function fillWeek(hours: string) {
  const user = userEvent.setup();
  renderApp('/placements/1/new', STUDENT);
  await user.type(
    await screen.findByLabelText('Any day in the week'), '2026-11-04');
  await user.type(screen.getByLabelText('Tasks'), 'Rewound a pump motor');
  await user.type(screen.getByLabelText('Skills'), 'Winding');
  await user.type(screen.getByLabelText('Hours'), hours);
  await user.click(screen.getByRole('button', { name: 'Save' }));
}

test('S1: 61 hours are refused before any request', async () => {
  const fetch = mockFetch({});
  await fillWeek('61');
  expect(await screen.findByText('Hours must be between 0 and 60'))
    .toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

test("S1: the API's 409 appears beside the week", async () => {
  mockFetch({
    'POST /api/placements/1/entries': [409, {
      error: 'This week already has an entry',
      details: [{ field: 'week_starting',
        message: 'This week already has an entry' }] }],
    'GET /api/placements/1/entries': [200, logbook(ENTRY)],
  });
  await fillWeek('38');
  const week = screen.getByLabelText('Any day in the week');
  await waitFor(() => expect(week).toHaveFocus());
  expect(week).toHaveAccessibleDescription(
    'This week already has an entry');
});
