import { Role } from "@repo/types";
import { SignOutEverywhere } from "@/components/SignOutEverywhere";
import { ThemeSwitch } from "@/components/ThemeToggle";
import { displayName, ROLE_LABEL, UserAvatar } from "@/components/UserAvatar";
import { requireRole } from "@/lib/server-auth";

export const metadata = { title: "My profile" };

/**
 * The signed-in Admin's own page. Name, photo and email come from their Google
 * account; the email is how they sign in, so it is not editable here.
 */
export default async function AdminProfilePage() {
  const { user } = await requireRole([Role.ADMIN, Role.MANAGER], "/login");
  return (
    <>
      <div className="page-head">
        <div>
          <h1>My profile</h1>
          <p>Your account details and preferences.</p>
        </div>
      </div>

      <section className="card profile-head">
        <UserAvatar user={user} size={56} />
        <div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{displayName(user)}</div>
          <div className="small muted">{ROLE_LABEL[user.role]}</div>
        </div>
      </section>

      <section className="card stack" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 16 }}>Account</h2>
        <dl className="kv">
          <dt>Name</dt><dd>{displayName(user)}</dd>
          <dt>Email</dt><dd>{user.email ?? "—"}</dd>
          <dt>Role</dt><dd>{ROLE_LABEL[user.role]}</dd>
          <dt>Signs in with</dt><dd>Google</dd>
        </dl>
        <p className="small muted">Your name, photo and email come from your Google account. To change them, update your Google account.</p>
      </section>

      <section className="card stack" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 16 }}>Appearance</h2>
        <div style={{ maxWidth: 260 }}><ThemeSwitch /></div>
        <p className="small muted">Saved on this browser.</p>
      </section>

      <section className="card stack" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 16 }}>Security</h2>
        <p className="small muted">If you signed in on a shared or lost device, sign out everywhere.</p>
        <div><SignOutEverywhere signInPath="/login" /></div>
      </section>
    </>
  );
}
