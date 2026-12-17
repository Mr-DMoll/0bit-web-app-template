/**
 * Dashboard navigation, keyed by permission: each sidebar item names the one
 * permission needed to see it, so Admins and Managers share one config and
 * each sees only what their role allows. New roles and sections are config.
 *
 * Starting point for a new project: keep Dashboard, ${APP.userLabelPlural},
 * Managers and Settings; replace "Content" with your product's own sections.
 * Tab `items` are placeholder text shown until a tab is built.
 */
import { APP, PERMISSIONS, type Permission } from "@repo/types";

export interface NavTab {
  id: string;
  label: string;
  /** What the page will contain (placeholder text until the design lands). */
  items: string[];
}

export interface NavSection {
  id: string;
  label: string;
  href: string;
  icon: string;
  summary: string;
  /** Who sees it. */
  permission: Permission;
  tabs: NavTab[];
}

const P = PERMISSIONS;

export const ADMIN_NAV: NavSection[] = [
  {
    id: "dashboard", label: "Dashboard", href: "/admin", icon: "LayoutDashboard",
    summary: "What needs attention today.", permission: P.USER_VIEW,
    tabs: [{ id: "overview", label: "Overview", items: [
      `New ${APP.userLabelPlural.toLowerCase()} this week`,
      "Work waiting for review",
      "Recent activity by the team",
    ] }],
  },
  {
    id: "users", label: APP.userLabelPlural, href: "/admin/users", icon: "Users",
    summary: `Everyone who uses ${APP.name}. Viewing one person is written to the activity log.`, permission: P.USER_VIEW,
    tabs: [{ id: "all", label: APP.userLabelPlural, items: [] }],
  },
  {
    id: "content", label: "Content", href: "/admin/content", icon: "FileText",
    summary: "Your product's data. Replace this section with your own.", permission: P.CONTENT_CREATE,
    tabs: [
      { id: "drafts", label: "Drafts", items: [
        "Create and edit records (Admins and Managers)",
        "Managers' work waits here for an Admin",
      ] },
      { id: "published", label: "Published", items: [
        "What end users can see",
        "Only Admins publish (content.publish)",
      ] },
    ],
  },
  {
    id: "managers", label: "Managers", href: "/admin/managers", icon: "UserCog",
    summary: "Your assistants. Managers can view users and prepare content, but cannot publish, change settings or manage the team.", permission: P.MANAGER_MANAGE,
    tabs: [{ id: "managers", label: "Managers", items: [] }],
  },
  {
    id: "settings", label: "Settings", href: "/admin/settings", icon: "Settings",
    summary: "How the system behaves, and its history.", permission: P.SETTINGS_EDIT,
    tabs: [
      { id: "general", label: "General", items: [
        "Product name, contact details and support email",
        "Feature switches",
      ] },
      { id: "activity", label: "Activity log", items: [] },
    ],
  },
];

export const SUPER_NAV: NavSection[] = [
  {
    id: "dashboard", label: "Dashboard", href: "/super", icon: "LayoutDashboard",
    summary: "The keys to the system: Admin accounts and history.", permission: P.ADMIN_MANAGE,
    tabs: [{ id: "overview", label: "Overview", items: [
      "Number of Admins, active and deactivated", "Recent Admin activity", "Sign-in alerts",
    ] }],
  },
  {
    id: "admins", label: "Admins", href: "/super/admins", icon: "ShieldCheck",
    summary: "Add and manage Admin accounts. Admins cannot add or remove each other.", permission: P.ADMIN_MANAGE,
    tabs: [{ id: "admins", label: "Admins", items: [
      "Add an Admin",
      "Deactivate an Admin (never delete, so history stays complete)",
      "Reactivate an Admin",
    ] }],
  },
  {
    id: "activity", label: "Activity log", href: "/super/activity", icon: "History",
    summary: "The full history of the system, for checking back.", permission: P.ACTIVITY_VIEW,
    tabs: [{ id: "log", label: "Activity log", items: [
      "Every change across the system: who, what, when",
      "Filter by person, record or date",
      "Export for audits",
    ] }],
  },
];

export const findSection = (nav: NavSection[], id: string) => nav.find((s) => s.id === id);
