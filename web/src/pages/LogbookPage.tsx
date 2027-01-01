import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { apiUrl } from '../api/client';
import { getEntries, type Entry } from '../api/logbook';
import { useAuth } from '../auth/authContext';
import { Loading } from '../components/Loading';
import { LoadError } from '../components/LoadError';
import { ReviewActions } from '../components/ReviewActions';
import { showDate } from '../dates';

const STATUS: Record<Entry['status'], string> = {
  submitted: 'Waiting for approval',
  returned: 'Returned',
  approved: 'Approved',
};

export function LogbookPage() {
  const { id = '' } = useParams();
  const { auth } = useAuth();
  const role = auth.status === 'signedIn' ? auth.user.role : null;
  const query = useQuery({
    queryKey: ['entries', id],
    queryFn: ({ signal }) => getEntries(id, signal),
  });
  const approved = query.data?.items
    .filter((e) => e.status === 'approved')
    .reduce((sum, e) => sum + e.hours, 0);
  return (
    <>
      <h2 className="text-lg font-bold">Weekly entries</h2>
      {query.data && (
        <p>
          {query.data.placement.student.full_name},{' '}
          {query.data.placement.workplace}
        </p>
      )}
      {role === 'student' && (
        <Link to={`/placements/${id}/new`}
          className="my-3 mr-4 inline-block underline print:hidden">
          Write this week&apos;s entry
        </Link>
      )}
      <button type="button" onClick={() => window.print()}
        className="rounded border px-3 py-2 print:hidden">
        Print or save as PDF
      </button>
      {query.isPending && <Loading what="the logbook" />}
      {query.isError && (
        <LoadError error={query.error} onRetry={() => query.refetch()} />
      )}
      {query.data?.items.length === 0 && <p>No entries yet.</p>}
      <ul className="mt-3 space-y-4">
        {query.data?.items.map((entry) => (
          <li key={entry.id}
            className="break-inside-avoid rounded-xl border p-4">
            <h3 className="font-semibold">
              Week of {showDate(entry.week_starting)}
            </h3>
            <p className="font-medium">
              {STATUS[entry.status]}, {entry.hours} hours
            </p>
            <p>{entry.tasks}</p>
            <p>Skills: {entry.skills}</p>
            {entry.comment && <p>Supervisor: {entry.comment}</p>}
            {entry.photo && (
              <img src={apiUrl(`/api/files/${entry.photo}`)}
                alt={`Photo for the week of ${entry.week_starting}`}
                className="mt-2 max-h-60 rounded" />
            )}
            {role === 'student' && entry.status !== 'approved' && (
              <Link to={`/placements/${id}/entries/${entry.id}`}
                className="underline print:hidden">Fix this entry</Link>
            )}
            {role === 'supervisor' && entry.status === 'submitted' && (
              <ReviewActions entry={entry} />
            )}
          </li>
        ))}
      </ul>
      <div className="mt-8 hidden space-y-6 print:block">
        <p>Approved hours: {approved}</p>
        <p>Supervisor&apos;s signature and date: ______________</p>
      </div>
    </>
  );
}
