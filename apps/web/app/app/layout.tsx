import Link from "next/link";
import { APP, Role } from "@repo/types";
import { Brand } from "@/components/Brand";
import { AccountMenu } from "@/components/AccountMenu";
import { requireRole } from "@/lib/server-auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Home", robots: { index: false, follow: false } };

/** The signed-in end user's area (role USER). Build your product's user screens under /app. */
export default async function UserAppLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireRole([Role.USER], "/login");
  return (
    <div className="auth-page">
      <header className="site-header">
        <Brand href="/app" />
        <span className="spacer" />
        <AccountMenu user={user} signInPath="/login" />
      </header>
      <main className="section">{children}</main>
      <footer className="site-footer"><span>© {new Date().getFullYear()} {APP.name}</span><span className="spacer" /><Link href="/">Home</Link></footer>
    </div>
  );
}
