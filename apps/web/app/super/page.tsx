import { Greeting } from "@/components/dashboard/Greeting";
import { StaffOverview } from "@/components/staff/StaffOverview";
import { getServerSession } from "@/lib/server-auth";

export default async function SuperDashboard() {
  const session = await getServerSession();
  return (
    <>
      <Greeting firstName={session?.user.firstName}>
        The keys to the system: Admin accounts and the activity log.
      </Greeting>
      <StaffOverview endpoint="/super/admins" label="Admin" manageHref="/super/admins" activityHref="/super/activity" />
    </>
  );
}
