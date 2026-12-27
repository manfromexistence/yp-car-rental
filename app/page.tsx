import "./mono-home.css";
import { HomeEntry } from "@/components/mono/HomeEntry";
import { YpMonoHome } from "@/components/mono/YpMonoHome";

export default function HomePage() {
  return <HomeEntry mono={<YpMonoHome />} />;
}
