'use client';

import PageContainer from '@admin2/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@admin2/components/ui/card';
const useOrganization = () => ({ organization: undefined, isLoaded: true });
import { PricingTable } from '@clerk/nextjs';
import { Alert, AlertDescription } from '@admin2/components/ui/alert';
import { Icons } from '@admin2/components/icons';
import { billingInfoContent } from '@admin2/config/infoconfig';
import { StatusPage } from '@admin2/components/status-page';

export default function BillingView() {
  const organization = undefined; const isLoaded = true;

  return (
    <PageContainer
      isLoading={!isLoaded}
      access={!!organization}
      accessFallback={
        <StatusPage
          className='py-16'
          icon={<Icons.workspace />}
          title='No organization selected'
          description='Billing belongs to an organization. Pick one in the switcher at the top of the sidebar, or create a new one.'
        />
      }
      infoContent={billingInfoContent}
      pageTitle='Billing & Plans'
      pageDescription={`Manage your subscription and usage limits for ${organization?.name}`}
    >
      <div className='space-y-6'>
        {/* Info Alert */}
        <Alert>
          <Icons.info className='h-4 w-4' />
          <AlertDescription>
            Plans and subscriptions are managed through Clerk Billing. Subscribe to a plan to unlock
            features and higher limits.
          </AlertDescription>
        </Alert>

        {/* Clerk Pricing Table */}
        <Card>
          <CardHeader>
            <CardTitle>Available Plans</CardTitle>
            <CardDescription>Choose a plan that fits your organization's needs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='mx-auto max-w-4xl'>
              <PricingTable for='organization' />
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
