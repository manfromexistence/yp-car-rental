import { auth } from '@clerk/nextjs/server';
import { ProfileSettings } from '@admin2/features/settings/components/profile-settings';

export const metadata = {
  title: 'Dashboard: Profile settings'
};

export default async function Page() {
  // auth.protect() removed

  return <ProfileSettings />;
}
