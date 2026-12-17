import { SectionPage } from "@/components/SectionPage";
import { StaffOverview } from "@/components/staff/StaffOverview";
import { SUPER_NAV, findSection } from "@/config/nav";

export default function SuperDashboard() {
  return (
    <SectionPage section={findSection(SUPER_NAV, "dashboard")!}>
      <StaffOverview endpoint="/super/admins" label="Admin" manageHref="/super/admins" activityHref="/super/activity" />
    </SectionPage>
  );
}
