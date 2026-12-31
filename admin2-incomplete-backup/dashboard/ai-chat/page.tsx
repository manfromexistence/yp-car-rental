import { auth } from '@clerk/nextjs/server';
import PageContainer from '@admin2/components/layout/page-container';
import { AiChatDemo } from '@admin2/features/ai-chat/components/ai-chat-demo';

export const metadata = {
  title: 'Dashboard: AI Chat'
};

export default async function Page() {
  // auth.protect() removed

  return (
    <PageContainer>
      <AiChatDemo />
    </PageContainer>
  );
}
