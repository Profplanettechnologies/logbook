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

export type Entry = {
  id: number;
  placement_id: number;
  week_starting: string;
  tasks: string;
  skills: string;
  hours: number;
  status: 'submitted' | 'returned' | 'approved';
  photo: string | null;  // a name for /api/files/<name>
  comment: string | null;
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

export function getEntries(placementId: string, signal: AbortSignal) {
  return apiFetch<{ placement: Placement; items: Entry[] }>(
    `/api/placements/${placementId}/entries`, { signal });
}

// sends JSON, and reads the entry the API saved
function send(method: string, path: string, body: object) {
  return apiFetch<Entry>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export type EntryFix = { tasks: string; skills: string; hours: number };

export function addEntry(placementId: string,
  body: EntryFix & { week_starting: string }) {
  return send('POST', `/api/placements/${placementId}/entries`, body);
}

export function fixEntry(entryId: number, body: EntryFix) {
  return send('PATCH', `/api/entries/${entryId}`, body);
}

export function addPhoto(entryId: number, photo: File) {
  const body = new FormData();  // the browser sets the Content-Type
  body.append('photo', photo);
  return apiFetch<Entry>(`/api/entries/${entryId}/photo`,
    { method: 'POST', body });
}

export function review(entryId: number, action: 'approve' | 'return',
  comment: string) {
  return send('POST', `/api/entries/${entryId}/${action}`,
    action === 'return' ? { comment } : {});
}

export type FoundPerson = Person & { email: string };

export function findPeople(role: string, q: string, signal: AbortSignal) {
  const params = new URLSearchParams({ role, q, per_page: '10' });
  return apiFetch<Page<FoundPerson>>(`/api/users?${params}`, { signal });
}

export function addPlacement(body: object) {
  return apiFetch<Placement>('/api/placements', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
