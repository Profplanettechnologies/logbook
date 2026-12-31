import { EnvBanner } from './components/EnvBanner';

export default function App() {
  return (
    <>
      <EnvBanner />
      <main className="mx-auto max-w-4xl p-4">
        <h1 className="text-2xl font-bold text-brand-700">Attachment Logbook</h1>
      </main>
    </>
  );
}
