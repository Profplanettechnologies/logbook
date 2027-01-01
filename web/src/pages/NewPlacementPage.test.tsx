import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { LECTURER } from '../test/data';
import { mockFetch } from '../test/mockFetch';
import { renderApp } from '../test/render';

// the API's answer to a search that finds one person
function found(id: number, full_name: string): [number, unknown] {
  return [200, { page: 1, per_page: 10, total: 1, pages: 1,
    items: [{ id, full_name, email: `p${id}@example.com` }] }];
}

test('S7: a new search clears the chosen student', async () => {
  const user = userEvent.setup();
  const fetch = mockFetch({
    'GET /api/users?role=student&q=fa&per_page=10': found(5, 'Faith'),
    'GET /api/users?role=student&q=den&per_page=10': found(4, 'Dennis'),
  });
  renderApp('/placements/new', LECTURER);
  const search = await screen.findByLabelText('Search students');
  await user.type(search, 'fa');
  await user.selectOptions(screen.getByLabelText('Student'),
    await screen.findByRole('option', { name: 'Faith, p5@example.com' }));
  await user.clear(search);
  await user.type(search, 'den');  // Faith is not in this list
  await screen.findByRole('option', { name: 'Dennis, p4@example.com' });
  await user.click(screen.getByRole('button', { name: 'Save placement' }));
  expect(await screen.findByText('Choose a student.')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(2);  // the two searches, no POST
});
