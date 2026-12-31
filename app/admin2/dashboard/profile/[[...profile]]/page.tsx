import { auth } from '@clerk/nextjs/server';
import ProfileViewPage from '@admin2/features/profile/components/profile-view-page';

export const metadata = {
  title: 'Dashboard : Profile'
};

export default async function Page() {
  // auth.protect() removed

  return <ProfileViewPage />;
}
