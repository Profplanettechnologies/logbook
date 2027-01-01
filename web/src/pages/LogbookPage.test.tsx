import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { ENTRY, logbook, SUPERVISOR } from '../test/data';
import { mockFetch } from '../test/mockFetch';
import { renderApp } from '../test/render';

test('S2: the card shows what the API saved', async () => {
  const user = userEvent.setup();
  const answers: Parameters<typeof mockFetch>[0] = {
    'GET /api/placements/1/entries': [200, logbook(ENTRY)],
    'POST /api/entries/2/approve': [200, ENTRY],
  };
  mockFetch(answers);
  renderApp('/placements/1', SUPERVISOR);
  const button = await screen.findByRole('button', { name: 'Approve' });
  answers['GET /api/placements/1/entries'] =
    [200, logbook({ ...ENTRY, status: 'approved' })];
  await user.click(button);
  expect(await screen.findByText('Approved, 38 hours')).toBeInTheDocument();
});

test('S2: a 409 reads the logbook again', async () => {
  const user = userEvent.setup();
  const answers: Parameters<typeof mockFetch>[0] = {
    'GET /api/placements/1/entries': [200, logbook(ENTRY)],
    'POST /api/entries/2/approve':
      [409, { error: 'This entry is approved, not submitted' }],
  };
  mockFetch(answers);
  renderApp('/placements/1', SUPERVISOR);
  const button = await screen.findByRole('button', { name: 'Approve' });
  answers['GET /api/placements/1/entries'] =  // the other tab did it
    [200, logbook({ ...ENTRY, status: 'approved' })];
  await user.click(button);
  expect(await screen.findByText('Approved, 38 hours')).toBeInTheDocument();
});
