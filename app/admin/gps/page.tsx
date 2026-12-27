import type { Metadata } from "next";
import { GpsView } from "../_views/gps-view";

export const metadata: Metadata = { title: "GPS Tracking · YP Auto Rental — Admin" };

export default function AdminGpsPage() {
  return <GpsView />;
}
