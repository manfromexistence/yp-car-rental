import { NextResponse } from 'next/server';
import { getIdentity } from '@/lib/server-identity';
import { applyAction, getWorkspace, Rejected } from '@/lib/rental-db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store' };

export async function GET() {
  try {
    const user = await getIdentity();
    return NextResponse.json(getWorkspace(user), { headers });
  } catch (error) {
    console.error('Workspace database read failed', error);
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 500, headers });
  }
}

export async function POST(request: Request) {
  const user = await getIdentity();
  if (!user) {
    return NextResponse.json({ error: 'Sign in required.' }, { status: 401, headers });
  }
  const origin = request.headers.get('origin');
  // Next normalizes loopback IPs in request.url. Preserve the incoming Host for comparison.
  const expectedOrigin = new URL(request.url).protocol + '//' + request.headers.get('host');
  if (
    (origin && origin !== expectedOrigin) ||
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  ) {
    return NextResponse.json({ error: 'Expected same-origin JSON.' }, { status: 403, headers });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400, headers });
  }
  const message =
    body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  if (!message || typeof message.action !== 'string') {
    return NextResponse.json({ error: 'Missing action.' }, { status: 400, headers });
  }
  try {
    const result = applyAction(user, message.action, message.payload);
    return NextResponse.json({ ok: true, ...result }, { headers });
  } catch (error) {
    if (error instanceof Rejected) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers });
    }
    console.error('Workspace action failed', error);
    return NextResponse.json(
      { error: 'The shared workspace could not save this change.' },
      { status: 400, headers },
    );
  }
}
