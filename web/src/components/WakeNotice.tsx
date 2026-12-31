import { useEffect, useState } from 'react';

type WakeNoticeProps = { busy: boolean };

// Explains a slow first load instead of showing a blank page
export function WakeNotice({ busy }: WakeNoticeProps) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => setSlow(true), 3000);
    return () => {
      clearTimeout(id);
      setSlow(false);
    };
  }, [busy]);

  return (
    <div role="status">
      {busy && slow && (
        <p className="rounded border p-3 text-gray-700 dark:text-gray-200">
          Waking up the server. On the free plan the first visit can
          take up to a minute.
        </p>
      )}
    </div>
  );
}
