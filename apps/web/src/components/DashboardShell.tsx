"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronRight, FileText, History, LayoutDashboard, Menu, Settings, ShieldCheck, UserCog, Users,
  type LucideIcon,
} from "lucide-react";
import { APP, roleHasPermission, type SessionUser } from "@repo/types";
import type { NavSection } from "@/config/nav";
import { AccountMenu } from "./AccountMenu";
import { BrandMark } from "./Brand";
import { signOut } from "./SignOutButton";

const ICONS: Record<string, LucideIcon> = {
  FileText, History, LayoutDashboard, Settings, ShieldCheck, UserCog, Users,
};

interface Props {
  user: SessionUser;
  nav: NavSection[];
  area: string;
  idleTimeoutMs: number;
  signInPath: string;
  /** The user's own profile page, if this area has one. */
  profileHref?: string;
  children: React.ReactNode;
}

/** Signs the user out after the server's idle timeout with no activity (shared computers). */
function useIdleSignOut(timeoutMs: number, to: string) {
  const last = useRef(Date.now());
  useEffect(() => {
    const mark = () => { last.current = Date.now(); };
    const events = ["pointerdown", "keydown", "scroll", "visibilitychange"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    const timer = window.setInterval(() => {
      if (Date.now() - last.current > timeoutMs) signOut(`${to}?error=idle`);
    }, 15_000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, mark));
      window.clearInterval(timer);
    };
  }, [timeoutMs, to]);
}

export function DashboardShell({ user, nav, area, idleTimeoutMs, signInPath, profileHref, children }: Props) {
  const pathname = usePathname();
  const tabId = useSearchParams().get("tab");
  const [open, setOpen] = useState(false);
  useIdleSignOut(idleTimeoutMs, signInPath);
  useEffect(() => setOpen(false), [pathname]);

  const visible = nav.filter((s) => roleHasPermission(user.role, s.permission));
  const home = visible[0]?.href ?? "/";
  const isCurrent = (href: string) =>
    href === home ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  // Breadcrumb: Area › Section › Tab (or "My profile"). A tab named like its section is not repeated.
  const section = visible.find((s) => isCurrent(s.href));
  const tabLabel = section && section.tabs.length > 1
    ? (section.tabs.find((t) => t.id === tabId) ?? section.tabs[0]!).label
    : undefined;
  const crumbs: string[] = [area, ...(profileHref && pathname === profileHref
    ? ["My profile"]
    : section
      ? [section.label, ...(tabLabel && tabLabel !== section.label ? [tabLabel] : [])]
      : [])];

  return (
    <div className="shell">
      <aside className="sidebar" data-open={open} aria-label={`${area} navigation`}>
        <Link href={home} className="brand" aria-label={`${APP.name} home`}>
          <BrandMark size={24} stroke="var(--on-ink)" />
          <span className="brand-name">{APP.name}</span>
        </Link>
        <div className="workspace" aria-label={`Signed in to the ${area} area`}>
          <span className="workspace-mark" aria-hidden>{area[0]}</span>
          {area}
        </div>
        <nav className="stack" style={{ ["--gap" as string]: "2px" }} aria-label={area}>
          {visible.map((s) => {
            const Icon = ICONS[s.icon] ?? LayoutDashboard;
            return (
              <Link key={s.id} href={s.href} className="nav-item" aria-current={isCurrent(s.href) ? "page" : undefined}>
                <Icon size={17} aria-hidden />
                {s.label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <a href="/api/v1/docs" target="_blank" rel="noreferrer">API docs →</a>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button type="button" className="btn btn-ghost icon-btn menu-toggle" aria-label="Open menu" onClick={() => setOpen((o) => !o)}>
            <Menu size={18} />
          </button>
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={i} className="crumb" aria-current={i === crumbs.length - 1 ? "page" : undefined}>
                {i > 0 && <ChevronRight size={13} aria-hidden />}
                {c}
              </span>
            ))}
          </nav>
          <span className="spacer" />
          <AccountMenu user={user} signInPath={signInPath} profileHref={profileHref} />
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
