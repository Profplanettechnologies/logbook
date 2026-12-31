import { Link, Route, Routes } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { EnvBanner } from './components/EnvBanner';
import { LoginPage } from './pages/LoginPage';

export default function App() {
  return (
    <>
      <EnvBanner />
      <main className="mx-auto max-w-4xl p-4">
        <Link to="/" className="text-2xl font-bold text-brand-700">
          Attachment Logbook
        </Link>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/" element={<p>Day 3 builds the screens.</p>} />
          </Route>
          <Route path="*" element={<p>No such page.</p>} />
        </Routes>
      </main>
    </>
  );
}
