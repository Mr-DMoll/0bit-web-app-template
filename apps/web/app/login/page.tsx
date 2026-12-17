import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HOME_BY_ROLE } from "@repo/types";
import { SignIn } from "@/components/auth/SignIn";
import { PublicHeader } from "@/components/PublicHeader";
import { SIGN_IN_ERRORS } from "@/lib/api";
import { getAuthConfig } from "@/lib/auth-config";
import { getServerSession } from "@/lib/server-auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await getServerSession();
  if (session) redirect(HOME_BY_ROLE[session.user.role]);

  const { error } = await searchParams;
  const message = error === "idle" ? "You were signed out after a period of inactivity." : error ? SIGN_IN_ERRORS[error] : undefined;
  const { google } = await getAuthConfig();

  return (
    <div className="auth-page">
      <PublicHeader showSignIn={false} />
      <main className="auth-main grain">
        <div className="card auth-card">
          <SignIn initialError={message} googleEnabled={google} />
        </div>
      </main>
    </div>
  );
}
