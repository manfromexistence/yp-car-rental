import {requireRole} from '@/lib/require-role';
import { YpAppEntry } from '@/components/shell/YpAppEntry';

export default async function CustomerPage() {
  await requireRole('customer');
  return <YpAppEntry forcedRole="customer" />;
}
