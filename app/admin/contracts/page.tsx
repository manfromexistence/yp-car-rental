import type { Metadata } from "next";
import { ContractsView } from "../_views/contracts-view";

export const metadata: Metadata = { title: "Contracts · YP Auto Rental — Admin" };

export default function AdminContractsPage() {
  return <ContractsView />;
}
