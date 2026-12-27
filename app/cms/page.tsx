import type { Metadata } from "next";
import { CmsApp } from "@/components/cms/CmsApp";

export const metadata: Metadata = {
  title: "YP Visual CMS · YP Auto Rental",
  description:
    "Split-screen visual CMS for the YP Auto Rental landing page — edit every section live and publish to /.",
  robots: { index: false, follow: false },
};

export default async function CmsPage() {
  // CMS access is temporarily open without authentication (see lib/rental-access.ts).
  return <CmsApp />;
}
