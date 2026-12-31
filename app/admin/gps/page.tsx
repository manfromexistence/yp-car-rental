import type { Metadata } from "next";
import { GpsView } from "../_views/gps-view";

export const metadata: Metadata = { title: "GPS Tracking · Nextkeysauto — Admin" };

export default function AdminGpsPage() {
  return <GpsView />;
}
