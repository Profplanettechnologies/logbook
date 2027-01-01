import { useEffect, useEffectEvent, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useMutation, useQuery, useQueryClient,
} from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import { ApiError } from '../api/client';
import {
  addEntry, addPhoto, fixEntry, getEntries, type Entry,
} from '../api/logbook';
import { Loading } from '../components/Loading';
import { LoadError } from '../components/LoadError';
import { entrySchema, type EntryForm } from '../schemas/entry';

// the fields in screen order: the schema lists them that way
const FIELDS = Object.keys(entrySchema.shape) as (keyof EntryForm)[];
const BOX = 'mt-1 w-full rounded border p-2 aria-invalid:border-red-700';

export function EntryPage() {  // S1: a new entry; S3: fix one
  const { id = '', entryId } = useParams();
  const query = useQuery({
    queryKey: ['entries', id],
    queryFn: ({ signal }) => getEntries(id, signal),
    enabled: entryId !== undefined,  // a new entry needs no list
  });
  if (entryId === undefined) return <EntryFields placementId={id} />;
  if (query.isPending) return <Loading what="the entry" />;
  if (query.isError) {
    return (
      <LoadError error={query.error} onRetry={() => query.refetch()} />
    );
  }
  const entry = query.data.items.find((e) => e.id === Number(entryId));
  if (!entry) return <h2>No such entry.</h2>;
  return <EntryFields placementId={id} entry={entry} />;
}

type EntryFieldsProps = { placementId: string; entry?: Entry };

function EntryFields({ placementId, entry }: EntryFieldsProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [savedId, setSavedId] = useState(entry?.id);
  const {
    register, handleSubmit, setError, setFocus,
    formState: { errors, submitCount, isSubmitting },
  } = useForm<EntryForm>({
    resolver: zodResolver(entrySchema),
    shouldFocusError: false,  // the effect below does it
    defaultValues: entry && {
      week_starting: entry.week_starting, tasks: entry.tasks,
      skills: entry.skills, hours: entry.hours,
    },
  });

  const save = useMutation({
    mutationFn: async ({ photo, week_starting, ...body }: EntryForm) => {
      const entry = savedId === undefined
        ? await addEntry(placementId, { week_starting, ...body })
        : await fixEntry(savedId, body);  // EntryFix: no week
      setSavedId(entry.id);
      if (photo?.[0]) await addPhoto(entry.id, photo[0]);
    },
    onSettled: () => queryClient.invalidateQueries({
      queryKey: ['entries', placementId] }),
  });

  async function onValid(data: EntryForm) {
    try {
      await save.mutateAsync(data);
      navigate(`/placements/${placementId}`);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      const fields = error.details.filter((d) =>
        FIELDS.includes(d.field as keyof EntryForm));
      for (const { field, message } of fields) {  // beside the box
        setError(field as keyof EntryForm, { message });
      }
      if (fields.length === 0) {
        setError('root.server', { message: error.message });
      }
    }
  }

  // after each submit has drawn its messages
  const focusFirstError = useEffectEvent(() => {
    const first = FIELDS.find((field) => errors[field]);
    if (first) setFocus(first);
  });
  useEffect(() => {
    focusFirstError();
  }, [submitCount]);

  // the ARIA props that link a field to its message
  function described(field: keyof EntryForm) {
    const bad = errors[field] !== undefined;
    return {
      'aria-invalid': bad,
      'aria-describedby': bad ? `${field}-error` : undefined,
    };
  }

  function errorText(field: keyof EntryForm) {
    const message = errors[field]?.message;
    if (!message) return null;
    return (
      <p id={`${field}-error`} className="text-sm text-red-700">
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate
      className="max-w-lg space-y-3">
      <h2 className="text-lg font-bold">
        {entry ? 'Fix this entry' : "This week's entry"}
      </h2>
      {errors.root?.server && (
        <p role="alert" className="text-red-700">
          {errors.root.server.message}
        </p>
      )}
      <div>
        <label htmlFor="week_starting">Any day in the week</label>
        <input id="week_starting" type="date"
          readOnly={savedId !== undefined}
          {...register('week_starting')} {...described('week_starting')}
          className={BOX} />
        {errorText('week_starting')}
      </div>
      <div>
        <label htmlFor="tasks">Tasks</label>
        <textarea id="tasks" {...register('tasks')}
          {...described('tasks')} className={BOX} />
        {errorText('tasks')}
      </div>
      <div>
        <label htmlFor="skills">Skills</label>
        <input id="skills" {...register('skills')}
          {...described('skills')} className={BOX} />
        {errorText('skills')}
      </div>
      <div>
        <label htmlFor="hours">Hours</label>
        <input id="hours" type="number" inputMode="numeric"
          {...register('hours', { valueAsNumber: true })}
          {...described('hours')} className={BOX} />
        {errorText('hours')}
      </div>
      <div>
        <label htmlFor="photo">Photo (optional, no customers&apos; homes)</label>
        <input id="photo" type="file" accept="image/jpeg,image/png"
          {...register('photo')} {...described('photo')}
          className={BOX} />
        {errorText('photo')}
      </div>
      <button type="submit" disabled={isSubmitting}
        className="rounded bg-brand-700 px-4 py-2 text-white
          disabled:bg-brand-800">
        {isSubmitting ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
