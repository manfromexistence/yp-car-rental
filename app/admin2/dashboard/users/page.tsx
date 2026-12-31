import { auth } from '@clerk/nextjs/server';
import PageContainer from '@admin2/components/layout/page-container';
import UserListingPage from '@admin2/features/users/components/user-listing';
import { searchParamsCache } from '@admin2/lib/searchparams';
import type { SearchParams } from 'nuqs/server';
import { usersInfoContent } from '@admin2/features/users/info-content';
import { UserFormSheetTrigger } from '@admin2/features/users/components/user-form-sheet';

export const metadata = {
  title: 'Dashboard: Users'
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function UsersPage(props: PageProps) {
  // auth.protect() removed

  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  return (
    <PageContainer
      pageTitle='Users'
      pageDescription='Manage users (React Query + nuqs table pattern.)'
      infoContent={usersInfoContent}
      pageHeaderAction={<UserFormSheetTrigger />}
    >
      <UserListingPage />
    </PageContainer>
  );
}
