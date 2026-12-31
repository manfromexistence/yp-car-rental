import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function Page() {
  // auth.protect() removed

  redirect('/dashboard/forms/basic');
}
