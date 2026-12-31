import { auth } from '@clerk/nextjs/server';
import IconsViewPage from '@admin2/features/elements/components/icons-view-page';

export const metadata = {
  title: 'Dashboard : Icons'
};

export default async function page() {
  // auth.protect() removed

  return <IconsViewPage />;
}
