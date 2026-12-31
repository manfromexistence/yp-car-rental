import { auth } from '@clerk/nextjs/server';
import PageContainer from '@admin2/components/layout/page-container';
import SheetFormDemo from '@admin2/features/forms/components/sheet-form-demo';

export const metadata = {
  title: 'Dashboard: Sheet Form'
};

export default async function Page() {
  // auth.protect() removed

  return (
    <PageContainer
      pageTitle='Sheet & Dialog Forms'
      pageDescription='Form patterns inside sheets and dialogs with external submit buttons.'
    >
      <SheetFormDemo />
    </PageContainer>
  );
}
