import { Navigate, Route, Routes } from 'react-router';
import { useAuth } from './auth/authContext';
import { RequireAuth } from './auth/RequireAuth';
import { RequireRole } from './auth/RequireRole';
import { Layout } from './layout/Layout';
import { EntryPage } from './pages/EntryPage';
import { LogbookPage } from './pages/LogbookPage';
import { LoginPage } from './pages/LoginPage';
import { NewPlacementPage } from './pages/NewPlacementPage';
import { PlacementsPage } from './pages/PlacementsPage';
import { SummaryPage } from './pages/SummaryPage';

function Home() {  // "/" sends each role to its first screen
  const { auth } = useAuth();
  const lecturer = auth.status === 'signedIn'
    && auth.user.role === 'lecturer';
  return (
    <Navigate to={lecturer ? '/summary' : '/placements'} replace />
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route index element={<Home />} />
          <Route path="placements" element={<PlacementsPage />} />
          <Route path="placements/:id" element={<LogbookPage />} />
          <Route element={<RequireRole role="student" />}>
            <Route path="placements/:id/new" element={<EntryPage />} />
            <Route path="placements/:id/entries/:entryId"
              element={<EntryPage />} />
          </Route>
          <Route element={<RequireRole role="lecturer" />}>
            <Route path="summary" element={<SummaryPage />} />
            <Route path="placements/new" element={<NewPlacementPage />} />
          </Route>
        </Route>
        <Route path="*" element={<h2>No such page.</h2>} />
      </Route>
    </Routes>
  );
}
