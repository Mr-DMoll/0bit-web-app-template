import { APP, type Role, type SessionUser } from "@repo/types";

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin", ADMIN: "Admin", MANAGER: "Manager", USER: APP.userLabel,
};

export const displayName = (u: SessionUser) =>
  [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email || u.username || "Signed in";

export function UserAvatar({ user, size = 32 }: { user: SessionUser; size?: number }) {
  const initials = (user.firstName?.[0] ?? displayName(user)[0] ?? "?").toUpperCase();
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- Google avatar, tiny, no optimiser needed */}
      {user.avatarUrl ? <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" /> : initials}
    </span>
  );
}
