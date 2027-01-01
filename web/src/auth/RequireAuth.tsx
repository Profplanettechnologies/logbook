import { Navigate, NavLink, Outlet, useLocation } from 'react-router';
import { useAuth, type User } from './authContext';

const NAV: Record<User['role'], [path: string, name: string][]> = {
  student: [['/placements', 'My logbook']],
  supervisor: [['/placements', 'My students']],
  lecturer: [['/summary', 'Summary'], ['/placements', 'Search'],
    ['/placements/new', 'New placement']],
};

export function RequireAuth() {
  const { auth, logOut } = useAuth();
  const location = useLocation();

  if (auth.status === 'checking') {
    return <p role="status">Checking your login...</p>;
  }
  if (auth.status === 'signedOut') {
    const from = location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return (
    <>
      <nav aria-label="Main"
        className="mb-4 flex flex-wrap items-center gap-4 text-sm
          print:hidden">
        {NAV[auth.user.role].map(([path, name]) => (
          <NavLink key={path} to={path}
            className="underline aria-[current=page]:font-bold">
            {name}
          </NavLink>
        ))}
        <span className="ml-auto">
          {auth.user.full_name}, {auth.user.role}
        </span>
        <button type="button" onClick={logOut}
          className="rounded border px-2">Log out</button>
      </nav>
      <Outlet />
    </>
  );
}
