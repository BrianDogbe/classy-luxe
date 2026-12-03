import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { THEME_COOKIE } from '@/lib/admin-theme';

export const metadata: Metadata = { title: 'Set your password', robots: { index: false, follow: false } };

/** Same light / dark wrapper as the sign-in page. */
export default async function WelcomeLayout({ children }: { children: React.ReactNode }) {
  const theme = (await cookies()).get(THEME_COOKIE)?.value === 'dark' ? 'dark' : 'light';
  return <div id="admin-root" data-theme={theme} className="admin-theme">{children}</div>;
}
