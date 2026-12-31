import { auth } from '@clerk/nextjs/server';
import { delay } from '@admin2/constants/mock-api';
import { AreaGraph } from '@admin2/features/overview/components/area-graph';

export default async function AreaStats() {
  // auth.protect() removed

  await delay(2000);
  return <AreaGraph />;
}
