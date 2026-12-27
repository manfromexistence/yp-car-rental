import type { Metadata } from "next";
import { SettingsView } from "../_views/settings-view";

export const metadata: Metadata = { title: "Settings · YP Auto Rental — Admin" };

export default function AdminSettingsPage() {
  return <SettingsView />;
}
