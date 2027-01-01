// "2026-11-02" as "2 Nov 2026"
export function showDate(iso: string) {
  return new Date(`${iso}T00:00`).toLocaleDateString('en-GB',
    { day: 'numeric', month: 'short', year: 'numeric' });
}
