import { cookies } from 'next/headers';
import { THEME_COOKIE } from '@/lib/admin-theme';

/** The sign-in page follows the same light / dark choice as the admin, so signing in doesn't flash. */
export default async function LoginLayout({ children }: { children: React.ReactNode }) {
  const theme = (await cookies()).get(THEME_COOKIE)?.value === 'dark' ? 'dark' : 'light';
  return <div id="admin-root" data-theme={theme} className="admin-theme">{children}</div>;
}
