import { auth } from '@clerk/nextjs/server';
import TeamView from './team-view';

export default async function Page() {
  // auth.protect() removed
  return <TeamView />;
}
