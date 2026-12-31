import { auth } from '@clerk/nextjs/server';
import { NotificationSettings } from '@admin2/features/settings/components/notification-settings';

export const metadata = {
  title: 'Dashboard: Notification settings'
};

export default async function Page() {
  // auth.protect() removed

  return <NotificationSettings />;
}
