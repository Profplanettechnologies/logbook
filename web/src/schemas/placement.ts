import { z } from 'zod';

// PlacementIn's rules from schemas.py, checked before sending
export const placementSchema = z.object({
  student_id: z.number('Choose a student.'),
  supervisor_id: z.number('Choose a supervisor.'),
  workplace: z.string().trim().min(3, 'Name the workplace.'),
  starts_on: z.iso.date('Choose the first day.'),
  ends_on: z.iso.date('Choose the last day.'),
}).refine((p) => p.ends_on > p.starts_on, {
  path: ['ends_on'],  // the API's exact words
  message: 'A placement must end after it starts',
});

export type PlacementForm = z.infer<typeof placementSchema>;
