import { Role } from "@repo/types";
import { DashboardShell } from "@/components/DashboardShell";
import { ADMIN_NAV } from "@/config/nav";
import { requireRole } from "@/lib/server-auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, idleTimeoutMs } = await requireRole([Role.ADMIN, Role.MANAGER], "/login");
  return (
    <DashboardShell user={user} nav={ADMIN_NAV} area="Admin" idleTimeoutMs={idleTimeoutMs} signInPath="/login" profileHref="/admin/profile">
      {children}
    </DashboardShell>
  );
}
