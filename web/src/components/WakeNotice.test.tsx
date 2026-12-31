import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { WakeNotice } from './WakeNotice';

afterEach(() => {
  vi.useRealTimers();
});

test('explains a slow first load after 3 seconds', () => {
  vi.useFakeTimers();
  render(<WakeNotice busy={true} />);
  expect(screen.queryByText(/Waking up the server/)).not.toBeInTheDocument();

  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getByText(/Waking up the server/)).toBeInTheDocument();
});
