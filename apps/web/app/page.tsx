import Link from "next/link";
import { APP } from "@repo/types";
import { PublicHeader } from "@/components/PublicHeader";

// Placeholder landing page: replace the copy and sections with the project's design.
const FEATURES = [
  { t: "Sign in your way", d: "Google, or a username and password with no email or phone needed." },
  { t: "Your own space", d: "Everything you need, in one place, after you sign in." },
  { t: "Run by a real team", d: "Admins and their Managers look after the product behind the scenes." },
];

export default function LandingPage() {
  return (
    <>
      <PublicHeader />
      <main>
        <section className="hero">
          <span className="badge badge-accent" style={{ justifySelf: "start" }}>Welcome</span>
          <h1>{APP.name}</h1>
          <p>{APP.tagline}</p>
          <div className="row">
            <Link href="/login" className="btn btn-primary">Get started</Link>
            <Link href="/login" className="btn">I already have an account</Link>
          </div>
        </section>

        <section className="section stack">
          <h2 style={{ fontSize: 22 }}>What you get</h2>
          <div className="grid-3">
            {FEATURES.map((s, i) => (
              <div key={s.t} className="card card-pad feature">
                <span className="num">{i + 1}</span>
                <h3>{s.t}</h3>
                <p className="muted">{s.d}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <span>© {new Date().getFullYear()} {APP.name}</span>
        <span className="spacer" />
        <a href="/api/v1/docs">API docs</a>
      </footer>
    </>
  );
}
