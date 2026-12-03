'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { back, requireAdmin } from '@/lib/admin';
import { log } from '@/lib/log';

const HERE = '/admin/account';

/** Change the name shown in the admin (top bar, welcome message). */
export async function updateName(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const name = String(formData.get('displayName') || '').trim().slice(0, 80);
  if (!name) back(HERE, 'error', 'Enter your name');
  const { error } = await supabase.from('admins').update({ display_name: name }).eq('user_id', user.id);
  if (error) back(HERE, 'error', 'Could not save your name. Please try again.');
  revalidatePath('/admin', 'layout');
  back(HERE, 'ok', 'Name updated');
}

/** Change sign-in email. Supabase emails a confirmation link; the change applies once it's clicked. */
export async function updateEmail(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const email = z.string().trim().toLowerCase().email().safeParse(formData.get('email'));
  if (!email.success) back(HERE, 'error', 'Enter a valid email address');
  if (email.data === user.email) back(HERE, 'error', 'That is already your email');
  const { error } = await supabase.auth.updateUser({ email: email.data });
  if (error) back(HERE, 'error', error.message);
  log.info('admin.email_change_requested', { by: user.id });
  back(HERE, 'ok', `Check ${email.data} for a confirmation link — your email changes once you click it`);
}

/** Change password: confirm the current one first, so an unattended open laptop can't be used to take over. */
export async function updatePassword(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const current = String(formData.get('current') || '');
  const next = String(formData.get('password') || '');
  const confirm = String(formData.get('confirm') || '');
  if (next.length < 8) back(HERE, 'error', 'Your new password needs at least 8 characters');
  if (next !== confirm) back(HERE, 'error', 'The two new passwords don’t match');
  if (next === current) back(HERE, 'error', 'Choose a password different from your current one');

  const { error: signInErr } = await supabase.auth.signInWithPassword({ email: user.email!, password: current });
  if (signInErr) back(HERE, 'error', 'Your current password is not correct');

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) back(HERE, 'error', 'Could not change your password. Please try again.');
  log.info('admin.password_changed', { by: user.id });
  back(HERE, 'ok', 'Password changed');
}

/** Sign out on every phone and computer, including this one. */
export async function signOutEverywhere() {
  const { supabase, user } = await requireAdmin();
  await supabase.auth.signOut({ scope: 'global' });
  log.info('admin.signed_out_everywhere', { by: user.id });
  redirect('/admin/login');
}
