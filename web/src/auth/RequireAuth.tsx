import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './authContext';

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
      <p className="my-2 text-sm">
        {auth.user.full_name}, {auth.user.role}{' '}
        <button type="button" onClick={logOut}
          className="rounded border px-2">Log out</button>
      </p>
      <Outlet />
    </>
  );
}
