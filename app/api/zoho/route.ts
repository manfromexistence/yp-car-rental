import { invoices, fixtures } from '@/lib/zoho';
import { getIdentity } from '@/lib/server-identity';

export async function GET(req: Request) {
  const query = new URL(req.url).searchParams;
  const reply = (data: unknown, status = 200) =>
    Response.json(data, {
      status,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  const user = await getIdentity();
  if (!user) return reply({ error: 'Sign in required.' }, 401);
  if (!['staff', 'admin'].includes(user.role)) {
    return reply({ error: 'Access denied' }, 403);
  }
  if (query.get('fixture') === '1') {
    return reply({ mode: 'fixture', rows: fixtures, more: false });
  }
  const page = Number(query.get('page') || 1);
  if (!Number.isSafeInteger(page) || page < 1) {
    return reply({ error: 'Invalid page' }, 400);
  }
  try {
    const result = await invoices(process.env, page);
    return reply(
      result ? { mode: 'live', ...result } : { mode: 'disconnected', rows: [], more: false }
    );
  } catch {
    return reply(
      { error: 'Zoho is unavailable. Check the organization, OAuth grant and region.' },
      502
    );
  }
}
