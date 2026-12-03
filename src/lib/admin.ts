import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { AdminRole } from '@/lib/types';

const RANK: Record<AdminRole, number> = { staff: 1, manager: 2, owner: 3 };

/**
 * Signed-in admin for this request. Wrapped in React `cache` so the layout and the
 * page share one sign-in check instead of asking Supabase twice per click.
 */
const currentAdmin = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, admin: null };
  const { data: admin } = await supabase.from('admins').select('role, is_active, display_name').eq('user_id', user.id).maybeSingle();
  return { supabase, user, admin };
});

/**
 * Ensures the current user is an active administrator with at least `min` role.
 * Call in every admin page and server action — RLS enforces the same rules in the database.
 */
export async function requireAdmin(min: AdminRole = 'staff') {
  const { supabase, user, admin } = await currentAdmin();
  if (!user) redirect('/admin/login');
  if (!admin || !admin.is_active) redirect('/admin/login?error=not-admin');
  const role = admin.role as AdminRole;
  if (RANK[role] < RANK[min]) redirect('/admin?error=' + encodeURIComponent('You do not have permission to open that page.'));
  return { supabase, user, role, name: (admin.display_name as string | null) || user.email || 'Admin' };
}

export function canManage(role: AdminRole) { return RANK[role] >= RANK.manager; }

/** Redirect back with a flash message (?ok= / ?error=). */
export function back(path: string, kind: 'ok' | 'error', message: string): never {
  const sep = path.includes('?') ? '&' : '?';
  redirect(`${path}${sep}${kind}=${encodeURIComponent(message)}`);
}
