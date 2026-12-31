import { NotFoundState } from '@admin2/components/status-states';

// Unmatched URLs outside /dashboard (unknown /dashboard/* URLs render inside the shell,
// see app/dashboard/[...rest]).
export default function NotFound() {
  return (
    <main className='flex min-h-dvh items-center justify-center p-6'>
      <NotFoundState />
    </main>
  );
}
