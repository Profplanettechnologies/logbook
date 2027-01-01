import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { review, type Entry } from '../api/logbook';

export function ReviewActions({ entry }: { entry: Entry }) {
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const mutation = useMutation({
    mutationFn: (action: 'approve' | 'return') =>
      review(entry.id, action, comment.trim()),
    // after a 409 too: the card was out of date, so read it again
    onSettled: () => queryClient.invalidateQueries({
      queryKey: ['entries', String(entry.placement_id)] }),
  });
  const box = `comment-${entry.id}`;
  return (
    <div className="mt-3 space-y-2 print:hidden">
      <button type="button" disabled={mutation.isPending}
        onClick={() => mutation.mutate('approve')}
        className="rounded bg-brand-700 px-3 py-2 text-white
          disabled:bg-brand-800">Approve</button>
      <div>
        <label htmlFor={box}>What should change?</label>
        <textarea id={box} value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="mt-1 w-full rounded border p-2" />
      </div>
      <button type="button" disabled={mutation.isPending
        || comment.trim().length < 3}
        onClick={() => mutation.mutate('return')}
        className="rounded border px-3 py-2">
        Return with comment
      </button>
      {mutation.isError && (
        <p role="alert" className="text-red-700">
          {mutation.error.message}</p>
      )}
    </div>
  );
}
