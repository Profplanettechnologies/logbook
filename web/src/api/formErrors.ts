import { ApiError } from './client';

export type Messages = Record<string, string>;
export type Failure = { fields: Messages; form: string };

const NEXT_STEP: Record<number, string> = {
  0: 'Reload to see what was saved before you send again.',
  403: 'Ask a staff member with that role.',
};

const sentence = (s: string) => (s.endsWith('.') ? s : `${s}.`);

// the API's error: a message per input, the rest for the whole form
export function failureFrom(error: unknown,
  names: string[]): Failure {
  if (!(error instanceof ApiError)) {
    return { fields: {}, form: 'Something went wrong.' };
  }
  const fields: Messages = {};
  const rest: string[] = [];
  for (const { field, message } of error.details) {
    if (names.includes(field)) fields[field] ??= message;
    else rest.push(`${field}: ${message}`);  // never dropped
  }
  if (error.details.length === 0) rest.push(error.message);
  if (NEXT_STEP[error.status]) rest.push(NEXT_STEP[error.status]);
  return { fields, form: rest.map(sentence).join(' ') };
}
