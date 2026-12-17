import "server-only";

const API_ORIGIN = process.env.API_ORIGIN || "http://localhost:3001";

/** Which sign-in options the API has switched on. Fails closed (no Google) if the API is down. */
export async function getAuthConfig(): Promise<{ google: boolean }> {
  try {
    const res = await fetch(`${API_ORIGIN}/api/v1/auth/config`, { cache: "no-store" });
    if (!res.ok) return { google: false };
    return (await res.json()) as { google: boolean };
  } catch {
    return { google: false };
  }
}
