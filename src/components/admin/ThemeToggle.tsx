'use client';

import { useEffect, useState } from 'react';
import { THEME_COOKIE, type AdminTheme } from '@/lib/admin-theme';

/** Sun / moon button that switches the whole admin between light and dark, and remembers the choice. */
export function ThemeToggle({ theme: initial }: { theme: AdminTheme }) {
  const [theme, setTheme] = useState<AdminTheme>(initial);

  // Keep every toggle on the page (desktop bar + phone bar) in step
  useEffect(() => {
    const sync = (e: Event) => setTheme((e as CustomEvent<AdminTheme>).detail);
    window.addEventListener('admin-theme', sync);
    return () => window.removeEventListener('admin-theme', sync);
  }, []);

  const toggle = () => {
    const next: AdminTheme = theme === 'dark' ? 'light' : 'dark';
    document.getElementById('admin-root')?.setAttribute('data-theme', next);
    document.cookie = `${THEME_COOKIE}=${next}; path=/admin; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    setTheme(next);
    window.dispatchEvent(new CustomEvent('admin-theme', { detail: next }));
  };

  const dark = theme === 'dark';
  return (
    <button type="button" onClick={toggle} role="switch" aria-checked={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:text-gold-deep">
      {dark ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        </svg>
      )}
    </button>
  );
}
