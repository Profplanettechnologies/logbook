import { useState, type ChangeEvent } from 'react';
import { flushSync } from 'react-dom';
import { failureFrom, type Failure, type Messages } from '../api/formErrors';

export function useForm<V extends Record<string, string>>(
  initial: V | (() => V)) {
  const [values, setValues] = useState<V>(initial);  // one object
  const [failure, setFailure] =
    useState<Failure>({ fields: {}, form: '' });
  const [sending, setSending] = useState(false);

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  // what <Field> needs for one input
  function field(name: keyof V & string) {
    return { name, value: values[name], onChange,
      error: failure.fields[name] };
  }

  async function submit(form: HTMLFormElement, errors: Messages,
    send: () => Promise<void>) {
    let result: Failure = { fields: errors, form: '' };
    if (Object.keys(errors).length === 0) {  // the client is happy
      setSending(true);
      try {
        await send();
      } catch (error) {  // the server has the last word
        result = failureFrom(error, Object.keys(values));
      } finally {
        setSending(false);
      }
    }
    flushSync(() => setFailure(result));  // draw the errors now
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  return { values, setValues, field, failure, sending, submit };
}
