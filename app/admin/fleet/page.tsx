import type { Metadata } from "next";
import { FleetView } from "../_views/fleet-view";

export const metadata: Metadata = { title: "Fleet / Vehicles · YP Auto Rental — Admin" };

export default function AdminFleetPage() {
  return <FleetView />;
}
