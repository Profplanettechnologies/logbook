import { apiFetch } from './client';

// the Out models of schemas.py, as types
export type Page<T> = {
  items: T[];
  page: number;
  per_page: number;
  total: number;
  pages: number;
};

export type Person = { id: number; full_name: string };

export type Placement = {
  id: number;
  student: Person;
  supervisor: Person;
  lecturer: Person;
  workplace: string;
  starts_on: string;   // "2026-09-07"
  ends_on: string;
};

export type SummaryRow = {
  placement_id: number;
  student: string;
  workplace: string;
  submitted: number;
  returned: number;
  approved: number;
};

export function getPlacements(q: string, page: number,
  signal: AbortSignal) {
  const params = new URLSearchParams({ page: String(page),
    per_page: '10' });
  if (q) params.set('q', q);
  return apiFetch<Page<Placement>>(`/api/placements?${params}`,
    { signal });
}

export function getSummary(signal: AbortSignal) {
  return apiFetch<{ items: SummaryRow[] }>('/api/placements/summary',
    { signal });
}
