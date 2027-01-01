import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { axeProblems } from './test/axe';
import { ENTRY, logbook, STUDENT } from './test/data';
import { mockFetch } from './test/mockFetch';
import { renderApp } from './test/render';

test('the entry form and its messages have no axe problems', async () => {
  const { container } = renderApp('/placements/1/new', STUDENT);
  await userEvent.click(
    await screen.findByRole('button', { name: 'Save' }));
  await screen.findByText('Describe your tasks.');
  expect(await axeProblems(container)).toEqual([]);
});

test('a new page moves focus to its heading', async () => {
  mockFetch({ 'GET /api/placements/1/entries': [200, logbook(ENTRY)] });
  const { container } = renderApp('/placements/1', STUDENT);
  await screen.findByText('Waiting for approval, 38 hours');
  expect(await axeProblems(container)).toEqual([]);
  await userEvent.click(
    screen.getByRole('link', { name: "Write this week's entry" }));
  expect(await screen.findByRole('heading', { name: "This week's entry" }))
    .toHaveFocus();
});
