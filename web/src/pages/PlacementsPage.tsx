import type { SubmitEvent } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { getPlacements } from '../api/logbook';
import { Loading } from '../components/Loading';
import { LoadError } from '../components/LoadError';

export function PlacementsPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const page = Number(params.get('page') ?? '1');
  const query = useQuery({
    queryKey: ['placements', q, page],
    queryFn: ({ signal }) => getPlacements(q, page, signal),
    placeholderData: keepPreviousData,  // old page until the new
  });

  function search(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const words = String(new FormData(e.currentTarget).get('q')).trim();
    setParams(words ? { q: words } : {});  // and back to page 1
  }

  function pageLink(n: number) {
    const next = new URLSearchParams(params);
    next.set('page', String(n));
    return `?${next}`;
  }

  const pages = query.data?.pages ?? 0;
  return (
    <>
      <h2 className="text-lg font-bold">Placements</h2>
      <form role="search" onSubmit={search} className="my-4 flex gap-2">
        <label htmlFor="q" className="self-center">Student or workplace</label>
        <input id="q" name="q" key={q} defaultValue={q} minLength={2}
          className="min-w-0 flex-1 rounded border p-2" />
        <button type="submit"
          className="rounded bg-brand-700 px-3 py-2 text-white">
          Search
        </button>
      </form>
      {query.isPending && <Loading what="placements" />}
      {query.isError && (
        <LoadError error={query.error} onRetry={() => query.refetch()} />
      )}
      {query.data?.total === 0 && (
        <p>{q ? `No placement matches "${q}".` : 'No placements yet.'}</p>
      )}
      <ul className="space-y-2">
        {query.data?.items.map((p) => (
          <li key={p.id} className="rounded-xl border p-3">
            <Link to={`/placements/${p.id}`}
              className="font-semibold underline">
              {p.student.full_name}
            </Link>
            <p>{p.workplace}</p>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex gap-4">
          {page > 1 && <Link to={pageLink(page - 1)}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link to={pageLink(page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
