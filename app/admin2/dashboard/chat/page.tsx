import { auth } from '@clerk/nextjs/server';
import ChatViewPage from '@admin2/features/chat/components/chat-view-page';

export const metadata = {
  title: 'Dashboard: Chat'
};

export default async function Page() {
  // auth.protect() removed

  return <ChatViewPage />;
}
