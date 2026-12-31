import assert from 'node:assert/strict';
import { serve } from 'bun';

const requests = [];
const server = serve({
  hostname: '127.0.0.1',
  port: 0,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    requests.push(req.method + ' ' + path);
    if (path === '/wp-json/yp/v1/auth/login') {
      if ((await req.json()).password !== 'fixture') return Response.json({ message: 'Denied' }, { status: 401 });
      return Response.json({ role: 'customer', token: 'test-session', email: 'test@example.com', fullName: 'Test' });
    }
    if (req.headers.get('Authorization') !== 'Bearer test-session') {
      return Response.json({ message: 'No session' }, { status: 401 });
    }
    if (path.endsWith('/admin/overview')) return Response.json({ message: 'Forbidden' }, { status: 403 });
    return Response.json([]);
  },
});
try {
  Object.defineProperty(globalThis, 'window', {value: {}});
  Object.defineProperty(globalThis, 'navigator', {value: {onLine:true}});
  process.env.NEXT_PUBLIC_WP_API_URL = server.url.origin + '/wp-json/yp/v1/';
  const {wp} = await import('../lib/native-bridge');
  await assert.rejects(wp.bookings(),/No session/);
  const profile = await wp.login('test','fixture');
  assert.equal(profile.role,'customer');
  assert.equal('token' in profile,false);
  assert.deepEqual(await wp.vehicles(),[]);
  assert.deepEqual(await wp.bookings(),[]);
  await assert.rejects(wp.overview(),/Forbidden/);
  await assert.rejects(wp.login('test','invalid'),/Denied/);
  await assert.rejects(wp.bookings(),/No session/);
  assert.ok(requests.includes('GET /wp-json/yp/v1/vehicles'));
  assert.ok(requests.includes('POST /wp-json/yp/v1/auth/login'));
  console.log('Browser HTTP bridge fixture passed');
} finally {
  server.stop(true);
}
