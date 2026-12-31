import { auth } from '@clerk/nextjs/server';
import PageContainer from '@admin2/components/layout/page-container';
import FormsShowcasePage from '@admin2/features/forms/components/forms-showcase-page';

export const metadata = {
  title: 'Dashboard: Multi-Step Form'
};

export default async function Page() {
  // auth.protect() removed

  return (
    <PageContainer pageTitle='Multi-Step Form' pageDescription='Multi-step wizard form pattern.'>
      <FormsShowcasePage />
    </PageContainer>
  );
}
