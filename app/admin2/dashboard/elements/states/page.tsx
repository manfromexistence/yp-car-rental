import { auth } from '@clerk/nextjs/server';
import StatesViewPage from '@admin2/features/elements/components/states-view-page';

export const metadata = {
  title: 'Dashboard: Error & Empty States'
};

export default async function Page() {
  // auth.protect() removed

  return <StatesViewPage />;
}
