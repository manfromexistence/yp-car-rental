import { auth } from '@clerk/nextjs/server';
import { HydrationBoundary, dehydrate, noop } from '@tanstack/react-query';
import { getQueryClient } from '@admin2/lib/query-client';
import { getProductById } from '@admin2/features/products/api/data';
import { productQueries } from '@admin2/features/products/api/queries';
import PageContainer from '@admin2/components/layout/page-container';
import ProductViewPage from '@admin2/features/products/components/product-view-page';

export const metadata = {
  title: 'Dashboard : Product View'
};

type PageProps = { params: Promise<{ productId: string }> };

export default async function Page(props: PageProps) {
  // auth.protect() removed

  const params = await props.params;
  const queryClient = getQueryClient();

  if (params.productId !== 'new') {
    const id = Number(params.productId);
    // Same query key as the browser, read from the server data layer directly
    void queryClient
      .query({ ...productQueries.detail(id), queryFn: () => getProductById(id) })
      .catch(noop);
  }

  return (
    <PageContainer>
      <div className='flex-1 space-y-4'>
        <HydrationBoundary state={dehydrate(queryClient)}>
          <ProductViewPage productId={params.productId} />
        </HydrationBoundary>
      </div>
    </PageContainer>
  );
}
