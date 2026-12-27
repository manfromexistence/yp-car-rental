import 'server-only';
import { cookies } from 'next/headers';
import { currentUser } from '@clerk/nextjs/server';
import { clerkConfigured, roleOf, testUser, type Identity } from './rental-access';

export async function getIdentity(): Promise<Identity | null> {
  if (clerkConfigured()) {
    const user = await currentUser();
    if (!user) return null;
    const email =
      user.primaryEmailAddress?.emailAddress ??
      user.emailAddresses?.[0]?.emailAddress ??
      '';
    const verified =
      user.primaryEmailAddress?.verification?.status === 'verified' ||
      Boolean(
        user.emailAddresses?.some(
          (entry) => entry.verification?.status === 'verified'
        )
      );
    return {
      id: user.id,
      role: roleOf(user.publicMetadata?.role),
      name:
        user.fullName ||
        user.username ||
        email.split('@')[0] ||
        'Customer',
      email,
      verified,
    };
  }
  const token = (await cookies()).get('yp-test')?.value;
  return testUser(token);
}
