import { auth } from '@clerk/nextjs/server';
import BillingView from './billing-view';

export default async function Page() {
  // auth.protect() removed
  return <BillingView />;
}
