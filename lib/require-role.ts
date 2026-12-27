import 'server-only';
import { redirect } from 'next/navigation';
import { getIdentity } from './server-identity';
import { allowed } from './rental-access';
import type { UserRole } from './types';

export async function requireRole(required: UserRole) {
  const user = await getIdentity();
  if (!user) redirect('/sign-in/');
  if (!allowed('/' + required, user.role)) redirect('/access-denied/');
}
