import { expect, test } from 'vitest';
import { entrySchema } from './entry';
import edges from '../../../contract/entry-edges.json';

for (const { change, ok } of edges.cases) {
  test(`Zod says ${ok} for ${JSON.stringify(change)}`, () => {
    const entry = { ...edges.valid, ...change };
    expect(entrySchema.safeParse(entry).success).toBe(ok);
  });
}
