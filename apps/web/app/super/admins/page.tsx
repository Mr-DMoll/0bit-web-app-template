import { SectionPage } from "@/components/SectionPage";
import { StaffManager } from "@/components/staff/StaffManager";
import { SUPER_NAV, findSection } from "@/config/nav";

export const metadata = { title: "Admins" };

export default function AdminsPage() {
  return (
    <SectionPage section={findSection(SUPER_NAV, "admins")!}>
      <StaffManager endpoint="/super/admins" label="Admin"
        intro="Admins sign in with Google using the email you add. They cannot add or remove other Admins." />
    </SectionPage>
  );
}
