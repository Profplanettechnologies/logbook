import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { getSummary } from '../api/logbook';
import { Loading } from '../components/Loading';
import { LoadError } from '../components/LoadError';

export function SummaryPage() {
  const query = useQuery({
    queryKey: ['summary'],
    queryFn: ({ signal }) => getSummary(signal),
  });
  return (
    <>
      <h2 className="text-lg font-bold">Your students</h2>
      {query.isPending && <Loading what="the summary" />}
      {query.isError && (
        <LoadError error={query.error} onRetry={() => query.refetch()} />
      )}
      {query.data?.items.length === 0 && <p>No placements yet.</p>}
      {query.data && query.data.items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="mt-4 w-full text-left">
            <thead>
              <tr>
                <th scope="col" className="p-2">Student</th>
                <th scope="col" className="p-2">Waiting</th>
                <th scope="col" className="p-2">Returned</th>
                <th scope="col" className="p-2">Approved</th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((row) => (
                <tr key={row.placement_id} className="border-t">
                  <th scope="row" className="p-2">
                    <Link to={`/placements/${row.placement_id}`}
                      className="underline">{row.student}</Link>
                  </th>
                  <td className="p-2">{row.submitted}</td>
                  <td className="p-2">{row.returned}</td>
                  <td className="p-2">{row.approved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
