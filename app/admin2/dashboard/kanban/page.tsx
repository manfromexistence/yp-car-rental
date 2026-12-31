import { auth } from '@clerk/nextjs/server';
import KanbanViewPage from '@admin2/features/kanban/components/kanban-view-page';

export const metadata = {
  title: 'Dashboard : Kanban view'
};

export default async function page() {
  // auth.protect() removed

  return <KanbanViewPage />;
}
