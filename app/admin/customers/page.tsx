import type { Metadata } from "next";
import { CustomersView } from "../_views/customers-view";

export const metadata: Metadata = { title: "Customers · Nextkeysauto — Admin" };

export default function AdminCustomersPage() {
  return <CustomersView />;
}
