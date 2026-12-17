import Link from "next/link";

export default function NotFound() {
  return (
    <main className="auth-main" style={{ minHeight: "100vh" }}>
      <div className="stack" style={{ textAlign: "center", ["--gap" as string]: "12px" }}>
        <h1>Page not found</h1>
        <p className="muted">The page you are looking for does not exist.</p>
        <p><Link href="/">Go to the home page</Link></p>
      </div>
    </main>
  );
}
