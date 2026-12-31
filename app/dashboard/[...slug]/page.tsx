import { redirect } from "next/navigation";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug: slugParts } = await params;
  const slug = slugParts?.join("/") ?? "";
  redirect(`/admin3/dashboard/${slug}`);
}
