import type { Metadata } from "next";
import { CustomersView } from "../_views/customers-view";

export const metadata: Metadata = { title: "Customers · YP Auto Rental — Admin" };

export default function AdminCustomersPage() {
  return <CustomersView />;
}
