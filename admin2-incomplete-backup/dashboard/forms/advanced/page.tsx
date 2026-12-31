import { auth } from '@clerk/nextjs/server';
import PageContainer from '@admin2/components/layout/page-container';
import AdvancedFormPatterns from '@admin2/features/forms/components/advanced-form-patterns';

export const metadata = {
  title: 'Dashboard: Advanced Form Patterns'
};

export default async function Page() {
  // auth.protect() removed

  return (
    <PageContainer
      pageTitle='Advanced Form Patterns'
      pageDescription='Linked fields, async validation, dynamic rows, nested objects, cross-field validation, and form-level errors.'
    >
      <AdvancedFormPatterns />
    </PageContainer>
  );
}
