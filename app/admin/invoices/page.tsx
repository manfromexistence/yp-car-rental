import type { Metadata } from "next";
import { InvoicesView } from "../_views/invoices-view";

export const metadata: Metadata = { title: "Invoices · YP Auto Rental — Admin" };

export default function AdminInvoicesPage() {
  return <InvoicesView />;
}
