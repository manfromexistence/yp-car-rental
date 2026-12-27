import type { Metadata } from "next";
import { CmsPreviewLive } from "@/components/cms/CmsPreviewLive";

export const metadata: Metadata = {
  title: "CMS Preview · YP Auto Rental",
  robots: { index: false, follow: false },
};

export default function CmsPreviewPage() {
  return <CmsPreviewLive />;
}
