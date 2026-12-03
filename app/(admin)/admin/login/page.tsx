'use client';
import { useActionState } from 'react';
import { login } from '../actions';
export default function Login() {
  const [st, act, pending] = useActionState(login, {} as { error?: string });
  return (
    <form action={act} className="mx-auto mt-16 grid max-w-sm gap-4 rounded border border-line bg-white p-6">
      <h1 className="text-3xl">כניסה לניהול</h1>
      <label htmlFor="password" className="text-sm font-bold">סיסמה</label>
      <input id="password" name="password" type="password" autoComplete="current-password" className="field" autoFocus required />
      {st.error && <p role="alert" className="text-sm font-bold text-race">{st.error}</p>}
      <button className="btn btn-red" disabled={pending}>כניסה</button>
    </form>
  );
}
