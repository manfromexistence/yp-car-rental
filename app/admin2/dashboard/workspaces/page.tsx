import { auth } from '@clerk/nextjs/server';
import WorkspacesView from './workspaces-view';

export default async function Page() {
  // auth.protect() removed
  return <WorkspacesView />;
}
