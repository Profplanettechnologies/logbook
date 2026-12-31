import { Outlet } from 'react-router';
import { useAuth, type User } from './authContext';

// inside RequireAuth: the API still checks; this explains
export function RequireRole({ role }: { role: User['role'] }) {
  const { auth } = useAuth();
  if (auth.status !== 'signedIn' || auth.user.role !== role) {
    return (
      <h2 className="text-lg font-bold">This page is for a {role}.</h2>
    );
  }
  return <Outlet />;
}
