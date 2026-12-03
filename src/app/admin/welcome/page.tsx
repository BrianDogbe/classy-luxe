'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/browser';

const field = 'mt-2 block h-12 w-full rounded-lg border border-line bg-surface px-3.5 pr-12 text-base normal-case tracking-normal text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-gold-deep';

type Stage = 'checking' | 'ready' | 'invalid' | 'saving' | 'done';

/**
 * Where invitation and password-reset emails land. Supabase puts a one-time
 * session in the link; we sign the person in with it, then they choose a password.
 */
export default function AdminWelcome() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>('checking');
  const [problem, setProblem] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    (async () => {
      const hash = new URLSearchParams(window.location.hash.slice(1));
      // Remove the one-time tokens from the address bar straight away
      if (window.location.hash) window.history.replaceState(null, '', window.location.pathname);

      if (hash.get('error')) {
        setProblem(hash.get('error_code') === 'otp_expired'
          ? 'This link has expired or was already used.'
          : 'This link is not valid.');
        setStage('invalid');
        return;
      }
      const access_token = hash.get('access_token');
      const refresh_token = hash.get('refresh_token');
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        if (error) { setProblem('This link is not valid.'); setStage('invalid'); return; }
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setProblem('Open this page from the link in your invitation email.'); setStage('invalid'); return; }
      setStage('ready');
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setProblem(null);
    if (password.length < 8) return setProblem('Use at least 8 characters.');
    if (password !== confirm) return setProblem('The two passwords don’t match.');
    setStage('saving');
    const { error } = await createBrowserSupabase().auth.updateUser({ password });
    if (error) {
      setProblem(error.message.includes('different from the old') ? 'Choose a password you haven’t used before.' : 'Could not save your password. Please try again.');
      setStage('ready');
      return;
    }
    setStage('done');
    router.replace('/admin');
    router.refresh();
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ivory-2 px-5 text-ink">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-3xl" />
      <div className="relative w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-serif text-3xl uppercase tracking-[.24em] text-ink">Classy <em className="logo-luxe normal-case tracking-normal text-gold-deep">Luxe</em></p>
          <p className="mt-2 text-[.66rem] uppercase tracking-[.3em] text-muted">Admin</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-7 shadow-[0_24px_60px_rgba(15,13,11,.08)]">
          {stage === 'checking' && <p className="text-sm text-muted">Checking your link…</p>}

          {stage === 'invalid' && (
            <div className="space-y-4">
              <h1 className="font-serif text-2xl font-light">Link not valid</h1>
              <p className="text-sm text-muted">{problem} Ask the shop owner to send you a new invitation from the Team page.</p>
              <Link href="/admin/login" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-xs uppercase tracking-[.16em] text-ink transition-colors hover:border-gold">Go to sign in</Link>
            </div>
          )}

          {(stage === 'ready' || stage === 'saving' || stage === 'done') && (
            <form onSubmit={save} className="space-y-5">
              <div>
                <h1 className="font-serif text-2xl font-light">Set your password</h1>
                <p className="mt-1 text-sm text-muted">Choose a password to finish setting up your admin access.</p>
              </div>
              <div>
                <label htmlFor="pw" className="block text-[.64rem] uppercase tracking-[.18em] text-muted">New password</label>
                <div className="relative">
                  <input id="pw" type={show ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={password}
                    onChange={(e) => setPassword(e.target.value)} className={field} />
                  {password && (
                    <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}
                      className="absolute right-1.5 top-1/2 mt-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-ivory hover:text-ink">
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        {show ? <><path d="M3 3l18 18" /><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.3 2.4-2.6 3.7M6.6 6.6C4.4 8 2.8 10.1 2 12c1 2.5 5 7 10 7 1.7 0 3.3-.5 4.6-1.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>
                          : <><path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
                      </svg>
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-[.7rem] text-muted">At least 8 characters.</p>
              </div>
              <label className="block text-[.64rem] uppercase tracking-[.18em] text-muted">Confirm password
                <input type={show ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={confirm}
                  onChange={(e) => setConfirm(e.target.value)} className={field} />
              </label>
              {problem && <p role="alert" className="rounded-lg bg-danger/5 px-3 py-2 text-sm text-danger">{problem}</p>}
              <button disabled={stage !== 'ready'} className="h-12 w-full rounded-full bg-gold text-xs uppercase tracking-[.2em] text-ink transition-colors hover:bg-gold-light disabled:opacity-60">
                {stage === 'ready' ? 'Save and continue' : 'Saving…'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
