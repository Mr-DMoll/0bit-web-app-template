import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { HOME_BY_ROLE } from "@repo/types";
import { Brand } from "@/components/Brand";
import { StaffAuth } from "@/components/auth/StaffAuth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SIGN_IN_ERRORS } from "@/lib/api";
import { getServerSession } from "@/lib/server-auth";

export const metadata: Metadata = { title: "Super Admin sign in", robots: { index: false, follow: false } };

/** Super Admin only. Not linked from public pages. */
export default async function StaffPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await getServerSession();
  if (session) redirect(HOME_BY_ROLE[session.user.role]);

  const { error } = await searchParams;
  const message = error === "idle" ? "You were signed out after a period of inactivity." : error ? SIGN_IN_ERRORS[error] : undefined;

  return (
    <div className="auth-page">
      <header className="site-header">
        <Brand sub="Super Admin" />
        <span className="spacer" />
        <ThemeToggle />
      </header>
      <main className="auth-main grain">
        <div className="stack" style={{ width: "100%", maxWidth: 420 }}>
          <div className="card auth-card"><StaffAuth initialError={message} /></div>
          <p className="small muted" style={{ textAlign: "center" }}>Not the Super Admin? <Link href="/login">Go to sign in</Link></p>
        </div>
      </main>
    </div>
  );
}
