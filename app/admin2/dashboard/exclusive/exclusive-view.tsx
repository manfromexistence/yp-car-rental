'use client';

import PageContainer from '@admin2/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@admin2/components/ui/card';
const useOrganization = () => ({ organization: undefined, isLoaded: true }); const Show = ({ children }: any) => children;
import { Icons } from '@admin2/components/icons';
import { StatusPage } from '@admin2/components/status-page';
import { buttonVariants } from '@admin2/components/ui/button';
import Link from 'next/link';
import { cn } from '@admin2/lib/utils';

export default function ExclusiveView() {
  const organization = undefined; const isLoaded = true;

  return (
    <PageContainer isLoading={!isLoaded}>
      <Show
        when={{ plan: 'pro' }}
        fallback={
          <StatusPage
            className='py-16'
            icon={<Icons.lock />}
            title='Pro plan required'
            description='This page is only available to organizations on the Pro plan. Upgrade in Billing to unlock it.'
            actions={
              <Link href='/dashboard/billing' className={cn(buttonVariants())}>
                View plans
              </Link>
            }
          />
        }
      >
        <div className='space-y-6'>
          <div>
            <h1 className='flex items-center gap-2 text-3xl font-bold tracking-tight'>
              <Icons.badgeCheck className='h-7 w-7 text-primary' />
              Exclusive Area
            </h1>
            <p className='text-muted-foreground'>
              Welcome, <span className='font-semibold'>{organization?.name}</span>! This page
              contains exclusive features for Pro plan organizations.
            </p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Thank You for Checking Out the Exclusive Page</CardTitle>
              <CardDescription>
                This means you belong to an organization subscribed to the Pro plan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='text-lg'>Have a wonderful day!</div>
            </CardContent>
          </Card>
        </div>
      </Show>
    </PageContainer>
  );
}
