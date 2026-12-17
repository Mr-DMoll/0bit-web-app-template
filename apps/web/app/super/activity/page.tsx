import { SectionPage } from "@/components/SectionPage";
import { ActivityLog } from "@/components/staff/ActivityLog";
import { SUPER_NAV, findSection } from "@/config/nav";

export const metadata = { title: "Activity log" };

export default function ActivityPage() {
  return (
    <SectionPage section={findSection(SUPER_NAV, "activity")!}>
      <ActivityLog />
    </SectionPage>
  );
}
