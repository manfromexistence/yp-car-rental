import { auth } from '@clerk/nextjs/server';
import { AppearanceSettings } from '@admin2/features/settings/components/appearance-settings';

export const metadata = {
  title: 'Dashboard: Appearance settings'
};

export default async function Page() {
  // auth.protect() removed

  return <AppearanceSettings />;
}
