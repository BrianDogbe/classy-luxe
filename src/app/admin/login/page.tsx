'use client';

import { useActionState, useState } from 'react';
import { signIn } from './actions';

const field = 'mt-2 block h-12 w-full rounded-lg border border-line bg-surface px-3.5 text-base normal-case tracking-normal text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-gold-deep';

/** Admin sign-in — light, to match the admin dashboard it leads into. */
export default function AdminLogin() {
  const [state, action, pending] = useActionState(signIn, undefined);
  const [show, setShow] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ivory-2 px-5 text-ink">
      {/* soft gold glow behind the card */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-serif text-3xl uppercase tracking-[.24em] text-ink">Classy <em className="logo-luxe normal-case tracking-normal text-gold-deep">Luxe</em></p>
          <p className="mt-2 text-[.66rem] uppercase tracking-[.3em] text-muted">Admin</p>
        </div>

        <form action={action} className="space-y-5 rounded-2xl border border-line bg-surface p-7 shadow-[0_24px_60px_rgba(15,13,11,.08)]">
          <div>
            <h1 className="font-serif text-2xl font-light">Welcome back</h1>
            <p className="mt-1 text-sm text-muted">Sign in to manage the shop.</p>
          </div>
          <label className="block text-[.64rem] uppercase tracking-[.18em] text-muted">Email
            <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" className={field} />
          </label>
          <div>
            <label htmlFor="password" className="block text-[.64rem] uppercase tracking-[.18em] text-muted">Password</label>
            <div className="relative">
              <input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required minLength={8} className={`${field} ${hasPassword ? 'pr-12' : ''}`}
                onChange={(e) => { const typed = e.target.value.length > 0; setHasPassword(typed); if (!typed) setShow(false); }} />
              {hasPassword && <button type="button" onClick={() => setShow((v) => !v)}
                aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} title={show ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 mt-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-ivory hover:text-ink">
                {show ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18" /><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.3 2.4-2.6 3.7M6.6 6.6C4.4 8 2.8 10.1 2 12c1 2.5 5 7 10 7 1.7 0 3.3-.5 4.6-1.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
                )}
              </button>}
            </div>
          </div>
          {state?.error && <p role="alert" className="rounded-lg bg-danger/5 px-3 py-2 text-sm text-danger">{state.error}</p>}
          <button disabled={pending} className="h-12 w-full rounded-full bg-gold text-xs uppercase tracking-[.2em] text-ink transition-colors hover:bg-gold-light disabled:opacity-60">
            {pending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

      </div>
    </main>
  );
}
