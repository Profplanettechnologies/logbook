import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { findPeople } from '../api/logbook';
import { useDebounce } from '../hooks/useDebounce';

type Props = { role: 'student' | 'supervisor'; label: string;
  field: UseFormRegisterReturn; error?: string;
  onSearch: () => void };  // a new search clears the choice

export function PersonPicker({ role, label, field, error, onSearch }: Props) {
  const [text, setText] = useState('');
  const q = useDebounce(text.trim(), 300);
  const query = useQuery({
    queryKey: ['users', role, q],
    queryFn: ({ signal }) => findPeople(role, q, signal),
    enabled: q.length >= 2,  // the API's rule
  });
  const people = query.data?.items ?? [];
  return (
    <div className="space-y-1">
      <label htmlFor={`${role}-search`}>Search {role}s</label>
      <input id={`${role}-search`} type="search" value={text}
        onChange={(e) => {
          setText(e.target.value);
          onSearch();  // the old choice may not be in the new list
        }}
        className="w-full rounded border p-2" />
      <label htmlFor={field.name}>{label}</label>
      <select id={field.name} {...field} defaultValue=""
        aria-invalid={error !== undefined}
        aria-describedby={error ? `${field.name}-error` : undefined}
        className="w-full rounded border p-2 aria-invalid:border-red-700">
        <option value="">
          {people.length > 0 ? 'Choose one' : 'Search for a name first'}
        </option>
        {people.map((p) => (
          <option key={p.id} value={p.id}>{p.full_name}, {p.email}</option>
        ))}
      </select>
      {query.isError && <p role="alert">{query.error.message}</p>}
      {error && (
        <p id={`${field.name}-error`} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
