import { allowed, clerkConfigured, roleOf, testUser } from './lib/rental-access';
import type { NextRequest } from 'next/server';
import { clerkClient, clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const guard = clerkMiddleware(
  async (auth, request) => {
    const path = request.nextUrl.pathname;
    if (allowed(path)) return;
    const { userId, redirectToSignIn } = await auth();
    if (!userId) return redirectToSignIn({ returnBackUrl: request.url });

    // Read current metadata even when the session template has no custom claims.
    const client = await clerkClient();
    const {
      publicMetadata: { role },
    } = await client.users.getUser(userId);
    if (allowed(path, roleOf(role))) return;
    return NextResponse.redirect(new URL('/access-denied/', request.url));
  },
  { signInUrl: '/sign-in/' },
);

export default clerkConfigured()
  ? guard
  : function locked(request: NextRequest) {
      const user = testUser(request.cookies.get('yp-test')?.value);
      if (!allowed(request.nextUrl.pathname, user?.role))
        return NextResponse.redirect(new URL(user ? '/access-denied/' : '/sign-in/', request.url));
      return NextResponse.next();
    };

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:css|js|jpg|jpeg|webp|png|gif|svg|ico|woff2?)).*)',
    '/admin(.*)',
    '/staff(.*)',
    '/customer(.*)',
    '/cms(.*)',
    '/editor(.*)',
    '/dashboard(.*)',
  ],
};
