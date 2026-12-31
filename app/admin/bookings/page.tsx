import type { Metadata } from "next";
import { BookingsView } from "../_views/bookings-view";

export const metadata: Metadata = { title: "Bookings · Nextkeysauto — Admin" };

export default function AdminBookingsPage() {
  return <BookingsView />;
}
