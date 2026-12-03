import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { Flash } from '@/components/admin/ui';
import { ConfirmButton, SubmitButton } from '@/components/admin/ConfirmButton';
import { PasswordInput } from '@/components/admin/PasswordInput';
import { signOutEverywhere, updateEmail, updateName, updatePassword } from './actions';

export const metadata: Metadata = { title: 'My account' };

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

const fieldCls = 'mt-2 h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-gold-deep';
const labelCls = 'block text-[.64rem] uppercase tracking-[.18em] text-muted';
const saveCls = 'inline-flex h-11 items-center rounded-full bg-gold px-6 text-[.7rem] uppercase tracking-[.16em] text-ink transition-colors hover:bg-gold-light disabled:opacity-50';

export default async function AccountPage({ searchParams }: Props) {
  const { ok, error } = await searchParams;
  const { user, name } = await requireAdmin();
  const when = (d?: string | null) => d ? new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Accra' }) : '—';

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-[.66rem] uppercase tracking-[.26em] text-gold-deep">Store</p>
        <h1 className="mt-1 font-serif text-[clamp(2rem,3.2vw,2.8rem)] font-light leading-none">My account</h1>
        <p className="mt-2 text-sm text-muted">Your sign-in details for this admin · last signed in {when(user.last_sign_in_at)}</p>
      </div>

      <Flash ok={ok} error={error} />

      <Card title="Your name" hint="Shown in the top bar and the welcome message">
        <form action={updateName} className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-60"><span className={labelCls}>Name</span>
            <input name="displayName" required maxLength={80} defaultValue={name === user.email ? '' : name} placeholder="e.g. Berry" className={fieldCls} />
          </label>
          <SubmitButton className={saveCls}>Save name</SubmitButton>
        </form>
      </Card>

      <Card title="Email" hint="The email you sign in with">
        <form action={updateEmail} className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-60"><span className={labelCls}>Email</span>
            <input name="email" type="email" required autoComplete="email" defaultValue={user.email ?? ''} className={fieldCls} />
          </label>
          <SubmitButton className={saveCls}>Change email</SubmitButton>
        </form>
        {user.new_email && (
          <p className="mt-3 rounded-lg bg-gold/10 px-3 py-2 text-xs text-text">Waiting for you to confirm <span className="font-medium">{user.new_email}</span> — check that inbox for the link.</p>
        )}
        <p className="mt-3 text-xs text-muted">We’ll email a confirmation link to the new address. Your email only changes once you click it.</p>
      </Card>

      <Card title="Password" hint="Use at least 8 characters">
        <form action={updatePassword} className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className={labelCls}>Current password</span>
            <PasswordInput name="current" required autoComplete="current-password" className={fieldCls} />
          </label>
          <label><span className={labelCls}>New password</span>
            <PasswordInput name="password" required minLength={8} autoComplete="new-password" className={fieldCls} />
          </label>
          <label><span className={labelCls}>Confirm new password</span>
            <PasswordInput name="confirm" required minLength={8} autoComplete="new-password" className={fieldCls} />
          </label>
          <div className="sm:col-span-2"><SubmitButton className={saveCls}>Change password</SubmitButton></div>
        </form>
      </Card>

      <Card title="Sign out everywhere" hint="Lost a phone, or signed in on someone else’s computer?">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-md text-sm text-muted">Signs you out on every device, including this one. You’ll need your password to sign back in.</p>
          <form action={signOutEverywhere}>
            <ConfirmButton className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[.7rem] uppercase tracking-[.16em] text-ink transition-colors hover:border-gold hover:text-gold-deep" message="Sign out on all devices, including this one?">Sign out everywhere</ConfirmButton>
          </form>
        </div>
      </Card>
    </div>
  );
}

function Card({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="font-serif text-2xl text-ink">{title}</h2>
      <p className="mb-5 mt-1 text-xs text-muted">{hint}</p>
      {children}
    </section>
  );
}
