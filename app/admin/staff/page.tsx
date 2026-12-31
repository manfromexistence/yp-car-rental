import type { Metadata } from "next";
import { StaffView } from "../_views/staff-view";

export const metadata: Metadata = { title: "Staff · Nextkeysauto — Admin" };

export default function AdminStaffPage() {
  return <StaffView />;
}
