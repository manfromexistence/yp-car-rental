import { SEED_VEHICLES } from '@/lib/mock-data';
import { VehicleDetailPage } from '@/components/website/VehicleDetailPage';

export function generateStaticParams() {
  return SEED_VEHICLES.map((v) => ({ id: v.id }));
}

export default async function FleetDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VehicleDetailPage vehicleId={id} />;
}
