'use client';

import { useEffect, useState } from 'react';

/** Success / error note after saving. Fades away by itself after a few seconds (errors stay a little longer). */
export function FlashMessage({ message, error }: { message: string; error?: boolean }) {
  const [phase, setPhase] = useState<'shown' | 'leaving' | 'gone'>('shown');

  useEffect(() => {
    // Drop ?ok= / ?error= from the address so a refresh doesn't show the message again
    const url = new URL(window.location.href);
    if (url.searchParams.has('ok') || url.searchParams.has('error')) {
      url.searchParams.delete('ok');
      url.searchParams.delete('error');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    }
    const fade = setTimeout(() => setPhase('leaving'), error ? 7000 : 3500);
    return () => clearTimeout(fade);
  }, [message, error]);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const done = setTimeout(() => setPhase('gone'), 400);
    return () => clearTimeout(done);
  }, [phase]);

  if (phase === 'gone') return null;
  return (
    <div
      role={error ? 'alert' : 'status'}
      className={`mb-6 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition-opacity duration-400 motion-reduce:transition-none ${phase === 'leaving' ? 'opacity-0' : 'opacity-100'} ${error ? 'border-danger/30 bg-danger/5 text-danger' : 'border-whatsapp/30 bg-whatsapp/5 text-whatsapp'}`}
    >
      <p>{message}</p>
      <button type="button" onClick={() => setPhase('leaving')} aria-label="Dismiss message"
        className="-my-1 -mr-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full opacity-60 transition-opacity hover:opacity-100">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </div>
  );
}
