import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast first gate (Next.js 16 "proxy", formerly middleware): no session
 * cookie → straight to the right sign-in page. This only checks that a cookie
 * exists. The real check (valid session, right role) happens server-side in
 * each area's layout, and again on every API call.
 */
const SESSION_COOKIES = ["__Host-app_session", "app_session"];

export function proxy(req: NextRequest) {
  const hasSession = SESSION_COOKIES.some((name) => req.cookies.has(name));
  if (hasSession) return NextResponse.next();

  const { pathname } = req.nextUrl;
  const url = req.nextUrl.clone();
  // Only the Super Admin signs in at /staff; everyone else at /login.
  url.pathname = pathname.startsWith("/super") ? "/staff" : "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/super/:path*", "/admin/:path*", "/app/:path*"],
};
