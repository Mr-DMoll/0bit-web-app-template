import { notFound } from "next/navigation";
import { PERMISSIONS, roleHasPermission } from "@repo/types";
import { SectionPage } from "@/components/SectionPage";
import { ActivityLog } from "@/components/staff/ActivityLog";
import { StaffManager } from "@/components/staff/StaffManager";
import { UsersManager } from "@/components/staff/UsersManager";
import { ADMIN_NAV, findSection } from "@/config/nav";
import { getServerSession } from "@/lib/server-auth";

interface Props {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const section = findSection(ADMIN_NAV, (await params).section);
  return { title: section?.label ?? "Admin" };
}

/**
 * Every Admin sidebar section. Built tabs render their real component; the
 * rest show the placeholder from config/nav.ts until they are built.
 * A section the signed-in role may not see is a 404 (the API enforces the
 * same permission on every call, so this is only about the page).
 */
export default async function AdminSectionPage({ params, searchParams }: Props) {
  const { section: id } = await params;
  const { tab } = await searchParams;
  const section = findSection(ADMIN_NAV, id);
  const session = await getServerSession();
  if (!section || id === "dashboard" || !session || !roleHasPermission(session.user.role, section.permission)) notFound();
  const role = session.user.role;

  let content: React.ReactNode;
  if (id === "users") content = <UsersManager canManage={roleHasPermission(role, PERMISSIONS.USER_MANAGE)} />;
  if (id === "managers") {
    content = <StaffManager endpoint="/admin/managers" label="Manager"
      intro="Managers sign in with Google using the email you add. They help with day-to-day work but cannot publish, change settings or manage the team." />;
  }
  if (id === "settings" && tab === "activity") content = <ActivityLog />;
  return <SectionPage section={section} tabId={tab}>{content}</SectionPage>;
}
