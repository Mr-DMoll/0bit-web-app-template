import { Role } from "@repo/types";
import { DashboardShell } from "@/components/DashboardShell";
import { SUPER_NAV } from "@/config/nav";
import { requireRole } from "@/lib/server-auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Super Admin", robots: { index: false, follow: false } };

export default async function SuperLayout({ children }: { children: React.ReactNode }) {
  const { user, idleTimeoutMs } = await requireRole([Role.SUPER_ADMIN], "/staff");
  return (
    <DashboardShell user={user} nav={SUPER_NAV} area="Super Admin" idleTimeoutMs={idleTimeoutMs} signInPath="/staff">
      {children}
    </DashboardShell>
  );
}
