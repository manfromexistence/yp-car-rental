import type { Metadata } from "next";
import { InvoicesView } from "../_views/invoices-view";

export const metadata: Metadata = { title: "Invoices · Nextkeysauto — Admin" };

export default function AdminInvoicesPage() {
  return <InvoicesView />;
}
