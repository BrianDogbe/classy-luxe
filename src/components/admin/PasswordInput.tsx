'use client';

import { useState } from 'react';

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>;

/** Password field with an eye button to show / hide what's typed. The eye appears once something is typed. */
export function PasswordInput({ className = '', onChange, ...props }: Props) {
  const [show, setShow] = useState(false);
  const [typed, setTyped] = useState(false);
  return (
    <div className="relative">
      <input
        {...props}
        type={show ? 'text' : 'password'}
        className={`${className} ${typed ? 'pr-12' : ''}`}
        onChange={(e) => {
          const has = e.target.value.length > 0;
          setTyped(has);
          if (!has) setShow(false);
          onChange?.(e);
        }}
      />
      {typed && (
        <button type="button" onClick={() => setShow((v) => !v)}
          aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} title={show ? 'Hide password' : 'Show password'}
          className="absolute right-1.5 top-1/2 mt-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-ivory hover:text-ink">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            {show
              ? <><path d="M3 3l18 18" /><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.3 2.4-2.6 3.7M6.6 6.6C4.4 8 2.8 10.1 2 12c1 2.5 5 7 10 7 1.7 0 3.3-.5 4.6-1.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>
              : <><path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
          </svg>
        </button>
      )}
    </div>
  );
}
