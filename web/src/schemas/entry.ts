import { z } from 'zod';

const HOURS = 'Hours must be between 0 and 60';  // S1's words
const KINDS = ['image/jpeg', 'image/png'];
const TWO_MB = 2 * 1024 * 1024;

// EntryIn's rules from schemas.py, checked before sending
export const entrySchema = z.object({
  week_starting: z.iso.date('Choose a day in the week.'),
  tasks: z.string().trim().min(3, 'Describe your tasks.'),
  skills: z.string().trim().min(1, 'Name at least one skill.'),
  hours: z.number(HOURS).int('Whole hours only.')
    .min(0, HOURS).max(60, HOURS),
  photo: z.custom<FileList>().optional()  // not sent as JSON
    .refine((files) => !files?.[0] || KINDS.includes(files[0].type),
      'Choose a JPEG or PNG photo.')
    .refine((files) => !files?.[0] || files[0].size <= TWO_MB,
      'Photos may be up to 2 MB.'),
});

export type EntryForm = z.infer<typeof entrySchema>;
