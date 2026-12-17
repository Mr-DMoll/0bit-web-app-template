"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import type { SessionUser } from "@repo/types";
import { signOut } from "./SignOutButton";
import { ThemeSwitch } from "./ThemeToggle";
import { displayName, ROLE_LABEL, UserAvatar } from "./UserAvatar";

interface Props {
  user: SessionUser;
  signInPath: string;
  /** Link to the user's own profile page; omitted for the Super Admin. */
  profileHref?: string;
}

/** Top-right account menu: who is signed in, profile, appearance, sign out. */
export function AccountMenu({ user, signInPath, profileHref }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const pathname = usePathname();
  const name = displayName(user);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div className="account" ref={root}>
      <button ref={button} type="button" className="account-btn" aria-expanded={open} aria-controls={menuId}
        aria-label={`Account menu for ${name}`} onClick={() => setOpen((o) => !o)}>
        <UserAvatar user={user} />
        <span className="account-who">
          <span className="name">{name}</span>
          <span className="role">{ROLE_LABEL[user.role]}</span>
        </span>
        <ChevronDown size={16} aria-hidden className="chev" />
      </button>

      {open && (
        <div id={menuId} className="card account-menu">
          <div className="account-head">
            <UserAvatar user={user} size={40} />
            <span style={{ minWidth: 0 }}>
              <span className="name">{name}</span>
              {(user.email || user.username) && <span className="sub">{user.email ?? user.username}</span>}
            </span>
          </div>
          {profileHref && (
            <Link href={profileHref} className="menu-item"><UserRound size={16} aria-hidden /> My profile</Link>
          )}
          <div className="menu-section">
            <span className="menu-label">Appearance</span>
            <ThemeSwitch />
          </div>
          <hr className="menu-sep" />
          <button type="button" className="menu-item" onClick={() => signOut(signInPath)}>
            <LogOut size={16} aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
