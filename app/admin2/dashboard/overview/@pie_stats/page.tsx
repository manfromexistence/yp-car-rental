import { auth } from '@clerk/nextjs/server';
import { delay } from '@admin2/constants/mock-api';
import { PieGraph } from '@admin2/features/overview/components/pie-graph';

export default async function Stats() {
  // auth.protect() removed

  await delay(1000);
  return <PieGraph />;
}
