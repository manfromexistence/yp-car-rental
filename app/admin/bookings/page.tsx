import type { Metadata } from "next";
import { BookingsView } from "../_views/bookings-view";

export const metadata: Metadata = { title: "Bookings · YP Auto Rental — Admin" };

export default function AdminBookingsPage() {
  return <BookingsView />;
}
