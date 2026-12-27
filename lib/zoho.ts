import { z } from 'zod';
const schema = z.object({
  invoice_id: z.string(),
  invoice_number: z.string(),
  reference_number: z.string().default(''),
  date: z.string(),
  status: z.string(),
  currency_code: z.string(),
  total: z.number(),
  balance: z.number(),
});
export type Invoice = z.infer<typeof schema>;
export const fixtures: Invoice[] = [
  {
    invoice_id: 'demo-1',
    invoice_number: 'TEST-001',
    reference_number: '#YP-4278',
    date: '2027-01-10',
    status: 'partially_paid',
    currency_code: 'USD',
    total: 356.13,
    balance: 256.13,
  },
  {
    invoice_id: 'demo-2',
    invoice_number: 'TEST-002',
    reference_number: 'Unlinked',
    date: '2027-01-11',
    status: 'paid',
    currency_code: 'USD',
    total: 100,
    balance: 0,
  },
];
const regions = {
  us: 'com',
  eu: 'eu',
  in: 'in',
  au: 'com.au',
  ca: 'ca',
  jp: 'jp',
  sa: 'sa',
  uk: 'uk',
  cn: 'com.cn',
};
export async function invoices(env: Record<string, string | undefined>, page: number, send = fetch) {
  const {
    ZOHO_CLIENT_ID: client_id,
    ZOHO_CLIENT_SECRET: client_secret,
    ZOHO_REFRESH_TOKEN: refresh_token,
    ZOHO_ORGANIZATION_ID: org,
  } = env;
  const dc = env.ZOHO_DC || 'us';
  if (!client_id || !client_secret || !refresh_token || !org || !Object.hasOwn(regions, dc)) return null;
  const suffix = regions[dc as keyof typeof regions];
  const opts = { cache: 'no-store', redirect: 'error' } as const;
  const token = await send(
    (dc === 'ca' ? 'https://accounts.zohocloud.ca' : 'https://accounts.zoho.' + suffix) + '/oauth/v2/token',
    {
      ...opts,
      method: 'POST',
      body: new URLSearchParams({ grant_type: 'refresh_token', client_id, client_secret, refresh_token }),
      signal: AbortSignal.timeout(9000),
    },
  );
  if (!token.ok) throw Error('OAuth unavailable');
  const access = z
    .string()
    .min(1)
    .parse((await token.json()).access_token);
  const books = env.ZOHO_SERVICE === 'books';
  const url = new URL(
    'https://www.zohoapis.' + suffix + '/' + (books ? 'books' : 'invoice') + '/v3/invoices',
  );
  url.searchParams.set('page', String(page));
  url.searchParams.set('per_page', '50');
  const headers = new Headers({ Authorization: 'Zoho-oauthtoken ' + access });
  if (books) url.searchParams.set('organization_id', org);
  else headers.set('X-com-zoho-invoice-organizationid', org);
  const response = await send(url, { ...opts, headers, signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw Error('Zoho unavailable');
  const result = z
    .object({
      code: z.literal(0),
      invoices: z.array(schema),
      page_context: z.object({ has_more_page: z.boolean() }).optional(),
    })
    .parse(await response.json());
  return { rows: result.invoices, more: result.page_context?.has_more_page ?? false };
}
