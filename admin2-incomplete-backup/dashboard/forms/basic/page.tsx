import { auth } from '@clerk/nextjs/server';
import PageContainer from '@admin2/components/layout/page-container';
import DemoForm from '@admin2/components/forms/demo-form';

export const metadata = {
  title: 'Dashboard: Basic Form'
};

export default async function Page() {
  // auth.protect() removed

  return (
    <PageContainer
      pageTitle='Basic Form'
      pageDescription='A comprehensive form demo with all field types.'
    >
      <DemoForm />
    </PageContainer>
  );
}
