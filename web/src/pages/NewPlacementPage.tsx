import { useEffect, useEffectEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { addPlacement } from '../api/logbook';
import { PersonPicker } from '../components/PersonPicker';
import { placementSchema, type PlacementForm } from '../schemas/placement';

// the fields in screen order
const FIELDS = ['student_id', 'supervisor_id', 'workplace', 'starts_on',
  'ends_on'] as const;
const BOX = 'mt-1 w-full rounded border p-2 aria-invalid:border-red-700';

export function NewPlacementPage() {  // S7
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    register, handleSubmit, setError, setFocus, setValue,
    formState: { errors, submitCount, isSubmitting },
  } = useForm<PlacementForm>({
    resolver: zodResolver(placementSchema),
    shouldFocusError: false,  // the effect below does it
  });
  const save = useMutation({
    mutationFn: addPlacement,
    onSuccess: () => queryClient.invalidateQueries(),  // every list
  });

  async function onValid(data: PlacementForm) {
    try {
      const placement = await save.mutateAsync(data);
      navigate(`/placements/${placement.id}`);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      const known = error.details.filter((d) =>
        FIELDS.includes(d.field as keyof PlacementForm));
      for (const { field, message } of known) {  // beside the box
        setError(field as keyof PlacementForm, { message });
      }
      if (known.length === 0) {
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

  // one labelled input with its message
  function box(name: 'workplace' | 'starts_on' | 'ends_on',
    label: string, type: string) {
    const message = errors[name]?.message;
    return (
      <div>
        <label htmlFor={name}>{label}</label>
        <input id={name} type={type} {...register(name)}
          aria-invalid={message !== undefined}
          aria-describedby={message ? `${name}-error` : undefined}
          className={BOX} />
        {message && (
          <p id={`${name}-error`} className="text-sm text-red-700">
            {message}
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate
      className="max-w-lg space-y-3">
      <h2 className="text-lg font-bold">New placement</h2>
      {errors.root?.server && (
        <p role="alert" className="text-red-700">
          {errors.root.server.message}
        </p>
      )}
      <PersonPicker role="student" label="Student"
        field={register('student_id', { valueAsNumber: true })}
        error={errors.student_id?.message}
        onSearch={() => setValue('student_id', Number.NaN)} />
      <PersonPicker role="supervisor" label="Supervisor"
        field={register('supervisor_id', { valueAsNumber: true })}
        error={errors.supervisor_id?.message}
        onSearch={() => setValue('supervisor_id', Number.NaN)} />
      {box('workplace', 'Workplace', 'text')}
      {box('starts_on', 'First day', 'date')}
      {box('ends_on', 'Last day', 'date')}
      <button type="submit" disabled={isSubmitting}
        className="rounded bg-brand-700 px-4 py-2 text-white
          disabled:bg-brand-800">
        {isSubmitting ? 'Saving...' : 'Save placement'}
      </button>
    </form>
  );
}
