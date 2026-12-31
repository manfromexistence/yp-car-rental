'use client';

import PageContainer from '@admin2/components/layout/page-container';
const OrganizationList = () => <div className="p-4 text-muted-foreground">Workspaces require Clerk (not configured).</div>;
import { workspacesInfoContent } from '@admin2/config/infoconfig';

export default function WorkspacesView() {
  return (
    <PageContainer
      pageTitle='Workspaces'
      pageDescription='Manage your workspaces and switch between them'
      infoContent={workspacesInfoContent}
    >
      <OrganizationList />
    </PageContainer>
  );
}
