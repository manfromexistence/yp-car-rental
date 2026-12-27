import type { Metadata } from "next";
import { ReportsView } from "../_views/reports-view";

export const metadata: Metadata = { title: "Reports · YP Auto Rental — Admin" };

export default function AdminReportsPage() {
  return <ReportsView />;
}
