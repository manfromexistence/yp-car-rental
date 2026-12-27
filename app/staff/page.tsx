import { requireRole } from "@/lib/require-role";
import { YpAppEntry } from '@/components/shell/YpAppEntry';

export default async function StaffPage() {
  await requireRole("staff");
  return <YpAppEntry forcedRole="staff" />;
}
