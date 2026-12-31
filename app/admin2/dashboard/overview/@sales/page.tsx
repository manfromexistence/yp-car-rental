import { auth } from '@clerk/nextjs/server';
import { delay } from '@admin2/constants/mock-api';
import { RecentSales } from '@admin2/features/overview/components/recent-sales';

export default async function Sales() {
  // auth.protect() removed

  await delay(3000);
  return <RecentSales />;
}
