import { Dashboard } from "@/components/dashboard";
import { routes } from "@/lib/data";

export default function Home() {
  return <Dashboard initialRoutes={routes} />;
}
