import { AdminOverview } from "@/components/dashboard/AdminOverview";
import { getServerSession } from "@/lib/server-auth";

export default async function AdminDashboard() {
  const session = await getServerSession();
  return <AdminOverview firstName={session?.user.firstName} />;
}
