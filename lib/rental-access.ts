import type { UserRole } from './types';
export type Identity = { id: string; role: UserRole; name: string; email: string; verified: boolean };
export function roleOf(role: unknown): UserRole {
  return role === 'admin' || role === 'staff' ? role : 'customer';
}
export function clerkConfigured() {
  return !!(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() && process.env.CLERK_SECRET_KEY?.trim());
}
export function allowed(path: string, role?: UserRole) {
  // NOTE: /admin and /cms are temporarily open without authentication so the
  // admin panel and its Website CMS link can be previewed from the bottom bar
  // shortcut. Re-enable the role check (and requireRole in app/admin/layout.tsx
  // + app/cms/page.tsx) once Clerk admin users are set up.
  if (/^\/(admin|cms|cms-preview)(?:\/|$)/i.test(path)) return true;
  if (/^\/(admin|cms|editor|dashboard)/i.test(path)) return role === 'admin';
  if (/^\/staff(?:\/|$)/i.test(path)) return role === 'staff' || role === 'admin';
  if (/^\/customer(?:\/|$)/i.test(path)) return !!role;
  return true;
}
// Development-only isolated test identities: one disposable database per run and
// random opaque session tokens supplied only to that test server process.
export function testRun() {
  const id = process.env.YP_TEST_RUN;
  return process.env.NODE_ENV === 'development' && !clerkConfigured() && id && /^[a-f0-9]{32}$/.test(id)
    ? id
    : null;
}
export function testUser(token?: string): Identity | null {
  if (!testRun() || !token || !/^[a-f0-9]{64}$/.test(token)) return null;
  for (const id of ['admin', 'staff', 'customer', 'other']) {
    if (token === process.env['YP_SESSION_' + id])
      return { id, role: roleOf(id), name: 'Test ' + id, email: id + '@example.org', verified: true };
  }
  return null;
}
