import { SectionPage } from "@/components/SectionPage";
import { ADMIN_NAV, findSection } from "@/config/nav";

export default function AdminDashboard() {
  return <SectionPage section={findSection(ADMIN_NAV, "dashboard")!} />;
}
