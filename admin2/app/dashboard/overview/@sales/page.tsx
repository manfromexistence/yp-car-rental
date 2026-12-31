import { auth } from '@clerk/nextjs/server';
import { delay } from '@admin2/constants/mock-api';
import { RecentSales } from '@admin2/features/overview/components/recent-sales';

export default async function Sales() {
  await auth.protect();

  await delay(3000);
  return <RecentSales />;
}
