import { redirect } from "next/navigation";

export default function Home() {
  redirect("/admin3/dashboard/default");
  return <>Coming Soon</>;
}
