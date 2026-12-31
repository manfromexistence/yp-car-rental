import { auth } from '@clerk/nextjs/server';
import { AccountSettings } from '@admin2/features/settings/components/account-settings';

export const metadata = {
  title: 'Dashboard: Account settings'
};

export default async function Page() {
  // auth.protect() removed

  return <AccountSettings />;
}
