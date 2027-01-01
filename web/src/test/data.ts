import type { Entry, Placement } from '../api/logbook';
import type { User } from '../auth/authContext';

// invented people, as in seed.py
export const STUDENT: User = { full_name: 'Dennis Kiprotich', role: 'student' };
export const SUPERVISOR: User = { full_name: 'Peter Kariuki', role: 'supervisor' };
export const LECTURER: User = { full_name: 'Mercy Gathoni', role: 'lecturer' };

export const PLACEMENT: Placement = {
  id: 1,
  student: { id: 4, full_name: 'Dennis Kiprotich' },
  supervisor: { id: 2, full_name: 'Peter Kariuki' },
  lecturer: { id: 1, full_name: 'Mercy Gathoni' },
  workplace: 'Motor rewinding workshop, Karatina',
  starts_on: '2026-09-07', ends_on: '2026-11-27',
};

export const ENTRY: Entry = {
  id: 2, placement_id: 1, week_starting: '2026-09-14',
  tasks: 'Rewound a pump motor', skills: 'Winding', hours: 38,
  status: 'submitted', photo: null, comment: null,
};

// GET /api/placements/1/entries, as the API answers it
export function logbook(...items: Entry[]) {
  return { placement: PLACEMENT, items };
}
